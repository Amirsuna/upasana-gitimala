import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ALLOWED_TABLE_IDS, getLanguageByTableId, LANGUAGES} from './src/config/baserow.ts';
import type {BaserowPaginatedResponse, BaserowRawRow, Song} from './src/types/song.ts';
import {buildBaserowTableUrl, formatBaserowError} from './src/utils/baserowUrl.ts';
import {deduplicateRowsById, normalizeBaserowRow, sortSongs} from './src/utils/songbook.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
const MAX_PAGES = 50;
const PAGE_SIZE = 200;
const FETCH_TIMEOUT_MS = 12_000;

class BaserowApiError extends Error {
  status: number;
  code?: string;
  detail?: string;

  constructor(message: string, status: number, code?: string, detail?: string) {
    super(message);
    this.name = 'BaserowApiError';
    this.status = status;
    this.code = code;
    this.detail = detail;
  }
}

function isPlaceholderToken(token: string): boolean {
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

function getBaserowConfig(): {rawUrl: string; token: string} | null {
  const rawToken = (process.env.BASEROW_TOKEN ?? '').trim();
  if (isPlaceholderToken(rawToken)) return null;

  const rawUrl = (process.env.BASEROW_API_URL ?? 'https://api.baserow.io').trim();
  if (!buildBaserowTableUrl(rawUrl, 324600, PAGE_SIZE)) {
    return null;
  }

  return {rawUrl, token: rawToken};
}

async function fetchAllBaserowRows(
  rawApiUrl: string,
  token: string,
  tableId: number
): Promise<BaserowRawRow[]> {
  const urlInfo = buildBaserowTableUrl(rawApiUrl, tableId, PAGE_SIZE);
  if (!urlInfo) {
    throw new BaserowApiError('BASEROW_API_URL is invalid or not permitted.', 400);
  }

  const collected: BaserowRawRow[] = [];
  let nextUrl: string | null = urlInfo.tableUrl.toString();
  const baseOrigin = urlInfo.baseOrigin;
  const visited = new Set<string>();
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

    // Strict SSRF guard: ensure pagination stays on the exact configured origin
    if (parsedNext.origin !== baseOrigin) {
      throw new BaserowApiError('Pagination URL origin mismatch rejected', 502);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(parsedNext.toString(), {
        method: 'GET',
        headers: {
          Authorization: `Token ${token}`,
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      let apiCode: string | undefined;
      let apiDetail: string | undefined;
      try {
        const errJson = (await response.json()) as {error?: unknown; detail?: unknown};
        if (typeof errJson.error === 'string') apiCode = errJson.error;
        if (typeof errJson.detail === 'string') apiDetail = errJson.detail;
      } catch {
        // Non-JSON response body (e.g. HTML 404 from wrong host/path)
      }
      const friendly = formatBaserowError(response.status, tableId, apiCode, apiDetail);
      throw new BaserowApiError(friendly, response.status, apiCode, apiDetail);
    }

    const payload = (await response.json()) as BaserowPaginatedResponse;
    if (Array.isArray(payload.results)) {
      collected.push(...payload.results);
    }

    if (typeof payload.next === 'string' && payload.next.trim()) {
      const candidate = new URL(payload.next, baseOrigin);
      if (
        urlInfo.tableUrl.protocol === 'https:' &&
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

  return deduplicateRowsById(collected);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  // Public config status (never exposes token or internal secrets)
  app.get('/api/config', (_req, res) => {
    const config = getBaserowConfig();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      configured: config !== null,
      tables: LANGUAGES.map((l) => ({
        id: l.id,
        tableId: l.tableId,
        label: l.label,
      })),
    });
  });

  // Server-side proxy for Baserow song tables with full pagination & deduplication
  app.get('/api/songs/:tableId', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');

    const rawId = req.params.tableId;
    if (!/^\d+$/.test(rawId)) {
      res.status(400).json({error: 'Invalid table ID'});
      return;
    }

    const tableId = Number.parseInt(rawId, 10);
    if (!ALLOWED_TABLE_IDS.has(tableId)) {
      res.status(400).json({error: 'Table ID not permitted'});
      return;
    }

    const language = getLanguageByTableId(tableId);
    if (!language) {
      res.status(404).json({error: 'Language table not found'});
      return;
    }

    const config = getBaserowConfig();
    if (!config) {
      res.status(200).json({
        configured: false,
        ok: false,
        tableId,
        languageId: language.id,
        count: 0,
        songs: [],
      });
      return;
    }

    try {
      const rawRows = await fetchAllBaserowRows(config.rawUrl, config.token, tableId);
      const normalized: Song[] = [];
      for (const row of rawRows) {
        const song = normalizeBaserowRow(row, tableId, language.id);
        if (song) normalized.push(song);
      }

      const songs = sortSongs(deduplicateRowsById(normalized));
      res.status(200).json({
        configured: true,
        ok: true,
        tableId,
        languageId: language.id,
        count: songs.length,
        syncedAt: new Date().toISOString(),
        songs,
      });
    } catch (error) {
      const message =
        error instanceof BaserowApiError
          ? error.message
          : 'Could not reach Baserow right now. Cached songs have been preserved.';
      const errorCode = error instanceof BaserowApiError ? error.code : undefined;

      // Return HTTP 200 with structured error payload so offline/sample fallback continues smoothly
      res.status(200).json({
        configured: true,
        ok: false,
        tableId,
        languageId: language.id,
        errorCode,
        error: message,
        count: 0,
        songs: [],
      });
    }
  });

  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr:
          process.env.DISABLE_HMR === 'true'
            ? false
            : {
                server: httpServer,
              },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, {index: false}));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/')) {
          next();
          return;
        }
        const indexPath = path.join(distDir, 'index.html');
        if (fs.existsSync(indexPath)) {
          res.sendFile(indexPath);
        } else {
          next();
        }
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Upasana Gitimala server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
