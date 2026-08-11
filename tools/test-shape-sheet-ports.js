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

    const fired = await page.evaluate(() => {
      const ok = (value, message) => { if (!value) throw new Error(message); };
      settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
      settings.mode = 'teleport'; settings.walls = 'none'; settings.seats = [false, true, true, true, true, true];
      mp.active = false; mp.isHost = false; newGame(); cullLobbyDummies(); setScreen('battle');
      rt.phase = 'combat'; rt.running = true; rt.visionGraceMs = 0;

      const shooterIndex = units.findIndex(unit => unit.alive && unit.team === 0);
      const targetIndex = units.findIndex(unit => unit.alive && unit.team === 1);
      const shooter = units[shooterIndex], target = units[targetIndex];
      units.forEach((unit, index) => { if (index !== shooterIndex && index !== targetIndex) unit.alive = false; });
      shooter.type = 'rifle'; shooter.hand = null; target.type = 'rifle';
      const targetHex = cells.findIndex((cell, hex) => {
        if (!cell || cell.wall || hex === shooter.hex || hexDistance(shooter.hex, hex) < 2 || hexDistance(shooter.hex, hex) > WEAP.rifle.range) return false;
        target.hex = hex; shooter.facing = dirToward(shooter.hex, hex); shooter.faceAngle = hexAngle(shooter.hex, hex);
        return !!coverInfo(shooter, hex);
      });
      ok(targetHex >= 0, 'Could not place deterministic firing target.');
      target.hex = targetHex;

      const portForMuzzle = (muzzle, config) => {
        const black = muzzleOffForPort(shooter, 'black'), gray = muzzleOffForPort(shooter, 'gray');
        if (muzzle && black && muzzle.x === black.x && muzzle.y === black.y) return 'black';
        if (muzzle && gray && muzzle.x === gray.x && muzzle.y === gray.y) return 'gray';
        throw new Error(`Shot did not launch from a configured port: ${JSON.stringify({ muzzle, config, black, gray })}`);
      };
      const fire = config => {
        BODYPAT['rifle|s'] = config;
        shooter.cooldown = shooter.reactCd = shooter.aimSettle = shooter.stunMs = 0;
        shooter.sprinting = false; shooter.seen = new Set([targetIndex]); shooter.watch = targetIndex;
        shotFx.length = 0;
        const fired = triggerFire(shooterIndex);
        return { fired, rounds: shotFx.map(shot => ({ port: portForMuzzle(shot.mz, config), delay: shot.delay })) };
      };

      const alternate0 = fire({ f: 1, f2: 7, blackShots: 3, grayShots: 2, release: 'alternate', gapMs: 0 });
      const alternate180 = fire({ f: 1, f2: 7, blackShots: 3, grayShots: 2, release: 'alternate', gapMs: 180 });
      const together180 = fire({ f: 1, f2: 7, blackShots: 3, grayShots: 2, release: 'together', gapMs: 180 });
      const empty = fire({ f: 1, f2: 7, blackShots: 0, grayShots: 0, release: 'alternate', gapMs: 180 });
      return {
        alternate0,
        alternate180,
        together180,
        empty,
        emptyOutcome: tbOutcome(shooterIndex, targetIndex, coverInfo(shooter, target.hex)),
        emptyTargets: tbTargets(shooterIndex).length
      };
    });
    assert.deepEqual(fired.alternate180, {
      fired: true,
      rounds: [
        { port: 'black', delay: 0 },
        { port: 'gray', delay: 180 },
        { port: 'black', delay: 360 },
        { port: 'gray', delay: 540 },
        { port: 'black', delay: 720 }
      ]
    });
    assert.deepEqual(fired.together180, {
      fired: true,
      rounds: [
        { port: 'black', delay: 0 },
        { port: 'gray', delay: 0 },
        { port: 'black', delay: 180 },
        { port: 'gray', delay: 180 },
        { port: 'black', delay: 360 }
      ]
    });
    assert.deepEqual(fired.alternate0.rounds.map(round => round.port), fired.alternate180.rounds.map(round => round.port));
    assert.deepEqual(fired.alternate0.rounds.map(round => round.delay), [0, 0, 0, 0, 0]);
    assert.equal(fired.empty.fired, false);
    assert.deepEqual(fired.empty.rounds, []);
    assert.equal(fired.emptyOutcome, null);
    assert.equal(fired.emptyTargets, 0);
    console.log('shape-sheet ports: volley contract passed');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
