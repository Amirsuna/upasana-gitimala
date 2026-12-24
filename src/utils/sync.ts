import type {LanguageId, Song, SongCacheEntry, SyncStatus} from '../types/song';
import {getLanguageById} from '../config/baserow';
import {deduplicateRowsById, sortSongs} from './songbook';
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

/**
 * Fetch all paginated songs for a language table via the server-side Baserow proxy.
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
