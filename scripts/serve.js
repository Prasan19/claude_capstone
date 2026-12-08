// Zero-dependency static file server for local development and tests only.
// Serves files from src/ over http on the loopback interface (127.0.0.1).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT = path.resolve(HERE, '..', 'src');
export const DEFAULT_PORT = 3000;
const HOST = '127.0.0.1';
const BACKSLASH = String.fromCharCode(92);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store',
};

function send(res, status, body, extra = {}, headOnly = false) {
  const buf = Buffer.from(body);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': buf.length,
    ...extra,
  });
  res.end(headOnly ? undefined : buf);
}

/**
 * Map a raw request URL to a file path inside root.
 * Returns {file} or {status} (400 or 403) when the URL is not acceptable.
 */
export function resolveRequestPath(rawUrl, root) {
  let pathname = String(rawUrl).split('?')[0].split('#')[0];
  // Reject encoded separators and dots before decoding (case-insensitive).
  if (/%(2f|5c|2e|00)/i.test(pathname)) return { status: 400 };
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return { status: 400 };
  }
  // Decode exactly once: any remaining '%' means double encoding.
  if (decoded.includes('%') || decoded.includes('\0') || decoded.includes(BACKSLASH) || decoded.includes(':')) {
    return { status: 400 };
  }
  if (!decoded.startsWith('/')) return { status: 400 };
  if (decoded === '/') decoded = '/index.html';
  const segments = decoded.split('/').slice(1);
  if (segments.some((s) => s === '' || s === '.' || s === '..')) return { status: 400 };
  const file = path.resolve(root, ...segments);
  const rootWithSep = path.resolve(root) + path.sep;
  if (!file.startsWith(rootWithSep)) return { status: 403 };
  return { file };
}

/**
 * @param {{root?: string}} [options]
 * @returns {http.Server}
 */
export function createServer({ root = DEFAULT_ROOT } = {}) {
  return http.createServer((req, res) => {
    try {
      const headOnly = req.method === 'HEAD';
      if (req.method !== 'GET' && !headOnly) {
        return send(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
      }
      const r = resolveRequestPath(req.url, root);
      if (r.status) return send(res, r.status, r.status === 400 ? 'Bad Request' : 'Forbidden', {}, headOnly);
      fs.stat(r.file, (err, st) => {
        if (err || !st.isFile()) return send(res, 404, 'Not Found', {}, headOnly);
        const type = MIME[path.extname(r.file).toLowerCase()] || 'application/octet-stream';
        res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': type, 'Content-Length': st.size });
        if (headOnly) return res.end();
        const stream = fs.createReadStream(r.file);
        stream.on('error', () => res.destroy());
        stream.pipe(res);
      });
    } catch (e) {
      console.error('Dev server error:', e && e.message);
      send(res, 500, 'Internal Server Error');
    }
  });
}

/** Start listening on the loopback interface. Port 0 selects a free port. */
export function start({ port = DEFAULT_PORT, root = DEFAULT_ROOT } = {}) {
  const server = createServer({ root });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, HOST, () => resolve(server));
  });
}

function portFromEnv() {
  const raw = process.env.PORT;
  if (raw === undefined || raw === '') return DEFAULT_PORT;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 && n <= 65535 ? n : DEFAULT_PORT;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  start({ port: portFromEnv() }).then((s) => {
    console.log(`Serving src/ at http://${HOST}:${s.address().port}/`);
  }).catch((e) => {
    console.error('Could not start server:', e.code || e.message);
    process.exit(1);
  });
}
