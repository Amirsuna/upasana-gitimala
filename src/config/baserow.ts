import type {LanguageConfig, LanguageId} from '../types/song';

export const LANGUAGES: readonly LanguageConfig[] = [
  {
    id: 'odia',
    tableId: 324600,
    label: 'Odia',
    shortLabel: 'ଓଡ଼ିଆ',
    nativeGlyph: 'ଅ',
    nativeName: 'ଓଡ଼ିଆ',
    scriptClass: 'font-odia',
    searchPlaceholder: 'Search Odia number or title...',
    dir: 'ltr',
  },
  {
    id: 'hindi-odia',
    tableId: 324601,
    label: 'Hindi (Odia)',
    shortLabel: 'ହିନ୍ଦୀ1',
    nativeGlyph: 'ଓ',
    nativeName: 'ହିନ୍ଦୀ1',
    scriptClass: 'font-odia',
    searchPlaceholder: 'Search number or title...',
    dir: 'ltr',
  },
  {
    id: 'hindi-dev',
    tableId: 324602,
    label: 'Hindi',
    shortLabel: 'हिंदी',
    nativeGlyph: 'अ',
    nativeName: 'हिंदी',
    scriptClass: 'font-devanagari',
    searchPlaceholder: 'Search Hindi number or title...',
    dir: 'ltr',
  },
  {
    id: 'english',
    tableId: 324603,
    label: 'English',
    shortLabel: 'English',
    nativeGlyph: 'En',
    nativeName: 'English',
    scriptClass: 'font-english',
    searchPlaceholder: 'Search English number or title...',
    dir: 'ltr',
  },
] as const;

export const ALLOWED_TABLE_IDS = new Set<number>(LANGUAGES.map((lang) => lang.tableId));

export function getLanguageById(id: LanguageId): LanguageConfig {
  return LANGUAGES.find((lang) => lang.id === id) ?? LANGUAGES[0];
}

export function getLanguageByTableId(tableId: number): LanguageConfig | undefined {
  return LANGUAGES.find((lang) => lang.tableId === tableId);
}
