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

    const eyes = await page.evaluate(() => {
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
      for (const cell of cells) { if (cell) { cell.wall = false; cell.hard = false; cell.dmg = 0; } }

      let fixture = null;
      for (let targetHex = 0; targetHex < cells.length && !fixture; targetHex++) {
        if (!cells[targetHex] || targetHex === shooter.hex || hexDistance(shooter.hex, targetHex) < 2 || hexDistance(shooter.hex, targetHex) > WEAP.rifle.range) continue;
        target.hex = targetHex; shooter.facing = dirToward(shooter.hex, targetHex); shooter.faceAngle = hexAngle(shooter.hex, targetHex);
        for (let blackFacet = 0; blackFacet < 12 && !fixture; blackFacet++) {
          for (let grayFacet = 0; grayFacet < 12 && !fixture; grayFacet++) {
            if (grayFacet === blackFacet) continue;
            BODYPAT['rifle|s'] = { f: blackFacet, f2: grayFacet, blackShots: 2, grayShots: 0, release: 'alternate', blackEye: true, grayEye: true };
            for (let wallHex = 0; wallHex < cells.length; wallHex++) {
              if (!cells[wallHex] || wallHex === shooter.hex || wallHex === targetHex) continue;
              cells[wallHex].wall = true;
              const pointForPort = port => { const off = muzzleOffForPort(shooter, port), center = centers[shooter.hex]; return off && center ? { x: center.x + off.x, y: center.y + off.y } : null; };
              const black = pointForPort('black'), gray = pointForPort('gray'), center = centers[shooter.hex];
              if (!black || !gray || !center) { cells[wallHex].wall = false; continue; }
              const blackBlocked = visibleFraction(shooter.hex, targetHex, shooterIndex, black) <= 0 && targetExposureInfo(shooter, targetHex, undefined, black).fraction <= 0;
              const grayClear = visibleFraction(shooter.hex, targetHex, shooterIndex, gray) > 0 && targetExposureInfo(shooter, targetHex, undefined, gray).fraction > 0;
              const centerClear = visibleFraction(shooter.hex, targetHex, shooterIndex, center) > 0 && targetExposureInfo(shooter, targetHex, undefined, center).fraction > 0;
              if (blackBlocked && grayClear && centerClear) fixture = { targetHex, blackFacet, grayFacet, wallHex };
              cells[wallHex].wall = false;
              if (fixture) break;
            }
          }
        }
      }
      ok(fixture, 'Could not find black-blocked / gray-clear wall-corner fixture.');
      target.hex = fixture.targetHex; cells[fixture.wallHex].wall = true;
      shooter.facing = dirToward(shooter.hex, fixture.targetHex); shooter.faceAngle = hexAngle(shooter.hex, fixture.targetHex);

      const evaluateEyes = config => {
        BODYPAT['rifle|s'] = { f: fixture.blackFacet, f2: fixture.grayFacet, blackShots: 2, grayShots: 0, release: 'alternate', ...config };
        const origins = window.__shapePorts.eyeOrigins ? window.__shapePorts.eyeOrigins(shooter) : [];
        const info = coverageInfo(shooter, fixture.targetHex);
        return { origins, sees: !!info, volley: window.__shapePorts.volley(window.__shapePorts.config('rifle')) };
      };
      const blackOnly = evaluateEyes({ blackEye: true, grayEye: false });
      const blackLane = laneHexes(shooter).includes(fixture.targetHex);
      const grayOnly = evaluateEyes({ blackEye: false, grayEye: true });
      const grayLane = laneHexes(shooter).includes(fixture.targetHex);
      const both = evaluateEyes({ blackEye: true, grayEye: true });
      const neither = evaluateEyes({ blackEye: false, grayEye: false });
      const noticeWith = config => {
        BODYPAT['rifle|s'] = { f: fixture.blackFacet, f2: fixture.grayFacet, blackShots: 2, grayShots: 0, release: 'alternate', ...config };
        shooter.seen = new Set(); shooter.spotAcc = {};
        tryNotice(shooterIndex, SPOT_BASE_MS * 20);
        return shooter.seen.has(targetIndex);
      };
      const blackNotice = noticeWith({ blackEye: true, grayEye: false });
      const grayNotice = noticeWith({ blackEye: false, grayEye: true });
      const bothNotice = noticeWith({ blackEye: true, grayEye: true });
      cells[fixture.wallHex].wall = false;
      BODYPAT['rifle|s'] = { f: fixture.blackFacet, f2: fixture.grayFacet, blackShots: 2, grayShots: 0, release: 'alternate', blackEye: true, grayEye: false };
      let nearFixture = null;
      for (let nearHex = 0; nearHex < cells.length && !nearFixture; nearHex++) {
        if (!cells[nearHex] || hexDistance(shooter.hex, nearHex) !== 1) continue;
        target.hex = nearHex;
        for (let facing = 0; facing < AIM_STEPS; facing++) {
          shooter.facing = facing; shooter.faceAngle = aimAngle(facing);
          const origin = window.__shapePorts.eyeOrigins(shooter)[0], gaze = shooter.faceAngle, half = coneHalf(shooter.type, isMoving(shooter), shooter);
          if (!origin || blindSet(shooter).has(nearHex)) continue;
          const angle = angleDelta(gaze, Math.atan2(centers[nearHex].y - origin.y, centers[nearHex].x - origin.x));
          const visibility = visibleFraction(shooter.hex, nearHex, shooterIndex, origin);
          const strictExposure = targetExposureFromOrigin(shooter, nearHex, undefined, origin).fraction;
          if (angle > half + .01 && visibility > 0 && strictExposure === 0) nearFixture = { nearHex, facing };
        }
      }
      ok(nearFixture, 'Could not find an off-cone, visible arm’s-reach fixture outside the blind diamond.');
      target.hex = nearFixture.nearHex; shooter.facing = nearFixture.facing; shooter.faceAngle = aimAngle(nearFixture.facing);
      shooter.seen = new Set(); shooter.spotAcc = {};
      tryNotice(shooterIndex, SPOT_BASE_MS * 20);
      const nearNotice = shooter.seen.has(targetIndex);
      drawShapeSheet();
      return {
        center: { ...centers[shooter.hex] },
        blackOnly, grayOnly, both, neither, blackLane, grayLane, blackNotice, grayNotice, bothNotice, nearNotice
      };
    });
    assert.equal(eyes.blackOnly.sees, false, 'black eye must not inherit a clear center ray');
    assert.equal(eyes.grayOnly.sees, true, 'gray eye must see through its clear ray');
    assert.equal(eyes.both.sees, true, 'either enabled eye may provide sight');
    assert.equal(eyes.neither.sees, true, 'with neither eye enabled, sight must use the clear body center');
    assert.equal(eyes.blackLane, false, 'black-eye lane cache must not retain a clear center lane');
    assert.equal(eyes.grayLane, true, 'gray-eye lane cache must invalidate when the eye configuration changes');
    assert.equal(eyes.blackNotice, false, 'notice must not acquire through the blocked black eye');
    assert.equal(eyes.grayNotice, true, 'notice must acquire through the clear gray eye');
    assert.equal(eyes.bothNotice, true, 'notice may acquire when either complete eye path is valid');
    assert.equal(eyes.nearNotice, true, 'a visible target at arm’s reach must be noticed even outside the cone');
    assert.equal(eyes.blackOnly.origins.length, 1);
    assert.equal(eyes.grayOnly.origins.length, 1);
    assert.equal(eyes.both.origins.length, 2);
    assert.equal(eyes.neither.origins.length, 1);
    assert.notDeepEqual(eyes.blackOnly.origins[0], eyes.grayOnly.origins[0], 'black and gray eyes must remain independent origins');
    assert.deepEqual(eyes.neither.origins[0], eyes.center, 'neither-eye sight must fall back exactly to the logical hex center');
    assert.deepEqual(eyes.grayOnly.volley, [
      { port: 'black', delay: 0 },
      { port: 'black', delay: 0 }
    ], 'gray eye must not silently enable gray shots');
    console.log('shape-sheet ports: volley contract passed');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
