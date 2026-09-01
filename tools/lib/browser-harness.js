const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { createRequire } = require('node:module');
const { installBoardFixture } = require('./board-fixture');

const repoRoot = path.resolve(__dirname, '..', '..');
const requireFromApp = createRequire(path.join(repoRoot, 'app', 'package.json'));
const MIME_TYPES = {
  '.audio': 'audio/x-audible',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.png': 'image/png',
  '.wav': 'audio/wav'
};

function artifactDirectory() {
  const source = path.basename(process.argv[1] || 'browser-test', path.extname(process.argv[1] || ''));
  const testName = source.replace(/[^a-zA-Z0-9._-]/g, '-');
  return path.join(repoRoot, 'artifacts', 'tests', testName);
}

function startServer() {
  const server = http.createServer((request, response) => {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
    let relativePath;
    try {
      relativePath = decodeURIComponent(pathname).replace(/^\/+/, '');
    } catch (_) {
      response.writeHead(400).end();
      return;
    }
    const filePath = path.resolve(repoRoot, relativePath);
    if (!filePath.startsWith(`${repoRoot}${path.sep}`)) {
      response.writeHead(403).end();
      return;
    }
    fs.readFile(filePath, (error, body) => {
      if (error) {
        response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
        return;
      }
      response.writeHead(200, {
        'Content-Type': MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff'
      });
      response.end(body);
    });
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

function closeServer(server) {
  return new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}

async function withGamePage({ viewport, url } = {}, callback) {
  if (typeof callback !== 'function') throw new TypeError('withGamePage requires a callback.');
  const artifactDir = artifactDirectory();
  fs.rmSync(artifactDir, { recursive: true, force: true });

  let server;
  let browser;
  let page;
  let workError;
  try {
    const targetUrl = url || process.env.HSL_URL;
    if (targetUrl) {
      server = null;
    } else {
      server = await startServer();
    }
    const pageUrl = targetUrl || `http://127.0.0.1:${server.address().port}/app/www/index.html`;
    const { chromium } = requireFromApp('playwright');
    browser = await chromium.launch({ headless: true });
    page = await browser.newPage({ viewport });
    const errors = [];
    page.on('console', message => {
      if (message.type() === 'error') errors.push(`console: ${message.text()}`);
    });
    page.on('pageerror', error => errors.push(`page: ${error.message}`));
    /* before goto so it survives reloads: __hslClearBoard(), the field-by-field
       wall clear that stops a randomly generated map deciding whether a fixture
       is valid. Defining it costs nothing; only a test that calls it is affected. */
    await installBoardFixture(page);
    await page.goto(pageUrl, { waitUntil: 'load' });
    return await callback({ page, errors, url: pageUrl });
  } catch (error) {
    workError = error;
    if (page) {
      fs.mkdirSync(artifactDir, { recursive: true });
      try { await page.screenshot({ path: path.join(artifactDir, 'failure.png'), fullPage: true }); } catch (_) {}
    }
    throw error;
  } finally {
    const cleanupErrors = [];
    if (page) try { await page.close(); } catch (error) { cleanupErrors.push(error); }
    if (browser) try { await browser.close(); } catch (error) { cleanupErrors.push(error); }
    if (server) try { await closeServer(server); } catch (error) { cleanupErrors.push(error); }
    if (!workError && cleanupErrors.length) throw cleanupErrors[0];
  }
}

function assertNoPageErrors(errors) {
  if (errors.length) throw new Error(`Browser errors:\n${errors.join('\n')}`);
}

module.exports = { assertNoPageErrors, withGamePage };
