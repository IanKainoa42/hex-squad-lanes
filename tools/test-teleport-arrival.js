#!/usr/bin/env node
/* Regression for teleport's logical-position/render-position split.
   Start a local server, then run:
   HSL_URL=http://127.0.0.1:8765/app/www/index.html node tools/test-teleport-arrival.js */
const path = require('path');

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

const { chromium } = loadPlaywright();
const url = process.env.HSL_URL || 'http://127.0.0.1:8765/app/www/index.html';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  page.on('pageerror', error => errors.push(`page: ${error.message}`));
  await page.goto(url, { waitUntil: 'load' });

  const result = await page.evaluate(() => {
    const ok = (value, message) => { if (!value) throw new Error(message); };
    settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
    settings.mode = 'teleport'; settings.walls = 'none'; settings.seats = [false, true, true, true, true, true];
    mp.active = false; newGame(); cullLobbyDummies(); setScreen('battle');
    rt.phase = 'combat'; rt.running = true; rt.visionGraceMs = 0;

    const targetIndex = units.findIndex(unit => unit.alive && unit.team === 0);
    const shooterIndex = units.findIndex(unit => unit.alive && unit.team === 1);
    const target = units[targetIndex], shooter = units[shooterIndex], from = target.hex;
    const destination = cells.findIndex((cell, hex) => {
      if (!cell || cell.wall || hex === from || hexDistance(shooter.hex, hex) < 2 || hexDistance(shooter.hex, hex) > WEAP[shooter.type].range) return false;
      target.hex = hex;
      shooter.facing = dirToward(shooter.hex, hex);
      shooter.faceAngle = hexAngle(shooter.hex, hex);
      return !!coverInfo(shooter, hex);
    });
    ok(destination >= 0, 'Could not place a teleport destination in the enemy firing lane.');

    target.hex = destination;
    target.glidePath = [from, destination];
    target.glideT0 = gnow();
    target.glideDur = 1000;
    shooter.seen = new Set();
    shooter.spotAcc = {};
    shooter.cooldown = 0;
    shooter.reactCd = 0;
    shooter.aimSettle = 0;
    shooter.stunMs = 0;
    shooter.sprinting = false;
    tryNotice(shooterIndex, 10000);
    const noticedDuringDash = shooter.seen.has(targetIndex);
    shooter.seen.add(targetIndex); // A stale prior sighting also must not launch a shot during transit.

    const during = {
      noticed: noticedDuringDash,
      targetable: allTargetsFor(shooter).some(candidate => candidate.i === targetIndex),
      fired: triggerFire(shooter),
      shooterHasTargets: allTargetsFor(target).length
    };
    ok(!during.noticed, 'An enemy noticed a teleport destination before the body arrived.');
    ok(!during.targetable, 'A destination was targetable before the teleport body arrived.');
    ok(!during.fired, 'An enemy fired at a teleport destination before arrival.');
    ok(during.shooterHasTargets === 0, 'A teleporting trooper could fire from its destination before arrival.');

    target.glideT0 = gnow() - target.glideDur - 1;
    shooter.cooldown = 0;
    shooter.reactCd = 0;
    shooter.aimSettle = 0;
    const after = { targetable: allTargetsFor(shooter).some(candidate => candidate.i === targetIndex) };
    ok(after.targetable, 'The target did not become targetable after arrival.');
    return { during, after };
  });

  if (errors.length) throw new Error(errors.join('\n'));
  console.log(JSON.stringify({ pass: true, result }, null, 2));
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
