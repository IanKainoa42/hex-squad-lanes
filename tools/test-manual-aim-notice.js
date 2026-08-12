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
    const sightTrace = await page.evaluate(() => {
      const legacyWallCut = (ax, ay, bx, by, fromHex) => {
        const length = Math.hypot(bx - ax, by - ay) || 1;
        const ux = (bx - ax) / length, uy = (by - ay) / length;
        const steps = Math.max(2, Math.ceil(length / (HEXR * .35)));
        const seen = new Set();
        for (let i = 1; i <= steps; i++) {
          const distance = length * i / steps, hex = nearestHex(ax + ux * distance, ay + uy * distance);
          if (hex < 0 || hex === fromHex || seen.has(hex)) continue;
          seen.add(hex);
          if (cells[hex].wall) return { frac: Math.max(.08, (distance - HEXR * .42) / length), hex };
        }
        return null;
      };
      const savedWalls = cells.map(cell => cell.wall);
      cells.forEach((cell, hex) => { cell.wall = hex % 7 === 2 || hex % 13 === 5; });
      const paths = [];
      for (let from = 0; from < cells.length; from += 3) for (let to = 0; to < cells.length; to += 5) {
        if (from === to) continue;
        paths.push([from, to]);
      }
      for (const [from, to] of paths) {
        const a = centers[from], b = centers[to];
        const legacy = legacyWallCut(a.x, a.y, b.x, b.y, from);
        const fast = sightWallCut(a.x, a.y, b.x, b.y, from);
        if (JSON.stringify(legacy) !== JSON.stringify(fast)) {
          const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          const ux = (b.x - a.x) / length, uy = (b.y - a.y) / length;
          const steps = Math.max(2, Math.ceil(length / (HEXR * .35)));
          const samples = [];
          for (let i = 1; i <= steps; i++) {
            const distance = length * i / steps, x = a.x + ux * distance, y = a.y + uy * distance;
            const oldHex = nearestHex(x, y), seed = hexAtPoint(x, y), local = sightNearestHex(x, y);
            if (oldHex !== local) { samples.push({ i, oldHex, seed, local, adjacent: (adj[seed] || []).includes(oldHex), oldCoord: coordsG[oldHex], seedCoord: coordsG[seed], oldD: (centers[oldHex].x - x) ** 2 + (centers[oldHex].y - y) ** 2, seedD: (centers[seed].x - x) ** 2 + (centers[seed].y - y) ** 2 }); if (samples.length === 3) break; }
          }
          throw new Error(`Sight wall trace changed for ${from}->${to}: ${JSON.stringify({ legacy, fast, samples })}`);
        }
      }
      const started = performance.now();
      for (let repeat = 0; repeat < 20; repeat++) for (const [from, to] of paths) {
        const a = centers[from], b = centers[to]; legacyWallCut(a.x, a.y, b.x, b.y, from);
      }
      const legacyMs = performance.now() - started;
      const fastStarted = performance.now();
      for (let repeat = 0; repeat < 20; repeat++) for (const [from, to] of paths) {
        const a = centers[from], b = centers[to]; sightWallCut(a.x, a.y, b.x, b.y, from);
      }
      const fastMs = performance.now() - fastStarted;
      cells.forEach((cell, hex) => { cell.wall = savedWalls[hex]; });
      return { paths: paths.length, legacyMs, fastMs };
    });
    assert.ok(sightTrace.fastMs < sightTrace.legacyMs, `Sight wall trace did not improve over nearestHex: ${JSON.stringify(sightTrace)}`);
    if (errors.length) throw new Error(errors.join('\n'));
    console.log(JSON.stringify({ pass: true, result, coverPeek, sightTrace }, null, 2));
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
