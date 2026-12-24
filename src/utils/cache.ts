import type {LanguageId, Song, SongCacheEntry, ThemeMode} from '../types/song';
import {clampFontSize, deduplicateRowsById, DEFAULT_FONT_SIZE, sortSongs} from './songbook';

const DB_NAME = 'upasana_gitimala_db';
const DB_VERSION = 1;
const STORE_SONGS = 'songs';
const STORE_META = 'meta';

const LS_SONG_PREFIX = 'upasana_songs_';
const LS_FAVORITES = 'upasana_favorites';
const LS_FONT_SIZE = 'upasana_font_size';
const LS_THEME = 'upasana_theme';
const LS_ACTIVE_LANG = 'upasana_active_lang';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_SONGS)) {
          db.createObjectStore(STORE_SONGS, {keyPath: 'languageId'});
        }
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META, {keyPath: 'key'});
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

/**
 * Load cached songs for a given language from IndexedDB (falling back to localStorage).
 */
export async function getCachedSongs(languageId: LanguageId): Promise<SongCacheEntry | null> {
  const db = await openDatabase();
  if (db) {
    try {
      const entry = await new Promise<SongCacheEntry | null>((resolve) => {
        const tx = db.transaction(STORE_SONGS, 'readonly');
        const store = tx.objectStore(STORE_SONGS);
        const req = store.get(languageId);
        req.onsuccess = () => resolve((req.result as SongCacheEntry | undefined) ?? null);
        req.onerror = () => resolve(null);
      });
      if (entry && Array.isArray(entry.songs) && entry.songs.length > 0) {
        return {
          ...entry,
          songs: sortSongs(deduplicateRowsById(entry.songs)),
        };
      }
    } catch {
      // Fallback to localStorage below
    }
  }

  try {
    const raw = window.localStorage.getItem(`${LS_SONG_PREFIX}${languageId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SongCacheEntry;
    if (parsed && Array.isArray(parsed.songs) && parsed.songs.length > 0) {
      return {
        ...parsed,
        songs: sortSongs(deduplicateRowsById(parsed.songs)),
      };
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Save fetched songs into IndexedDB and localStorage mirror.
 * Safeguard: NEVER overwrites existing cache with an empty song list!
 */
export async function saveCachedSongs(entry: SongCacheEntry): Promise<void> {
  if (!entry || !Array.isArray(entry.songs) || entry.songs.length === 0) {
    return;
  }

  const sanitized: SongCacheEntry = {
    ...entry,
    songs: sortSongs(deduplicateRowsById(entry.songs)),
  };

  // Save in IndexedDB (primary offline store for large songbooks)
  const db = await openDatabase();
  if (db) {
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_SONGS, 'readwrite');
        const store = tx.objectStore(STORE_SONGS);
        store.put(sanitized);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      });
    } catch {
      // Continue to localStorage backup
    }
  }

  // Also mirror to localStorage when within browser quota
  try {
    window.localStorage.setItem(
      `${LS_SONG_PREFIX}${sanitized.languageId}`,
      JSON.stringify(sanitized)
    );
  } catch {
    // Ignore QuotaExceededError safely; IndexedDB holds the full dataset
  }
}

export function buildFavoriteKey(song: Pick<Song, 'tableId' | 'id'>): string {
  return `${song.tableId}:${song.id}`;
}

export async function getStoredFavorites(): Promise<string[]> {
  const db = await openDatabase();
  if (db) {
    try {
      const value = await new Promise<string[] | null>((resolve) => {
        const tx = db.transaction(STORE_META, 'readonly');
        const req = tx.objectStore(STORE_META).get('favorites');
        req.onsuccess = () => {
          const rec = req.result as {key: string; value: unknown} | undefined;
          resolve(Array.isArray(rec?.value) ? (rec.value as string[]) : null);
        };
        req.onerror = () => resolve(null);
      });
      if (value) return value;
    } catch {
      // Fallback below
    }
  }

  try {
    const raw = window.localStorage.getItem(LS_FAVORITES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export async function saveStoredFavorites(favorites: string[]): Promise<void> {
  const unique = Array.from(new Set(favorites));
  try {
    window.localStorage.setItem(LS_FAVORITES, JSON.stringify(unique));
  } catch {
    // Ignore storage errors
  }

  const db = await openDatabase();
  if (db) {
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_META, 'readwrite');
        tx.objectStore(STORE_META).put({key: 'favorites', value: unique});
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      // Ignore storage errors
    }
  }
}

export function getStoredFontSize(): number {
  try {
    const raw = window.localStorage.getItem(LS_FONT_SIZE);
    if (!raw) return DEFAULT_FONT_SIZE;
    return clampFontSize(Number.parseInt(raw, 10));
  } catch {
    return DEFAULT_FONT_SIZE;
  }
}

export function saveStoredFontSize(size: number): void {
  try {
    window.localStorage.setItem(LS_FONT_SIZE, String(clampFontSize(size)));
  } catch {
    // Ignore
  }
}

export function getStoredTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(LS_THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveStoredTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(LS_THEME, theme);
  } catch {
    // Ignore
  }
}

export function getStoredActiveLanguage(): LanguageId {
  try {
    const saved = window.localStorage.getItem(LS_ACTIVE_LANG);
    if (
      saved === 'odia' ||
      saved === 'hindi-odia' ||
      saved === 'hindi-dev' ||
      saved === 'english'
    ) {
      return saved;
    }
  } catch {
    // Ignore
  }
  return 'odia';
}

export function saveStoredActiveLanguage(lang: LanguageId): void {
  try {
    window.localStorage.setItem(LS_ACTIVE_LANG, lang);
  } catch {
    // Ignore
  }
}
