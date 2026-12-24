import type {BaserowRawRow, LanguageId, Song} from '../types/song';

export const MIN_FONT_SIZE = 14;
export const MAX_FONT_SIZE = 34;
export const DEFAULT_FONT_SIZE = 20;
export const FONT_SIZE_STEP = 2;

export function clampFontSize(size: number): number {
  if (!Number.isFinite(size)) return DEFAULT_FONT_SIZE;
  return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(size)));
}

/**
 * Safely extract plain text from a Baserow cell value (strings, numbers,
 * single-select `{ value }`, or multi-select arrays).
 */
export function extractFieldText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value).trim();
  if (Array.isArray(value)) {
    return value
      .map((item) => extractFieldText(item))
      .filter(Boolean)
      .join(', ');
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.value === 'string') return obj.value.trim();
    if (typeof obj.name === 'string') return obj.name.trim();
  }
  return '';
}

function findFieldValue(
  row: BaserowRawRow,
  candidates: readonly string[],
  fuzzyKeywords?: readonly string[]
): string {
  const entries = Object.entries(row);
  const normalizedMap = new Map<string, unknown>();
  for (const [key, val] of entries) {
    normalizedMap.set(key.toLowerCase().replace(/[^a-z0-9]/g, ''), val);
  }

  for (const candidate of candidates) {
    const normalized = candidate.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (normalizedMap.has(normalized)) {
      const text = extractFieldText(normalizedMap.get(normalized));
      if (text) return text;
    }
  }

  if (fuzzyKeywords && fuzzyKeywords.length > 0) {
    for (const [key, val] of entries) {
      const normKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (normKey === 'id' || normKey === 'order') continue;
      if (fuzzyKeywords.some((kw) => normKey.includes(kw))) {
        const text = extractFieldText(val);
        if (text) return text;
      }
    }
  }

  return '';
}

function deriveTitleFromLyrics(lyrics: string, chorus?: string): string {
  const source = lyrics || chorus || '';
  if (!source) return '';
  const lines = source
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) =>
      line
        .replace(/^\s*(?:[=|\[\(]+\s*[0-9୧୨୩୪୫୬୭୮୯୦१२३४५६७८९०]+\s*[=|\[\)]+|[0-9୧୨୩୪୫୬୭୮୯୦१२३४५६७८९०]+[.)\-:]?\s*)/, '')
        .replace(/[,;।॥]+\s*$/, '')
        .trim()
    )
    .filter((line) => line.length >= 2 && !/^[0-9୧୨୩୪୫୬୭୮୯୦१२३४५६७८९०=\-|().\s]+$/.test(line));
  return lines[0] ?? '';
}

/**
 * Extract a sortable numeric representation from a song number string like "001", "12A", "#4".
 */
