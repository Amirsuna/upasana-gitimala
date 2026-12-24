import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampFontSize,
  deduplicateRowsById,
  filterSongs,
  formatSongShareText,
  getLetterBuckets,
  getSongIndexLetter,
  normalizeBaserowRow,
  parseSongNumber,
  sortSongs,
  splitIntoStanzas,
} from './songbook';
import type {Song} from '../types/song';

test('deduplicateRowsById removes duplicate paginated rows preserving first order', () => {
  const rows = [
    {id: 1, title: 'A'},
    {id: 2, title: 'B'},
    {id: 1, title: 'A-dup'},
    {id: 3, title: 'C'},
    {id: 2, title: 'B-dup'},
  ];
  const deduped = deduplicateRowsById(rows);
  assert.equal(deduped.length, 3);
  assert.deepEqual(
    deduped.map((r) => r.id),
    [1, 2, 3]
  );
  assert.equal(deduped[0].title, 'A');
});

test('parseSongNumber parses integers, leading zeros, # prefix, and suffix letters', () => {
  assert.equal(parseSongNumber('01'), 1);
  assert.equal(parseSongNumber('#14'), 14);
  assert.equal(parseSongNumber('23A'), 23);
  assert.equal(parseSongNumber(''), null);
  assert.equal(parseSongNumber('Intro'), null);
});

test('normalizeBaserowRow handles varied column names and select objects', () => {
  const song = normalizeBaserowRow(
    {
      id: 42,
      'Song No': '07',
      'Song Title': 'Amazing Grace',
      Body: 'Amazing grace how sweet the sound\n\nThrough many dangers',
      Chorus: 'Praise God, praise God',
      Category: {id: 1, value: 'Grace', color: 'blue'},
      Author: 'John Newton',
    },
    324603,
    'english'
  );
  assert.ok(song);
  assert.equal(song.id, 42);
  assert.equal(song.number, '07');
  assert.equal(song.numberNumeric, 7);
  assert.equal(song.title, 'Amazing Grace');
  assert.equal(song.category, 'Grace');
  assert.equal(song.chorus, 'Praise God, praise God');
  assert.equal(song.author, 'John Newton');
});

test('filterSongs ranks exact song numbers and supports padded numbers & Unicode titles', () => {
  const songs: Song[] = [
    {
      id: 1,
      tableId: 324603,
      number: '1',
      numberNumeric: 1,
      title: 'Morning Light',
      lyrics: 'Break forth O morning light',
      languageId: 'english',
    },
    {
      id: 2,
      tableId: 324603,
      number: '12',
      numberNumeric: 12,
      title: 'Grace Alone',
      lyrics: 'By grace we stand',
      languageId: 'english',
    },
    {
      id: 3,
      tableId: 324603,
      number: '2',
      numberNumeric: 2,
      title: 'Peace Like a River',
      lyrics: 'When peace like a river',
      languageId: 'english',
    },
    {
      id: 4,
      tableId: 324602,
      number: '3',
      numberNumeric: 3,
      title: 'शांति की प्रार्थना',
      lyrics: 'हे प्रभु शांति दे',
      languageId: 'hindi-dev',
    },
  ];

  // Exact number match ranks ahead of partial match "12"
  const byNum = filterSongs(songs, '1');
  assert.equal(byNum[0].number, '1');
  assert.equal(byNum[1].number, '12');

  // Leading zero and # match
  assert.equal(filterSongs(songs, '#02')[0].number, '2');

  // Case-insensitive title match
  assert.equal(filterSongs(songs, 'grace')[0].title, 'Grace Alone');

  // Unicode Devanagari search
  assert.equal(filterSongs(songs, 'शांति')[0].id, 4);

  // Empty search returns all songs
  assert.equal(filterSongs(songs, '   ').length, 4);
});

