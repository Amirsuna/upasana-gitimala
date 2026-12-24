import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBaserowTableUrl,
  formatBaserowError,
  normalizeBaserowBasePath,
} from './baserowUrl';

test('normalizeBaserowBasePath removes duplicated /api suffixes while keeping proxy prefixes', () => {
  assert.equal(normalizeBaserowBasePath(''), '');
  assert.equal(normalizeBaserowBasePath('/'), '');
  assert.equal(normalizeBaserowBasePath('/api'), '');
  assert.equal(normalizeBaserowBasePath('/api/'), '');
  assert.equal(normalizeBaserowBasePath('/api/database/rows/table/324600/'), '');
  assert.equal(normalizeBaserowBasePath('/api/database/rows/table/'), '');
  assert.equal(normalizeBaserowBasePath('/baserow/api/'), '/baserow');
  assert.equal(normalizeBaserowBasePath('/baserow'), '/baserow');
});

test('buildBaserowTableUrl handles standard, full-endpoint, marketing-domain, and self-hosted URLs', () => {
  const std = buildBaserowTableUrl('https://api.baserow.io', 324600);
  assert.equal(
    std?.tableUrl.toString(),
    'https://api.baserow.io/api/database/rows/table/324600/?user_field_names=true&size=200'
  );

  const dupApi = buildBaserowTableUrl('https://api.baserow.io/api/', 324600);
  assert.equal(
    dupApi?.tableUrl.toString(),
    'https://api.baserow.io/api/database/rows/table/324600/?user_field_names=true&size=200'
  );

  const fullRow = buildBaserowTableUrl(
    'https://api.baserow.io/api/database/rows/table/999999/?user_field_names=true',
    324601
  );
  assert.equal(
    fullRow?.tableUrl.toString(),
    'https://api.baserow.io/api/database/rows/table/324601/?user_field_names=true&size=200'
  );

  const marketing = buildBaserowTableUrl('https://baserow.io', 324602);
  assert.equal(
    marketing?.tableUrl.toString(),
    'https://api.baserow.io/api/database/rows/table/324602/?user_field_names=true&size=200'
  );

  const selfHosted = buildBaserowTableUrl('https://data.example.org/baserow', 324603);
  assert.equal(
    selfHosted?.tableUrl.toString(),
    'https://data.example.org/baserow/api/database/rows/table/324603/?user_field_names=true&size=200'
  );
});

test('buildBaserowTableUrl rejects invalid schemes and loopback/metadata hosts', () => {
  assert.equal(buildBaserowTableUrl('http://127.0.0.1:8000', 324600), null);
  assert.equal(buildBaserowTableUrl('http://localhost:8000', 324600), null);
  assert.equal(buildBaserowTableUrl('http://169.254.169.254', 324600), null);
  assert.equal(buildBaserowTableUrl('ftp://api.baserow.io', 324600), null);
  assert.equal(buildBaserowTableUrl('not-a-url', 324600), null);
});

test('formatBaserowError returns actionable messages for 404, 401, and 403', () => {
  assert.match(formatBaserowError(404, 324600, 'ERROR_TABLE_DOES_NOT_EXIST'), /Table 324600 was not found/);
  assert.match(formatBaserowError(401, 324600), /token was rejected/i);
  assert.match(formatBaserowError(403, 324600, 'ERROR_NO_PERMISSION_TO_TABLE'), /permission/i);
});
