#!/usr/bin/env node
/* Regression for the current turn-mode lifecycle. This keeps its historic name:
   Build 279 deliberately replaced simultaneous plans with visible chess turns. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

function assertGame(value, message) {
  if (!value) throw new Error(message);
}

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors }) => {
  const setup = await page.evaluate(() => {
    settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
    settings.mode = 'turns'; settings.walls = 'sparse';
    settings.seats = [false, false, true, true, true, true];
    mp.active = false; mp.isHost = false;
    newGame(); cullLobbyDummies(); tbStart(); setScreen('battle');
    TUNE.tbCineMs = 0; TUNE.tbSimSettle = 120; TUNE.tbSimMs = 900; TUNE.tbMarchMul = .2;
    const unit = units.findIndex(candidate => candidate.alive && candidate.team === 0);
    const entry = [...pathReach(unit, tbMoveRange(units[unit])).entries()]
      .find(([hex, route]) => hex !== units[unit].hex && route.length === 2);
    if (!entry) throw new Error('No one-step route for current turn-mode fixture.');
    return {
      phase: tb.phase,
      hasRetiredPlans: Object.hasOwn(tb, 'plans'),
      seat: tb.seat,
      unit,
      from: units[unit].hex,
      route: entry[1]
    };
  });
  assert.equal(setup.phase, 'active', 'turn mode must open an active chess turn');
  assert.equal(setup.hasRetiredPlans, false, 'turn mode must not reintroduce simultaneous-plan state');
  assert.equal(setup.seat, 0, 'first human seat must command the opening turn');

  const moved = await page.evaluate(({ unit, route }) => ({
    accepted: tbOrderMove(unit, route),
    at: units[unit].hex,
    busy: tb.busy,
    phase: tb.phase
  }), setup);
  assertGame(moved.accepted && moved.at === setup.route[1] && moved.busy,
    `a current turn move must execute immediately: ${JSON.stringify(moved)}`);

  await page.waitForTimeout(700);
  const nextSeat = await page.evaluate(() => ({ seat: tb.seat, round: tb.round, busy: tb.busy, phase: tb.phase }));
  assert.deepEqual(nextSeat, { seat: 1, round: 1, busy: false, phase: 'active' },
    'the completed move must hand the turn to the next human seat');

  const nextRound = await page.evaluate(() => {
    const passed = tbSimReady();
    return { passed, seat: tb.seat, round: tb.round, phase: tb.phase };
  });
  assert.deepEqual(nextRound, { passed: undefined, seat: 0, round: 2, phase: 'active' },
    'an empty second seat must pass into the next round without a resolve-plan phase');

  const artifactDir = path.join(__dirname, '..', 'artifacts', 'tests', 'test-turn-simultaneous');
  fs.mkdirSync(artifactDir, { recursive: true });
  await page.screenshot({ path: path.join(artifactDir, 'current-turn-lifecycle.png'), fullPage: true });
  assertNoPageErrors(errors);
  console.log(JSON.stringify({ pass: true, setup, moved, nextSeat, nextRound }, null, 2));
}))().catch(error => { console.error(error); process.exit(1); });