test('sortSongs orders numerically rather than lexicographically', () => {
  const sorted = sortSongs([
    {id: 10, tableId: 324603, number: '10', numberNumeric: 10, title: 'Ten', lyrics: '', languageId: 'english'},
    {id: 2, tableId: 324603, number: '2', numberNumeric: 2, title: 'Two', lyrics: '', languageId: 'english'},
    {id: 1, tableId: 324603, number: '1', numberNumeric: 1, title: 'One', lyrics: '', languageId: 'english'},
  ]);
  assert.deepEqual(
    sorted.map((s) => s.number),
    ['1', '2', '10']
  );
});

test('clampFontSize respects min and max bounds', () => {
  assert.equal(clampFontSize(8), 14);
  assert.equal(clampFontSize(50), 34);
  assert.equal(clampFontSize(22), 22);
  assert.equal(clampFontSize(Number.NaN), 20);
});

test('splitIntoStanzas splits cleanly on blank lines', () => {
  const stanzas = splitIntoStanzas('Line 1\nLine 2\n\nLine 3\nLine 4\r\n\r\nLine 5');
  assert.equal(stanzas.length, 3);
  assert.equal(stanzas[0], 'Line 1\nLine 2');
  assert.equal(stanzas[2], 'Line 5');
});

test('formatSongShareText builds clean share message', () => {
  const text = formatSongShareText(
    {
      id: 1,
      tableId: 324603,
      number: '1',
      numberNumeric: 1,
      title: 'Be Thou My Vision',
      chorus: 'Heart of my own heart',
      lyrics: 'Be Thou my vision, O Lord of my heart',
      languageId: 'english',
    },
    'English'
  );
  assert.ok(text.includes('1. Be Thou My Vision'));
  assert.ok(text.includes('Upasana Gitimala (English)'));
  assert.ok(text.includes('Chorus:\nHeart of my own heart'));
});

test('normalizeBaserowRow derives readable title from first lyric line when no title column exists', () => {
  const song = normalizeBaserowRow(
    {
      id: 1034,
      Lyrics: 'ରଖୁଛି ହେ ମୋ ଜୀବନ,\nପ୍ରିୟ ପ୍ରଭୁ ତୁମ ପାଦ ତଳେ\n(୧)\nମରୁଚିକା ନିରାଶା ଯେ',
    },
    324600,
    'odia'
  );
  assert.ok(song);
  assert.equal(song.title, 'ରଖୁଛି ହେ ମୋ ଜୀବନ');

  const numbered = normalizeBaserowRow(
    {
      id: 50,
      'Hymn Lyrics': '(0)\nAmazing grace how sweet the sound\nThat saved a wretch like me',
    },
    324603,
    'english'
  );
  assert.ok(numbered);
  assert.equal(numbered.title, 'Amazing grace how sweet the sound');
});

test('getSongIndexLetter and getLetterBuckets group Odia, Devanagari, and English accurately', () => {
  const odiaSongs: Song[] = [
    {id: 1, tableId: 324600, number: '1', numberNumeric: 1, title: 'କରୁଣା ତୁମର', lyrics: '', languageId: 'odia'},
    {id: 2, tableId: 324600, number: '2', numberNumeric: 2, title: 'ଆକାଶ ଚନ୍ଦ୍ର', lyrics: '', languageId: 'odia'},
    {id: 3, tableId: 324600, number: '3', numberNumeric: 3, title: 'କାହିଁକି ଡରିବି', lyrics: '', languageId: 'odia'},
    {id: 4, tableId: 324600, number: '4', numberNumeric: 4, title: 'ଅନୁତାପ ନୀର', lyrics: '', languageId: 'odia'},
  ];

  const buckets = getLetterBuckets(odiaSongs, 'odia');
  assert.deepEqual(buckets, [
    {letter: 'ଅ', count: 1},
    {letter: 'ଆ', count: 1},
    {letter: 'କ', count: 2},
  ]);

  assert.equal(getSongIndexLetter('आदि और अंत', 'hindi-dev'), 'आ');
  assert.equal(getSongIndexLetter('"amazing grace"', 'english'), 'A');
});
