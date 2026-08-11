#!/usr/bin/env node
/* Regression: a target directly under a player-controlled laser is neither
   outside the notice cone nor inside the rear blind spot while the body model
   eases toward the new aim. */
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
    const errors = [];
    page.on('console', message => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
    page.on('pageerror', error => errors.push(`page: ${error.message}`));
    await page.goto(`http://127.0.0.1:${port}/app/www/index.html`, { waitUntil: 'load' });
    const result = await page.evaluate(() => {
      const ok = (value, message) => { if (!value) throw new Error(message); };
      settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
      settings.mode = 'teleport'; settings.walls = 'none'; settings.seats = [false, true, true, true, true, true];
      mp.active = false; mp.isHost = false; EXP.freeAim = true;
      newGame(); cullLobbyDummies(); setScreen('battle');
      rt.phase = 'combat'; rt.running = true; rt.visionGraceMs = 0;

      const shooterIndex = units.findIndex(unit => unit.alive && unit.team === 0);
      const targetIndex = units.findIndex(unit => unit.alive && unit.team === 1);
      const shooter = units[shooterIndex], target = units[targetIndex];
      units.forEach((unit, index) => { if (index !== shooterIndex && index !== targetIndex) unit.alive = false; });
      for (const cell of cells) if (cell) { cell.wall = false; cell.hard = false; cell.dmg = 0; }

      const targetHex = cells.findIndex((cell, hex) => {
        if (!cell || hexDistance(shooter.hex, hex) !== 2) return false;
        target.hex = hex;
        const laser = hexAngle(shooter.hex, hex);
        shooter.aimA = laser;
        shooter.faceAngle = normAngle(laser + Math.PI); // body has not turned yet
        shooter.facing = dirToward(shooter.hex, hex);
        shooter.focusSource = 'user';
        return !!coverInfo(shooter, hex);
      });
      ok(targetHex >= 0, 'Could not place a clear range-two target for manual-aim notice.');
      target.hex = targetHex;
      shooter.seen = new Set(); shooter.spotAcc = {}; shooter.watch = null;

      const lit = new Set();
      sightRadius(lit, shooter.hex, 2, shooterIndex);
      tryNotice(shooterIndex, 10000);
      return {
        laser: aimAngleOf(shooter),
        body: shooter.faceAngle,
        targetAngle: hexAngle(shooter.hex, target.hex),
        targetHex,
        visible: lit.has(targetHex),
        noticed: shooter.seen.has(targetIndex)
      };
    });
    assert.equal(result.visible, true, `A manually aimed laser target remained in the stale rear blind spot: ${JSON.stringify(result)}`);
    assert.equal(result.noticed, true, `A manually aimed laser target remained outside alertness: ${JSON.stringify(result)}`);
    if (errors.length) throw new Error(errors.join('\n'));
    console.log(JSON.stringify({ pass: true, result }, null, 2));
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
