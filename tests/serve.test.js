import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { start } from '../scripts/serve.js';

const BS = String.fromCharCode(92); // backslash
let server;
let port;

before(async () => {
  server = await start({ port: 0 });
  port = server.address().port;
});
after(() => new Promise((r) => server.close(r)));

// Raw request so that the path is sent exactly as given (fetch normalizes '..').
function raw(method, path) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString() }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('ST-01 GET / returns html with CSP and nosniff', async () => {
  const r = await raw('GET', '/');
  assert.equal(r.status, 200);
  assert.match(r.headers['content-type'], /text\/html/);
  assert.match(r.headers['content-security-policy'], /default-src 'self'/);
  assert.equal(r.headers['x-content-type-options'], 'nosniff');
});

test('ST-02 traversal variants never return outside content', async () => {
  const paths = [
    '/../package.json', '/%2e%2e/package.json', '/..%2fpackage.json', '/%2e%2e%2fpackage.json',
    `/..${BS}package.json`, `/${BS}..${BS}package.json`, '/%5c..%5cpackage.json', '/%252e%252e/package.json', '/%00', '/index.html%00.js',
    '/C:/Windows/win.ini', '//etc/passwd', '/../../package.json', '/./../package.json',
  ];
  for (const p of paths) {
    const r = await raw('GET', p);
    assert.ok([400, 403, 404].includes(r.status), `${p} -> ${r.status}`);
    assert.doesNotMatch(r.body, /accommodation-search-filters|devDependencies|\[fonts\]/, p);
  }
});

test('ST-03 non-GET/HEAD methods are 405; HEAD has no body; GET allowed', async () => {
  for (const m of ['POST', 'PUT', 'DELETE', 'PATCH']) {
    const r = await raw(m, '/');
    assert.equal(r.status, 405, m);
    assert.equal(r.headers.allow, 'GET, HEAD');
  }
  const head = await raw('HEAD', '/');
  assert.equal(head.status, 200);
  assert.equal(head.body, '');
  assert.equal((await raw('GET', '/')).status, 200);
});

test('ST-04 server listens on loopback only', () => {
  const addr = server.address();
  assert.ok(['127.0.0.1', '::1'].includes(addr.address), addr.address);
});

test('ST-05 js and css MIME types', async () => {
  const js = await raw('GET', '/main.js');
  assert.match(js.headers['content-type'], /^text\/javascript/);
  const css = await raw('GET', '/styles.css');
  assert.match(css.headers['content-type'], /^text\/css/);
});

test('ST-06 unknown path gives generic 404', async () => {
  const r = await raw('GET', '/does-not-exist.js');
  assert.equal(r.status, 404);
  assert.equal(r.body, 'Not Found');
});

test('ST-07 files outside src are not served', async () => {
  for (const p of ['/package.json', '/tests/serve.test.js', '/scripts/serve.js', '/playwright.config.js']) {
    const r = await raw('GET', p);
    assert.equal(r.status, 404, p);
  }
});
