#!/usr/bin/env node
/* Focused browser regression for the normalized shape-sheet port volley contract. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_MODULE,
    path.join(process.env.HOME || '', '.codex/skills/develop-web-game/node_modules/playwright'),
    'playwright'
  ].filter(Boolean);
  for (const candidate of candidates) {
    try { return require(candidate); } catch (_) {}
  }
  throw new Error('Playwright not found. Set PLAYWRIGHT_MODULE to its module directory.');
}

function startServer(root) {
  const server = http.createServer((req, res) => {
    const urlPath = new URL(req.url, 'http://127.0.0.1').pathname;
    const filePath = path.resolve(root, `.${urlPath}`);
    if (!filePath.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(filePath, (error, body) => {
      if (error) { res.writeHead(404).end(); return; }
      res.writeHead(200, { 'Content-Type': filePath.endsWith('.html') ? 'text/html' : 'application/javascript' });
      res.end(body);
    });
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

(async () => {
  const root = path.resolve(__dirname, '..');
  const server = await startServer(root);
  const { port } = server.address();
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(`http://127.0.0.1:${port}/app/www/index.html`, { waitUntil: 'load' });
    const result = await page.evaluate(() => {
      BODYPAT['rifle|s'] = { f: 1, f2: 7, blackShots: 3, grayShots: 2, release: 'alternate', gapMs: 125 };
      const volley = window.__shapePorts.volley;
      return {
        alternate: volley(window.__shapePorts.config('rifle')),
        together: volley({ blackShots: 3, grayShots: 2, release: 'together', gapMs: 0 }),
        grayOnly: volley({ blackShots: 0, grayShots: 4, release: 'alternate', gapMs: 125 }),
        empty: volley({ blackShots: 0, grayShots: 0, release: 'alternate', gapMs: 125 }),
        togetherGap: volley({ blackShots: 1, grayShots: 2, release: 'together', gapMs: 90 })
      };
    });
    assert.deepEqual(result.alternate, [
      { port: 'black', delay: 0 },
      { port: 'gray', delay: 125 },
      { port: 'black', delay: 250 },
      { port: 'gray', delay: 375 },
      { port: 'black', delay: 500 }
    ]);
    assert.deepEqual(result.together, [
      { port: 'black', delay: 0 },
      { port: 'gray', delay: 0 },
      { port: 'black', delay: 0 },
      { port: 'gray', delay: 0 },
      { port: 'black', delay: 0 }
    ]);
    assert.deepEqual(result.grayOnly, [
      { port: 'gray', delay: 0 },
      { port: 'gray', delay: 125 },
      { port: 'gray', delay: 250 },
      { port: 'gray', delay: 375 }
    ]);
    assert.deepEqual(result.empty, []);
    assert.deepEqual(result.togetherGap, [
      { port: 'black', delay: 0 },
      { port: 'gray', delay: 0 },
      { port: 'gray', delay: 90 }
    ]);
    console.log('shape-sheet ports: volley contract passed');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
