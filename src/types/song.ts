export type LanguageId = 'odia' | 'hindi-odia' | 'hindi-dev' | 'english';

export type ThemeMode = 'light' | 'dark';

export interface LanguageConfig {
  id: LanguageId;
  tableId: number;
  label: string;
  shortLabel: string;
  nativeGlyph: string;
  nativeName: string;
  scriptClass: 'font-odia' | 'font-devanagari' | 'font-english';
  searchPlaceholder: string;
  dir: 'ltr';
}

export interface Song {
  id: number;
  tableId: number;
  number: string;
  numberNumeric: number | null;
  title: string;
  lyrics: string;
  chorus?: string;
  category?: string;
  author?: string;
  tune?: string;
  languageId: LanguageId;
}

export interface SongCacheEntry {
  languageId: LanguageId;
  tableId: number;
  songs: Song[];
  source: 'baserow' | 'seed';
  lastSyncedAt: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'unconfigured' | 'offline' | 'error';

export interface BaserowRawRow {
  id: number;
  order?: string;
  [key: string]: unknown;
}

export interface BaserowPaginatedResponse {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results?: BaserowRawRow[];
}
