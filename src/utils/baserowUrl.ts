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

export const DEFAULT_BASEROW_API_URL = 'https://api.baserow.io';

/**
 * Return true if a token is empty or an obvious unconfigured placeholder.
 */
export function isPlaceholderToken(token: string): boolean {
  const lower = token.trim().toLowerCase();
  if (!lower) return true;
  return (
    lower.startsWith('your_') ||
    lower.startsWith('my_') ||
    lower === 'placeholder' ||
    lower === 'changeme' ||
    lower === 'replace_me'
  );
}

/**
 * Validate and normalize a Baserow base URL (removing trailing slashes and
 * duplicated `/api/...` suffixes). Returns `null` if invalid or blocked.
 */
export function getBaserowBaseUrl(rawApiUrl?: string): string | null {
  const trimmed = (rawApiUrl ?? '').trim() || DEFAULT_BASEROW_API_URL;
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
    origin = DEFAULT_BASEROW_API_URL;
  }

  const basePath = normalizeBaserowBasePath(parsed.pathname);
  return `${origin}${basePath}`;
}

/**
 * Resolve a Baserow base URL for client-side fetches, stripping trailing slashes
 * and falling back safely to `https://api.baserow.io` if unset or invalid.
 */
export function resolveBaserowBaseUrl(rawApiUrl?: string): string {
  return getBaserowBaseUrl(rawApiUrl) ?? DEFAULT_BASEROW_API_URL;
}

/**
 * Build the canonical Baserow table rows endpoint:
 * `${BASE_URL}/api/database/rows/table/${tableId}/?user_field_names=true`
 */
export function buildBaserowRowsUrl(
  rawApiUrl: string | undefined,
  tableId: number
): string {
  const baseUrl = resolveBaserowBaseUrl(rawApiUrl);
  return `${baseUrl}/api/database/rows/table/${tableId}/?user_field_names=true`;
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
  const baseUrl = getBaserowBaseUrl(rawApiUrl);
  if (!baseUrl) return null;

  const parsedBase = new URL(baseUrl);
  const baseOrigin = parsedBase.origin;
  const basePath = normalizeBaserowBasePath(parsedBase.pathname);
  const tableUrl = new URL(`${baseOrigin}${basePath}/api/database/rows/table/${tableId}/`);
  tableUrl.searchParams.set('user_field_names', 'true');
  tableUrl.searchParams.set('size', String(pageSize));

  return {
    baseOrigin,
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
    return `Table ${tableId} was not found on Baserow (HTTP 404). Verify your Baserow API URL and confirm table ${tableId} exists.`;
  }
  if (code === 'ERROR_INVALID_DATABASE_TOKEN' || status === 401) {
    return 'Baserow token was rejected (HTTP 401). Check your Baserow token configuration.';
  }
  if (code === 'ERROR_NO_PERMISSION_TO_TABLE' || code === 'ERROR_USER_NOT_IN_GROUP' || status === 403) {
    return `Your Baserow token does not have read permission for table ${tableId} (HTTP 403).`;
  }
  if (apiDetail && apiDetail.trim()) {
    return `Baserow error (${status}): ${apiDetail.trim().slice(0, 160)}`;
  }
  return `Baserow returned HTTP ${status} for table ${tableId}.`;
}
