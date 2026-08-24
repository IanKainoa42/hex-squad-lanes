#!/usr/bin/env node
/* Regression for turn mode after Build 279's intentional WEGO -> sequential
   chess-turn change. Each category below maps a retired WEGO guarantee to the
   current action/seat/protocol contract instead of exercising dead plan state. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors }) => {
  const results = await page.evaluate(() => {
    const originalGTimeout = gTimeout;
    gTimeout = () => 0;
    try {
      const boot = ({ mpMode = 'local' } = {}) => {
        settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
        settings.mode = 'turns'; settings.walls = 'sparse';
        settings.seats = [false, false, true, true, true, true];
        mp.active = mpMode !== 'local'; mp.isHost = mpMode === 'host'; mp.myTeam = 0;
        newGame(); cullLobbyDummies(); tbStart(); setScreen('battle');
        return {
          team0: units.findIndex(unit => unit.alive && unit.team === 0),
          team1: units.findIndex(unit => unit.alive && unit.team === 1)
        };
      };
      const oneStep = unit => {
        const entry = [...pathReach(unit, tbMoveRange(units[unit])).entries()]
          .find(([hex, route]) => hex !== units[unit].hex && route.length === 2);
        if (!entry) throw new Error(`No one-step route for unit ${unit}.`);
        return entry[1].slice();
      };
      const out = {};

      // category: round-ap — READY maps to an explicit pass; each complete seat cycle restores AP.
      boot();
      const opening = { seat: tb.seat, round: tb.round, phase: tb.phase, plans: Object.hasOwn(tb, 'plans') };
      tbSimReady();
      const afterFirstPass = { seat: tb.seat, round: tb.round, phase: tb.phase };
      tbSimReady();
      const afterRoundOne = { seat: tb.seat, round: tb.round, phase: tb.phase, ap: units.filter(unit => unit.alive && unit.team === 0).map(unit => unit.tbAp) };
      tbSimReady(); tbSimReady();
      out.roundAp = { opening, afterFirstPass, afterRoundOne, afterRoundTwo: { seat: tb.seat, round: tb.round, ap: units.filter(unit => unit.alive && unit.team === 0).map(unit => unit.tbAp) } };

      // category: action-transition — a real move schedules and completes its own handoff callback.
      const moveFixture = boot();
      const moveCallbacks = [];
      gTimeout = (callback, delay) => { moveCallbacks.push({ callback, delay }); return moveCallbacks.length; };
      const firstPath = oneStep(moveFixture.team0), firstDestination = firstPath[1];
      const firstAccepted = tbOrderMove(moveFixture.team0, firstPath);
      const firstAction = { accepted: firstAccepted, at: units[moveFixture.team0].hex, busy: tb.busy, phase: tb.phase, callbacks: moveCallbacks.length, delay: moveCallbacks[0] && moveCallbacks[0].delay };
      if (moveCallbacks.length !== 1) throw new Error('Move did not schedule exactly one turn-handoff callback.');
      moveCallbacks[0].callback();
      const afterHandoff = { seat: tb.seat, round: tb.round, at: units[moveFixture.team0].hex };
      tbSimReady();
      const afterFullCycle = { seat: tb.seat, round: tb.round };
      const secondPath = oneStep(moveFixture.team0), secondDestination = secondPath[1];
      const secondAccepted = tbOrderMove(moveFixture.team0, secondPath);
      const secondCallbacks = moveCallbacks.slice(1);
      if (secondCallbacks.length !== 1) throw new Error('Second move did not schedule exactly one turn-handoff callback.');
      secondCallbacks[0].callback();
      out.actionTransition = { firstDestination, firstAction, afterHandoff, afterFullCycle, secondDestination, secondAccepted, secondAt: units[moveFixture.team0].hex, secondCallbacks: secondCallbacks.length, afterSecondHandoff: { seat: tb.seat, round: tb.round } };
      gTimeout = () => 0;

      // category: free-aim — aim is free and live during the active seat; it must not consume the turn or move the unit.
      const aimFixture = boot();
      S.sel = aimFixture.team0;
      const aimer = units[aimFixture.team0];
      const aimHex = cells.findIndex((cell, hex) => cell && !cell.wall && !unitAt(hex)
        && !reachMap.has(hex) && Math.abs(hexAngle(aimer.hex, hex) - (aimer.faceAngle ?? aimAngle(aimer.facing))) > .25);
      if (aimHex < 0) throw new Error('No off-range free-aim fixture.');
      const aimBefore = { hex: aimer.hex, seat: tb.seat, round: tb.round, busy: tb.busy };
      tbPointerUp({ ...centers[aimHex] }, false, [], false, -1);
      out.freeAim = { before: aimBefore, after: { hex: aimer.hex, seat: tb.seat, round: tb.round, busy: tb.busy, focusSource: aimer.focusSource, aimA: aimer.aimA, focus: aimer.focus } };

      // category: timeout — the removed WEGO clock must not silently end or discard an active chess turn.
      const timeoutFixture = boot();
      const timeoutBefore = { seat: tb.seat, round: tb.round, hex: units[timeoutFixture.team0].hex, phase: tb.phase };
      tickShotClock(TB_TURN_MS + 20);
      const timeoutAfter = { seat: tb.seat, round: tb.round, hex: units[timeoutFixture.team0].hex, phase: tb.phase };
      tbSimReady();
      out.timeout = { before: timeoutBefore, after: timeoutAfter, explicitPassSeat: tb.seat };

      // category: host-authority — the host rejects a remote order for another team and applies a valid owned request.
      const hostFixture = boot({ mpMode: 'host' });
      tbBeginTurn(1);
      const hostPath = oneStep(hostFixture.team1), hostDestination = hostPath[1], spoofPath = oneStep(hostFixture.team0);
      const spoofBefore = units[hostFixture.team0].hex;
      mpHostReceive({ _team: 1 }, { t: 'input', team: 1, action: 'tbmove', unit: hostFixture.team0, path: spoofPath });
      const spoofAfter = units[hostFixture.team0].hex;
      mpHostReceive({ _team: 1 }, { t: 'input', team: 1, action: 'tbmove', unit: hostFixture.team1, path: hostPath });
      out.hostAuthority = { spoofBefore, spoofAfter, hostDestination, hostAt: units[hostFixture.team1].hex, busy: tb.busy };

      // category: guest-authority — a guest only sends the current move/pass requests and never mutates its local board.
      const guestFixture = boot({ mpMode: 'guest' });
      const guestPath = oneStep(guestFixture.team0), guestBefore = units[guestFixture.team0].hex, messages = [];
      const originalSend = mpSendInput;
      mpSendInput = message => messages.push(JSON.parse(JSON.stringify(message)));
      const guestAccepted = tbOrderMove(guestFixture.team0, guestPath);
      tbEndTurn();
      mpSendInput = originalSend;
      out.guestAuthority = { accepted: guestAccepted, before: guestBefore, after: units[guestFixture.team0].hex, seat: tb.seat, messages };

      // category: protocol-validation — stale plans and malformed current paths cannot change host state.
      const protocolFixture = boot({ mpMode: 'host' });
      tbBeginTurn(1);
      const protocolBefore = { seat: tb.seat, round: tb.round, hasPlans: Object.hasOwn(tb, 'plans') };
      mpHostReceive({ _team: 1 }, { t: 'input', team: 1, action: 'tbready', plan: [{ ui: protocolFixture.team1, sight: [1, 2] }] });
      const afterLegacy = { seat: tb.seat, round: tb.round, hasPlans: Object.hasOwn(tb, 'plans'), phase: tb.phase };
      const protocolUnit = units[protocolFixture.team1], legalProtocolPath = oneStep(protocolFixture.team1);
      const malformedPath = [protocolUnit.hex, ...Array(tbMoveRange(protocolUnit) + 1).fill(legalProtocolPath[1])];
      const malformedBefore = { hex: protocolUnit.hex, busy: tb.busy };
      mpHostReceive({ _team: 1 }, { t: 'input', team: 1, action: 'tbmove', unit: protocolFixture.team1, path: malformedPath });
      const malformedAfter = { hex: protocolUnit.hex, busy: tb.busy };
      mpHostReceive({ _team: 1 }, { t: 'input', team: 1, action: 'tbmove', unit: protocolFixture.team1, path: legalProtocolPath });
      out.protocolValidation = { before: protocolBefore, after: afterLegacy, malformed: { before: malformedBefore, after: malformedAfter, steps: malformedPath.length - 1, maxSteps: tbMoveRange(protocolUnit) }, legal: { destination: legalProtocolPath[1], at: protocolUnit.hex, busy: tb.busy } };

      // category: retired-surface — former plan/aim controls must not leak into the rendered API or UI.
      const surfaceFixture = boot();
      const state = JSON.parse(render_game_to_text());
      out.retiredSurface = {
        setSightButtons: [...document.querySelectorAll('button')].filter(button => /set sight/i.test(button.textContent)).length,
        hasPicking: !!(state.tb && Object.hasOwn(state.tb, 'picking')),
        hasAutoaim: Object.hasOwn(state.settings || {}, 'autoaim'),
        hasPlans: Object.hasOwn(tb, 'plans'),
        activeSeat: tb.seat,
        fixture: surfaceFixture
      };
      return out;
    } finally {
      gTimeout = originalGTimeout;
    }
  });

  assert.deepEqual(results.roundAp.opening, { seat: 0, round: 1, phase: 'active', plans: false });
  assert.deepEqual(results.roundAp.afterFirstPass, { seat: 1, round: 1, phase: 'active' });
  assert.deepEqual(results.roundAp.afterRoundOne, { seat: 0, round: 2, phase: 'active', ap: [1, 1, 1] });
  assert.deepEqual(results.roundAp.afterRoundTwo, { seat: 0, round: 3, ap: [1, 1, 1] });
  assert.equal(results.actionTransition.firstAction.accepted, true);
  assert.equal(results.actionTransition.firstAction.at, results.actionTransition.firstDestination);
  assert.equal(results.actionTransition.firstAction.busy, true);
  assert.equal(results.actionTransition.firstAction.callbacks, 1);
  assert.ok(results.actionTransition.firstAction.delay >= 260);
  assert.equal(results.actionTransition.afterHandoff.at, results.actionTransition.firstDestination);
  assert.deepEqual(results.actionTransition.afterHandoff, { seat: 1, round: 1, at: results.actionTransition.firstDestination });
  assert.deepEqual(results.actionTransition.afterFullCycle, { seat: 0, round: 2 });
  assert.equal(results.actionTransition.secondAccepted, true);
  assert.equal(results.actionTransition.secondAt, results.actionTransition.secondDestination);
  assert.equal(results.actionTransition.secondCallbacks, 1);
  assert.deepEqual(results.actionTransition.afterSecondHandoff, { seat: 1, round: 2 });
  assert.deepEqual(results.freeAim.before, { hex: results.freeAim.after.hex, seat: results.freeAim.after.seat, round: results.freeAim.after.round, busy: false });
  assert.equal(results.freeAim.after.focusSource, 'user');
  assert.equal(typeof results.freeAim.after.aimA, 'number');
  assert.deepEqual(results.timeout.before, results.timeout.after);
  assert.equal(results.timeout.explicitPassSeat, 1);
  assert.equal(results.hostAuthority.spoofAfter, results.hostAuthority.spoofBefore);
  assert.equal(results.hostAuthority.hostAt, results.hostAuthority.hostDestination);
  assert.equal(results.hostAuthority.busy, true);
  assert.equal(results.guestAuthority.accepted, true);
  assert.equal(results.guestAuthority.after, results.guestAuthority.before);
  assert.equal(results.guestAuthority.seat, 0);
  assert.deepEqual(results.guestAuthority.messages.map(message => message.action), ['tbmove', 'tbpass']);
  assert.deepEqual(results.protocolValidation.before, { seat: 1, round: 1, hasPlans: false });
  assert.deepEqual(results.protocolValidation.after, { seat: 1, round: 1, hasPlans: false, phase: 'active' });
  assert.ok(results.protocolValidation.malformed.steps > results.protocolValidation.malformed.maxSteps);
  assert.deepEqual(results.protocolValidation.malformed.after, results.protocolValidation.malformed.before);
  assert.equal(results.protocolValidation.legal.at, results.protocolValidation.legal.destination);
  assert.equal(results.protocolValidation.legal.busy, true);
  assert.equal(results.retiredSurface.setSightButtons, 0);
  assert.equal(results.retiredSurface.hasPicking, false);
  assert.equal(results.retiredSurface.hasAutoaim, false);
  assert.equal(results.retiredSurface.hasPlans, false);
  assert.equal(results.retiredSurface.activeSeat, 0);
  assert.ok(results.retiredSurface.fixture.team0 >= 0 && results.retiredSurface.fixture.team1 >= 0);

  const artifactDir = path.join(__dirname, '..', 'artifacts', 'tests', 'test-turn-simultaneous');
  fs.mkdirSync(artifactDir, { recursive: true });
  await page.screenshot({ path: path.join(artifactDir, 'current-turn-lifecycle.png'), fullPage: true });
  assertNoPageErrors(errors);
  console.log(JSON.stringify({ pass: true, categories: Object.keys(results), results }, null, 2));
}))().catch(error => { console.error(error); process.exit(1); });
