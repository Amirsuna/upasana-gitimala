/**
 * Pure helpers for safely normalizing Baserow API URLs and formatting error messages.
 */

const BLOCKED_HOSTS = new Set([
  '169.254.169.254',
  'metadata.google.internal',
  'localhost',
  '127.0.0.1',
  '::1',
]);

export interface BaserowUrlResult {
  baseOrigin: string;
  basePath: string;
  tableUrl: URL;
}

/**
 * Strip common accidentally-pasted Baserow endpoint suffixes so the base path
 * never duplicates `/api/database/rows/table/{id}/`.
 */
export function normalizeBaserowBasePath(pathname: string): string {
  let clean = pathname.trim().replace(/\/+$/, '');
  // Remove full row endpoint suffix if pasted (e.g. /api/database/rows/table/324600)
  clean = clean.replace(/\/api\/database\/rows\/table\/\d+$/i, '');
  clean = clean.replace(/\/api\/database\/rows\/table$/i, '');
  clean = clean.replace(/\/api\/database\/rows$/i, '');
  clean = clean.replace(/\/api\/database$/i, '');
  clean = clean.replace(/\/api$/i, '');
  return clean.replace(/\/+$/, '');
}

/**
 * Validate and normalize `BASEROW_API_URL`, returning the exact paginated table URL.
 * Returns `null` if the URL is invalid or targets a blocked/internal host.
 */
export function buildBaserowTableUrl(
  rawApiUrl: string,
  tableId: number,
  pageSize = 200
): BaserowUrlResult | null {
  const trimmed = (rawApiUrl || 'https://api.baserow.io').trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const hostLower = parsed.hostname.toLowerCase();
  if (BLOCKED_HOSTS.has(hostLower)) {
    return null;
  }

  // If user pasted the marketing site domain (baserow.io), route to api.baserow.io
  let origin = parsed.origin;
  if (hostLower === 'baserow.io' || hostLower === 'www.baserow.io') {
    origin = 'https://api.baserow.io';
  }

  const basePath = normalizeBaserowBasePath(parsed.pathname);
  const tableUrl = new URL(`${origin}${basePath}/api/database/rows/table/${tableId}/`);
  tableUrl.searchParams.set('user_field_names', 'true');
  tableUrl.searchParams.set('size', String(pageSize));

  return {
    baseOrigin: origin,
    basePath,
    tableUrl,
  };
}

/**
 * Convert a Baserow error HTTP status & optional JSON error code into a clear message.
 */
export function formatBaserowError(
  status: number,
  tableId: number,
  apiErrorCode?: string,
  apiDetail?: string
): string {
  const code = (apiErrorCode ?? '').toUpperCase();

  if (code === 'ERROR_TABLE_DOES_NOT_EXIST' || (status === 404 && !code)) {
    return `Table ${tableId} was not found on Baserow (HTTP 404). Verify BASEROW_API_URL and confirm table ${tableId} exists.`;
  }
  if (code === 'ERROR_INVALID_DATABASE_TOKEN' || status === 401) {
    return 'Baserow token was rejected (HTTP 401). Check BASEROW_TOKEN in your secrets.';
  }
  if (code === 'ERROR_NO_PERMISSION_TO_TABLE' || code === 'ERROR_USER_NOT_IN_GROUP' || status === 403) {
    return `Your Baserow token does not have read permission for table ${tableId} (HTTP 403).`;
  }
  if (apiDetail && apiDetail.trim()) {
    return `Baserow error (${status}): ${apiDetail.trim().slice(0, 160)}`;
  }
  return `Baserow returned HTTP ${status} for table ${tableId}.`;
}