export function parseSongNumber(raw: string): number | null {
  const cleaned = raw.replace(/^[#\s]+/, '').trim();
  if (!cleaned) return null;
  const match = cleaned.match(/^(\d+)/);
  if (!match) return null;
  const num = Number.parseInt(match[1], 10);
  return Number.isFinite(num) ? num : null;
}

/**
 * Normalize a Baserow row into a clean Song object, resilient to varied column names.
 */
export function normalizeBaserowRow(
  row: BaserowRawRow,
  tableId: number,
  languageId: LanguageId
): Song | null {
  if (!row || typeof row.id !== 'number') return null;

  const rawNumber =
    findFieldValue(
      row,
      [
        'Song Number',
        'Song No',
        'Song No.',
        'SongNo',
        'song_number',
        'Number',
        'No',
        'No.',
        'Sl No',
        'S.No',
        'Sr No',
        'Serial',
        'SL',
        'Hymn No',
        'Hymn Number',
        'Index',
        'Num',
      ],
      ['songno', 'number', 'serial', 'slno', 'hymnno']
    ) || String(row.id);

  const lyrics = findFieldValue(
    row,
    [
      'Lyrics',
      'Song Lyrics',
      'Content',
      'Body',
      'Text',
      'Verse',
      'Verses',
      'Song',
      'lyrics',
    ],
    ['lyric', 'content', 'body', 'verse']
  );

  const chorus = findFieldValue(row, ['Chorus', 'Refrain', 'Pallabi', 'Mukhra']) || undefined;

  const explicitTitle = findFieldValue(
    row,
    [
      'Title',
      'Song Title',
      'Name',
      'Song Name',
      'title',
      'Header',
      'Heading',
      'First Line',
      'Opening Line',
      'Hymn Title',
      'Subject',
    ],
    ['title', 'heading', 'songname']
  );

  const title = explicitTitle || deriveTitleFromLyrics(lyrics, chorus) || `Song ${rawNumber}`;

  const category =
    findFieldValue(row, ['Category', 'Section', 'Theme', 'Group', 'Topic']) || undefined;
  const author = findFieldValue(row, ['Author', 'Writer', 'Composer', 'Lyricist']) || undefined;
  const tune = findFieldValue(row, ['Tune', 'Key', 'Scale', 'Raga', 'Melody']) || undefined;

  return {
    id: row.id,
    tableId,
    number: rawNumber.replace(/^#/, '').trim(),
    numberNumeric: parseSongNumber(rawNumber),
    title,
    lyrics,
    chorus,
    category,
    author,
    tune,
    languageId,
  };
}

/**
 * Deduplicate any array of row-like objects strictly by `id`, keeping the latest entry
 * or first occurrence while preserving order.
 */
export function deduplicateRowsById<T extends {id: number | string}>(rows: readonly T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const row of rows) {
    if (!row || row.id === null || row.id === undefined) continue;
    const key = String(row.id);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(row);
  }
  return result;
}

/**
 * Sort songs by numeric song number ascending, falling back to natural text order.
 */
export function sortSongs(songs: readonly Song[]): Song[] {
  return [...songs].sort((a, b) => {
    if (a.numberNumeric !== null && b.numberNumeric !== null) {
      if (a.numberNumeric !== b.numberNumeric) {
        return a.numberNumeric - b.numberNumeric;
      }
      const numCmp = a.number.localeCompare(b.number, undefined, {numeric: true});
      if (numCmp !== 0) return numCmp;
    } else if (a.numberNumeric !== null) {
      return -1;
    } else if (b.numberNumeric !== null) {
      return 1;
    }
    return a.title.localeCompare(b.title, undefined, {sensitivity: 'base'});
  });
}

function normalizeSearchString(input: string): string {
  return input.normalize('NFC').toLowerCase().trim();
}

/**
 * Fast, ranked search by song number (handles `#2`, `02`, `2`) or title (plus chorus fallback).
 */
export function filterSongs(songs: readonly Song[], query: string): Song[] {
  const trimmed = normalizeSearchString(query);
  if (!trimmed) return [...songs];

  const strippedNumberQuery = trimmed.replace(/^#/, '').trim();
  const isPureDigits = /^\d+$/.test(strippedNumberQuery);
  const queryNum = isPureDigits ? Number.parseInt(strippedNumberQuery, 10) : null;

  const scored: Array<{song: Song; rank: number}> = [];

  for (const song of songs) {
    const songNumNorm = normalizeSearchString(song.number);
    const titleNorm = normalizeSearchString(song.title);
    const chorusNorm = song.chorus ? normalizeSearchString(song.chorus) : '';

    let rank = 0;

    if (queryNum !== null && song.numberNumeric === queryNum && songNumNorm === strippedNumberQuery) {
      rank = 100;
    } else if (queryNum !== null && song.numberNumeric === queryNum) {
      rank = 95;
    } else if (songNumNorm === strippedNumberQuery) {
      rank = 92;
    } else if (strippedNumberQuery && songNumNorm.startsWith(strippedNumberQuery)) {
      rank = 80;
    } else if (titleNorm.startsWith(trimmed)) {
      rank = 70;
    } else if (titleNorm.includes(trimmed)) {
      rank = 55;
    } else if (strippedNumberQuery && songNumNorm.includes(strippedNumberQuery)) {
      rank = 40;
    } else if (chorusNorm && chorusNorm.includes(trimmed)) {
      rank = 25;
    }

    if (rank > 0) {
      scored.push({song, rank});
    }
  }

  scored.sort((a, b) => {
    if (b.rank !== a.rank) return b.rank - a.rank;
    if (a.song.numberNumeric !== null && b.song.numberNumeric !== null) {
      return a.song.numberNumeric - b.song.numberNumeric;
    }
    return a.song.title.localeCompare(b.song.title);
  });

  return scored.map((entry) => entry.song);
}

/**
 * Split raw lyrics into readable stanzas separated by blank lines.
 */
export function splitIntoStanzas(lyrics: string): string[] {
  if (!lyrics) return [];
  return lyrics
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n+/)
    .map((block) => block.trim())
    .filter(Boolean);
}

/**
 * Format a clean plain-text message for Web Share API or clipboard copy.
 */
export function formatSongShareText(song: Song, languageLabel: string): string {
  const parts: string[] = [];
  parts.push(`${song.number}. ${song.title}`);
  parts.push(`Upasana Gitimala (${languageLabel})`);
  parts.push('');
  if (song.chorus) {
    parts.push('Chorus:');
    parts.push(song.chorus);
    parts.push('');
  }
  if (song.lyrics) {
    parts.push(song.lyrics.trim());
  }
  return parts.join('\n').trim();
}

export interface LetterBucket {
  letter: string;
  count: number;
}

const ODIA_ORDER = 'ଅଆଇଈଉଊଋଏଐଓଔକଖଗଘଙଚଛଜଝଞଟଠଡଢଣତଥଦଧନପଫବଭମଯୟରଲଳଵଶଷସହ';
const DEVANAGARI_ORDER = 'अआइईउऊऋएऐओऔकखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह';

/**
 * Determine the canonical index letter for a song title (base vowel/consonant for
 * Odia & Devanagari, uppercase A–Z for English).
 */
export function getSongIndexLetter(title: string, languageId: LanguageId): string {
  const cleaned = title
    .normalize('NFC')
    .replace(/^[\s"'“”‘’#()\[\]0-9୧୨୩୪୫୬୭୮୯୦१२३४५६७८९०.,\-_=|]+/, '')
    .trim();
  if (!cleaned) return '#';

  const chars = Array.from(cleaned);
  const first = chars[0];

  if (languageId === 'english') {
    const upper = first.toUpperCase();
    return /^[A-Z]$/.test(upper) ? upper : '#';
  }

  // Odia / Devanagari: keep base vowel or consonant (ignoring trailing matras/halant)
  return first;
}

/**
 * Compute sorted letter filter tiles with exact song counts matching the reference sheet.
 */
export function getLetterBuckets(songs: readonly Song[], languageId: LanguageId): LetterBucket[] {
  const counts = new Map<string, number>();
  for (const song of songs) {
    const letter = getSongIndexLetter(song.title, languageId);
    counts.set(letter, (counts.get(letter) ?? 0) + 1);
  }

  const orderStr =
    languageId === 'hindi-dev'
      ? DEVANAGARI_ORDER
      : languageId === 'english'
        ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
        : ODIA_ORDER;

  return Array.from(counts.entries())
    .map(([letter, count]) => ({letter, count}))
    .sort((a, b) => {
      const ia = orderStr.indexOf(a.letter);
      const ib = orderStr.indexOf(b.letter);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.letter.localeCompare(b.letter);
    });
}
