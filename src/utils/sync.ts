import type {
  BaserowPaginatedResponse,
  BaserowRawRow,
  LanguageId,
  Song,
  SongCacheEntry,
  SyncStatus,
} from '../types/song';
import {getLanguageById} from '../config/baserow';
import {
  buildBaserowRowsUrl,
  formatBaserowError,
  isPlaceholderToken,
  resolveBaserowBaseUrl,
} from './baserowUrl';
import {deduplicateRowsById, normalizeBaserowRow, sortSongs} from './songbook';
import {saveCachedSongs} from './cache';

export interface SyncResult {
  status: SyncStatus;
  entry?: SongCacheEntry;
  message?: string;
}

interface ApiSongsResponse {
  configured: boolean;
  ok?: boolean;
  tableId: number;
  languageId: LanguageId;
  count: number;
  syncedAt?: string;
  songs: Song[];
  errorCode?: string;
  error?: string;
}

const MAX_PAGES = 50;
const BASEROW_BASE_URL = resolveBaserowBaseUrl(import.meta.env.VITE_BASEROW_API_URL);
const BASEROW_TOKEN = (import.meta.env.VITE_BASEROW_TOKEN ?? '').trim();

/**
 * Fetch all paginated rows directly from the Baserow API using
 * `${BASE_URL}/api/database/rows/table/${tableId}/?user_field_names=true`.
 */
async function fetchBaserowSongsDirect(
  languageId: LanguageId,
  tableId: number,
  signal: AbortSignal
): Promise<SyncResult> {
  const baseOrigin = new URL(BASEROW_BASE_URL).origin;
  const collected: BaserowRawRow[] = [];
  const visited = new Set<string>();
  let nextUrl: string | null = buildBaserowRowsUrl(BASEROW_BASE_URL, tableId);
  let pageCount = 0;

  while (nextUrl && pageCount < MAX_PAGES) {
    if (visited.has(nextUrl)) break;
    visited.add(nextUrl);

    let parsedNext: URL;
    try {
      parsedNext = new URL(nextUrl);
    } catch {
      break;
    }

    if (parsedNext.origin !== baseOrigin) {
      return {
        status: 'error',
        message: 'Unexpected pagination host from Baserow. Saved songs were kept.',
      };
    }

    const response = await fetch(parsedNext.toString(), {
      method: 'GET',
      headers: {
        Authorization: `Token ${BASEROW_TOKEN}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
      signal,
    });

    if (!response.ok) {
      let apiCode: string | undefined;
      let apiDetail: string | undefined;
      try {
        const errJson = (await response.json()) as {error?: unknown; detail?: unknown};
        if (typeof errJson.error === 'string') apiCode = errJson.error;
        if (typeof errJson.detail === 'string') apiDetail = errJson.detail;
      } catch {
        // Non-JSON response body
      }
      return {
        status: 'error',
        message: formatBaserowError(response.status, tableId, apiCode, apiDetail),
      };
    }

    const payload = (await response.json()) as BaserowPaginatedResponse;
    if (Array.isArray(payload.results)) {
      collected.push(...payload.results);
    }

    if (typeof payload.next === 'string' && payload.next.trim()) {
      const candidate = new URL(payload.next, baseOrigin);
      if (
        parsedNext.protocol === 'https:' &&
        candidate.protocol === 'http:' &&
        candidate.origin.replace(/^http:/, 'https:') === baseOrigin
      ) {
        candidate.protocol = 'https:';
      }
      nextUrl = candidate.origin === baseOrigin ? candidate.toString() : null;
    } else {
      nextUrl = null;
    }

    pageCount += 1;
  }

  const rawRows = deduplicateRowsById(collected);
  const normalized: Song[] = [];
  for (const row of rawRows) {
    const song = normalizeBaserowRow(row, tableId, languageId);
    if (song) normalized.push(song);
  }

  if (normalized.length === 0) {
    return {
      status: 'synced',
      message: `Connected to Baserow table ${tableId}, but no rows were returned.`,
    };
  }

  const deduped = sortSongs(deduplicateRowsById(normalized));
  const entry: SongCacheEntry = {
    languageId,
    tableId,
    songs: deduped,
    source: 'baserow',
    lastSyncedAt: new Date().toISOString(),
  };

  await saveCachedSongs(entry);

  return {
    status: 'synced',
    entry,
  };
}

/**
 * Fetch all paginated songs for a language table.
 * - Uses direct Baserow API (`VITE_BASEROW_API_URL` + `VITE_BASEROW_TOKEN`) when configured (e.g. static Vercel builds).
 * - Uses the server-side `/api/songs/:tableId` proxy when `VITE_BASEROW_TOKEN` is unset (keeping secrets server-side).
 * Never throws or wipes cached data when offline or unconfigured.
 */
export async function syncLanguageSongs(languageId: LanguageId): Promise<SyncResult> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      status: 'offline',
      message: 'You are offline. Saved songs remain ready to read.',
    };
  }

  const language = getLanguageById(languageId);
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 14_000);

  try {
    if (!isPlaceholderToken(BASEROW_TOKEN)) {
      return await fetchBaserowSongsDirect(languageId, language.tableId, controller.signal);
    }

    const response = await fetch(`/api/songs/${language.tableId}`, {
      method: 'GET',
      headers: {Accept: 'application/json'},
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        status: 'error',
        message: 'Could not reach the songbook server. Saved songs were kept.',
      };
    }

    const data = (await response.json()) as ApiSongsResponse;
    if (!data.configured) {
      return {
        status: 'unconfigured',
        message: 'Baserow is not configured yet. Showing built-in sample songs.',
      };
    }

    if (data.ok === false || data.error) {
      return {
        status: 'error',
        message: data.error || `Could not sync table ${language.tableId}. Saved songs were kept.`,
      };
    }

    if (!Array.isArray(data.songs) || data.songs.length === 0) {
      return {
        status: 'synced',
        message: `Connected to Baserow table ${language.tableId}, but no rows were returned.`,
      };
    }

    const deduped = sortSongs(deduplicateRowsById(data.songs));
    const entry: SongCacheEntry = {
      languageId,
      tableId: language.tableId,
      songs: deduped,
      source: 'baserow',
      lastSyncedAt: data.syncedAt ?? new Date().toISOString(),
    };

    await saveCachedSongs(entry);

    return {
      status: 'synced',
      entry,
    };
  } catch {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return {
        status: 'offline',
        message: 'You are offline. Saved songs remain ready to read.',
      };
    }
    return {
      status: 'error',
      message: 'Sync timed out. Saved songs were preserved.',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
