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
    const coverPeek = await page.evaluate(() => {
      const ok = (value, message) => { if (!value) throw new Error(message); };
      const shooterIndex = units.findIndex(unit => unit.alive && unit.team === 0);
      const targetIndex = units.findIndex(unit => unit.alive && unit.team === 1);
      const shooter = units[shooterIndex], target = units[targetIndex];
      shooter.type = 'rifle'; shooter.hand = 'R'; target.type = 'rifle';
      BODYPAT['rifle|s'] = { ...BODY_ART['rifle|s'], f: 3, blackEye: true };
      for (const cell of cells) if (cell) { cell.wall = false; cell.hard = false; cell.dmg = 0; }

      let found = null;
      for (const portFacet of [1, 2, 3, 4, 5, 7, 8, 9, 10, 11]) for (const hand of ['R', 'L']) {
        if (found) break;
        BODYPAT['rifle|s'] = { ...BODY_ART['rifle|s'], f: portFacet, blackEye: true };
        shooter.hand = hand;
        for (let targetHex = 0; targetHex < cells.length && !found; targetHex++) {
          if (!cells[targetHex] || hexDistance(shooter.hex, targetHex) < 2 || hexDistance(shooter.hex, targetHex) > WEAP.rifle.range) continue;
          target.hex = targetHex;
          const gaze = hexAngle(shooter.hex, targetHex);
          shooter.aimA = gaze; shooter.faceAngle = gaze; shooter.facing = dirToward(shooter.hex, targetHex); shooter.focusSource = 'user';
          const unbraced = muzzlePtForPort(shooter, 'black');
          for (const wallHex of (adj[shooter.hex] || [])) {
            if (!cells[wallHex]) continue;
            cells[wallHex].wall = true;
            const origin = muzzlePtForPort(shooter, 'black'), body = centers[shooter.hex], end = centers[targetHex];
            const portWall = lineWallCut(origin.x, origin.y, end.x, end.y, shooter.hex);
            const bodyWall = lineWallCut(body.x, body.y, end.x, end.y, shooter.hex);
            const moved = Math.hypot(origin.x - unbraced.x, origin.y - unbraced.y) > .1;
            const legacyVisible = (() => {
              const points = [end];
              for (let k = 0; k < 6; k++) points.push({ x: end.x + Math.cos(k * Math.PI / 3 + Math.PI / 6) * HEXR * .55, y: end.y + Math.sin(k * Math.PI / 3 + Math.PI / 6) * HEXR * .55 });
              return points.filter(point => !rayBlocked(origin.x, origin.y, point.x, point.y, shooter.hex, targetHex, shooterIndex)).length / points.length;
            })();
            const visible = visibleFraction(shooter.hex, targetHex, shooterIndex, origin), coverage = !!coverageInfo(shooter, targetHex);
            const sightCenter = sightRayBlocked(origin.x, origin.y, end.x, end.y, shooter.hex, targetHex, shooterIndex);
            const visualWall = portWall && !(hexDistance(shooter.hex, portWall.hex) <= 1 && !bodyWall);
            if (moved && !visualWall && legacyVisible === 0 && !sightCenter && visible > 0) {
              found = { targetHex, wallHex, portWall: portWall && portWall.hex, origin, unbraced, legacyVisible, visible, sightCenter, coverage };
              break;
            }
            cells[wallHex].wall = false;
          }
        }
      }
      ok(found, 'Could not find a moved-port wall-peek fixture that the legacy sight ray rejects.');
      return found;
    });
    assert.equal(coverPeek.coverage, true, `A laser that visibly peeks past adjacent cover must also create a firing/vision lane: ${JSON.stringify(coverPeek)}`);
    assert.ok(coverPeek.visible > 0, `A laser-clear moved port must reveal the target: ${JSON.stringify(coverPeek)}`);
    if (errors.length) throw new Error(errors.join('\n'));
    console.log(JSON.stringify({ pass: true, result, coverPeek }, null, 2));
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
