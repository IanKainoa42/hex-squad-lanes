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

      // Two complete turns for every seat, including a real second action and wire round-trip.
      const pairFixture = boot();
      const pairCallbacks = [];
      gTimeout = callback => { pairCallbacks.push(callback); return pairCallbacks.length; };
      const pairSeats = [];
      for (let i = 0; i < 2; i++) {
        const actor = pairFixture.team0;
        if (!tbOrderMove(actor, oneStep(actor))) throw new Error('Same trooper could not act on consecutive turns');
        pairCallbacks.shift()();
        pairSeats.push([tb.seat, tb.teamTurn, tb.round]);
      }
      gTimeout = () => 0;
      tbEndTurn(); pairSeats.push([tb.seat, tb.teamTurn, tb.round]);
      const pairSnap = JSON.parse(JSON.stringify(mpSnap()));
      tb.teamTurn = 1; mpApply(pairSnap);
      out.twoTurns = { seats: pairSeats, restored: tb.teamTurn };

      // category: round-ap — READY maps to an explicit pass; each complete seat cycle restores AP.
      boot();
      const opening = { seat: tb.seat, round: tb.round, phase: tb.phase, plans: Object.hasOwn(tb, 'plans') };
      tbSimReady();
      const afterFirstPass = { seat: tb.seat, round: tb.round, phase: tb.phase };
      tbSimReady(); tbSimReady(); tbSimReady();
      const afterRoundOne = { seat: tb.seat, round: tb.round, phase: tb.phase, ap: units.filter(unit => unit.alive && unit.team === 0).map(unit => unit.tbAp) };
      tbSimReady(); tbSimReady(); tbSimReady(); tbSimReady();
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
      tbSimReady(); tbSimReady(); tbSimReady();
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

      // category: guest-waiting-view — another commander's turn locks orders, not the guest's camera controls.
      const waitingFixture = boot({ mpMode: 'guest' });
      tbBeginTurn(1);
      S.sel = waitingFixture.team0;
      cameraMode = 'full'; _camNow = null;
      const fullView = viewCamera();
      toggleViewMode(); _camNow = null;
      const teamView = viewCamera();
      toggleViewMode(); _camNow = null;
      const tightView = viewCamera();
      const waitingPath = oneStep(waitingFixture.team0), waitingBefore = units[waitingFixture.team0].hex;
      const waitingAccepted = tbOrderMove(waitingFixture.team0, waitingPath);
      out.guestWaitingView = {
        waiting: tbWaiting(),
        modes: [fullView.mode, teamView.mode, tightView.mode],
        zooms: [fullView.z, teamView.z, tightView.z],
        move: { accepted: waitingAccepted, before: waitingBefore, after: units[waitingFixture.team0].hex }
      };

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

      // category: snapshot-validation — retired planning or malformed phases collapse into the current sequential wire state.
      const applyIncomingPhase = (phase, legacy = {}) => {
        boot({ mpMode: 'guest' });
        const snap = JSON.parse(JSON.stringify(mpSnap()));
        snap.tb = { ...snap.tb, seat: 1, phase, ...legacy };
        snap.S.current = 1;
        mpApply(snap);
        return {
          phase: tb && tb.phase,
          seat: tb && tb.seat,
          busy: !!(tb && tb.busy),
          legacyKeys: ['clockMs', 'clkTot', 'actsLeft', 'ready', 'plans', 'planStates', 'wallGhosts', 'snap']
            .filter(key => tb && Object.hasOwn(tb, key))
        };
      };
      out.snapshotValidation = {
        active: applyIncomingPhase('active'),
        oldPlan: applyIncomingPhase('plan', { clockMs: 9000, clkTot: 20000, actsLeft: 2, ready: [0] }),
        malformed: applyIncomingPhase('bogus-phase', { plans: [{ unit: 0 }] })
      };

      // category: remote-command-legality — every sequential command is a request.
      // A rejected request must leave the host board, action state, FX, and busy latch byte-for-byte unchanged.
      const hostActionFixture = () => {
        const fixture = boot({ mpMode: 'host' });
        const actor = units.findIndex(unit => unit.alive && unit.team === 1);
        const mate = units.findIndex((unit, index) => index !== actor && unit.alive && unit.team === 1);
        const foe = units.findIndex(unit => unit.alive && unit.team === 0);
        units.forEach((unit, index) => { unit.alive = index === actor || index === mate || index === foe; });
        for (const cell of cells) { cell.wall = false; cell.hard = false; cell.wtype = 0; cell.dmg = 0; }
        const center = hexAt(0, 0);
        units[actor].hex = center;
        units[foe].hex = hexShift(center, 0, 2);
        units[mate].hex = hexShift(center, 3, 2);
        for (const unit of [units[actor], units[mate], units[foe]]) {
          unit.tbAp = 1; unit.tbStunnedThisTurn = false; unit.tbStunTurns = 0;
          unit.suppressing = false; unit.supCoolMs = 0; unit.spinMs = 0; unit.spinCoolMs = 0;
          unit.sprinting = false; unit.horde = false; unit.alive = true;
        }
        flag = null; shotFx = []; fx = []; warpFx = []; lastEvent = '';
        occTouch(); tbBeginTurn(1);
        tbIntel = { vis: new Map([[allyOf(1), new Set([units[actor].hex, units[mate].hex, units[foe].hex])]]) };
        return { ...fixture, actor, mate, foe };
      };
      const actionState = () => JSON.stringify({
        seat: tb.seat, round: tb.round, busy: !!tb.busy, acts: tb.acts, actsLeft: tb.actsLeft, lastEvent,
        units: units.map(unit => ({
          team: unit.team, hex: unit.hex, alive: unit.alive, tbAp: unit.tbAp, tbActivated: !!unit.tbActivated,
          tbMovedTurn: !!unit.tbMovedTurn, moveCooldown: unit.moveCooldown || 0,
          fireCooldown: unit.cooldown || 0, pushCooldown: unit.pushCooldown || 0,
          reactCooldown: unit.reactCd || 0, state: unit.state, order: (unit.order || []).slice(),
          stunned: unit.tbStunnedThisTurn, spinMs: unit.spinMs || 0,
          spinCoolMs: unit.spinCoolMs || 0, suppressing: !!unit.suppressing,
          supCoolMs: unit.supCoolMs || 0, sprinting: !!unit.sprinting,
          overwatch: unit.ow ? unit.ow.slice() : null, facing: unit.facing, focus: unit.focus,
          focusSource: unit.focusSource, aimA: unit.aimA, hand: unit.hand, rgHold: !!unit.rgHold,
          breachCutT: unit.breachCutT || 0, stunMs: unit.stunMs || 0,
          tbStunTurns: unit.tbStunTurns || 0, nzOffend: (unit.nzOffend || []).slice(),
          shakeMs: unit.shakeMs || 0, animFrom: unit.animFrom, animTo: unit.animTo
        })),
        walls: cells.map(cell => cell.wall ? [1, cell.hard ? 1 : 0, cell.wtype || 0] : 0),
        shotFx: shotFx.length, fx: fx.length, warpFx: warpFx.length,
        breachCuts: BREACH_CUT.map(cut => ({ team: cut.team, walls: cut.walls.slice(), breachers: cut.breachers.slice() }))
      });
      const request = (fixture, message) => {
        const before = actionState();
        mpHostReceive({ _team: 1 }, { t: 'input', team: 1, ...message });
        return { unchanged: actionState() === before, busy: !!tb.busy, seat: tb.seat, round: tb.round };
      };
      const shootCase = configure => {
        const fixture = hostActionFixture();
        if (configure) configure(fixture);
        return { fixture, result: request(fixture, { action: 'tbshoot', shooter: fixture.actor, target: fixture.foe }) };
      };

      const rejected = {};
      rejected.friendlyFire = (() => { const f = hostActionFixture(); return request(f, { action: 'tbshoot', shooter: f.actor, target: f.mate }); })();
      rejected.beyondRange = shootCase(f => {
        units[f.actor].type = 'shield'; units[f.actor].hex = hexAt(-N, 0); units[f.foe].hex = hexAt(N, 0); occTouch();
        tbIntel.vis.set(allyOf(1), new Set([units[f.actor].hex, units[f.foe].hex]));
      }).result;
      rejected.invisible = shootCase(f => { tbIntel.vis.set(allyOf(1), new Set([units[f.actor].hex])); }).result;
      rejected.stunned = shootCase(f => { units[f.actor].tbStunnedThisTurn = true; }).result;
      rejected.carrier = shootCase(f => { flag = { hex: units[f.actor].hex, carrier: f.actor, captured: false }; }).result;
      rejected.noAp = shootCase(f => { units[f.actor].tbAp = 0; }).result;
      rejected.noTurn = shootCase(() => { tb.seat = 0; }).result;

      rejected.invalidPush = (() => { const f = hostActionFixture(); const empty = hexShift(units[f.actor].hex, 0, 1); return request(f, { action: 'tbpush', unit: f.actor, hex: empty }); })();
      rejected.nonAdjacentPush = (() => { const f = hostActionFixture(); const wall = hexShift(units[f.actor].hex, 0, 2); cells[wall].wall = true; return request(f, { action: 'tbpush', unit: f.actor, hex: wall }); })();
      rejected.unavailableSpin = (() => { const f = hostActionFixture(); units[f.actor].spinCoolMs = 5000; return request(f, { action: 'tbspin', unit: f.actor }); })();
      rejected.unavailableSuppress = (() => { const f = hostActionFixture(); units[f.actor].supCoolMs = 5000; return request(f, { action: 'tbsuppress', unit: f.actor }); })();

      const wrongUnit = {};
      for (const action of ['tbmove', 'tbshoot', 'tbpush', 'tbspin', 'tbsuppress']) {
        const f = hostActionFixture();
        const wall = hexShift(units[f.foe].hex, 0, 1); cells[wall].wall = true;
        const message = action === 'tbmove' ? { action, unit: f.foe, path: oneStep(f.foe) }
          : action === 'tbshoot' ? { action, shooter: f.foe, target: f.actor }
            : action === 'tbpush' ? { action, unit: f.foe, hex: wall }
              : { action, unit: f.foe };
        wrongUnit[action] = request(f, message);
      }

      const whileBusy = {};
      for (const action of ['tbmove', 'tbshoot', 'tbpush', 'tbspin', 'tbsuppress']) {
        const f = hostActionFixture();
        const wall = hexShift(units[f.actor].hex, 1, 1); cells[wall].wall = true;
        tb.busy = true;
        const message = action === 'tbmove' ? { action, unit: f.actor, path: oneStep(f.actor) }
          : action === 'tbshoot' ? { action, shooter: f.actor, target: f.foe }
            : action === 'tbpush' ? { action, unit: f.actor, hex: wall }
              : { action, unit: f.actor };
        whileBusy[action] = request(f, message);
      }

      const legal = {};
      {
        const f = hostActionFixture(); const destination = oneStep(f.actor)[1];
        request(f, { action: 'tbmove', unit: f.actor, path: [units[f.actor].hex, destination] });
        legal.tbmove = { moved: units[f.actor].hex === destination, busy: tb.busy };
      }
      {
        const f = hostActionFixture(); const beforeShots = shotFx.length;
        request(f, { action: 'tbshoot', shooter: f.actor, target: f.foe });
        legal.tbshoot = { fired: shotFx.length > beforeShots, busy: tb.busy };
      }
      {
        const f = hostActionFixture(); const wall = hexShift(units[f.actor].hex, 1, 1), beyond = hexShift(wall, 1, 1);
        cells[wall].wall = true; cells[wall].hard = false;
        request(f, { action: 'tbpush', unit: f.actor, hex: wall });
        legal.tbpush = { occupiedWallHex: units[f.actor].hex === wall, wallAdvanced: !!cells[beyond].wall, busy: tb.busy };
      }
      {
        const f = hostActionFixture(); request(f, { action: 'tbspin', unit: f.actor });
        legal.tbspin = { spinning: (units[f.actor].spinMs || 0) > 0, busy: tb.busy };
      }
      {
        const f = hostActionFixture(); request(f, { action: 'tbsuppress', unit: f.actor });
        legal.tbsuppress = { suppressing: units[f.actor].suppressing, busy: tb.busy };
      }
      {
        hostActionFixture(); const before = { seat: tb.seat, round: tb.round };
        mpHostReceive({ _team: 1 }, { t: 'input', team: 1, action: 'tbpass' });
        legal.tbpass = { before, after: { seat: tb.seat, round: tb.round } };
      }
      const passRejected = {};
      {
        hostActionFixture(); const before = { seat: tb.seat, round: tb.round, busy: tb.busy };
        mpHostReceive({ _team: 0 }, { t: 'input', team: 0, action: 'tbpass' });
        passRejected.wrongSeat = { unchanged: JSON.stringify(before) === JSON.stringify({ seat: tb.seat, round: tb.round, busy: tb.busy }) };
      }
      {
        hostActionFixture(); tb.busy = true; const before = { seat: tb.seat, round: tb.round, busy: tb.busy };
        mpHostReceive({ _team: 1 }, { t: 'input', team: 1, action: 'tbpass' });
        passRejected.busy = { unchanged: JSON.stringify(before) === JSON.stringify({ seat: tb.seat, round: tb.round, busy: tb.busy }) };
      }
      /* A BLOCKED RAY IS NO LONGER A FORGERY (Ian 2026-08-25: "if you fire, no matter what, it
         should fire wherever the laser is pointing, even if it's going to hit a wall"). This case
         used to live in `rejected`, back when tbCanExecuteShoot demanded tbOutcome().kill. Pulling
         the trigger into cover is a legal turn now -- the round chips the barricade -- so the host
         must APPLY a peer's request for it, exactly as it applies the local player's tap. What the
         transport still refuses is unchanged and asserted above: wrong seat, wrong unit, a friendly,
         an unseen or out-of-range target, a stunned or spent trooper. Candidacy gates; geometry
         advises. */
      const allowed = {};
      allowed.blockedTarget = shootCase(f => {
        const wallHex = hexShift(units[f.actor].hex, 0, 1); cells[wallHex].wall = true; cells[wallHex].hard = false;
      }).result;

      out.remoteLegality = { rejected, allowed, wrongUnit, whileBusy, legal, passRejected };

      // category: legacy-remote-gate — real-time commands stay inert in sequential mode;
      // focus and flip remain free only for the live active seat while the turn is not busy.
      const legacyRealtime = {};
      {
        const f = hostActionFixture(); legacyRealtime.move = request(f, { action: 'move', unit: f.actor, path: oneStep(f.actor) });
      }
      {
        const f = hostActionFixture(); const wall = hexShift(units[f.actor].hex, 1, 1); cells[wall].wall = true;
        legacyRealtime.push = request(f, { action: 'push', unit: f.actor, hex: wall });
      }
      {
        const f = hostActionFixture(); legacyRealtime.spin = request(f, { action: 'spin', unit: f.actor });
      }
      {
        const f = hostActionFixture(); units[f.actor].focus = units[f.foe].hex;
        legacyRealtime.rghold = request(f, { action: 'rghold', unit: f.actor });
      }
      {
        /* BREACH IS A BOWLING PIN NOW (Ian 2026-08-26): two shoulder-to-shoulder breachers,
           a third trooper on the back-centre hex, and the three walls the pair BOTH touch.
           Two adjacent hexes share exactly two neighbours -- one becomes the centre wall, the
           other the support post -- so every piece below is forced, not searched. */
        const f = hostActionFixture(), actorHex = units[f.actor].hex;
        const support = units.findIndex((unit, index) =>
          index !== f.actor && index !== f.mate && index !== f.foe && unit.team === units[f.actor].team);
        if (support < 0) throw new Error('No third trooper available for the breach support post.');
        units[support].alive = true;
        const mateHex = (adj[actorHex] || []).find(hex => hex !== units[f.foe].hex && !cells[hex].wall);
        units[f.mate].hex = mateHex;
        const shared = (adj[actorHex] || []).filter(hex => (adj[mateHex] || []).includes(hex));
        if (shared.length !== 2) throw new Error('No shared-neighbour pair for the breach fixture.');
        const [wc, back] = shared;
        const wa = (adj[actorHex] || []).find(hex => hex !== mateHex && (adj[wc] || []).includes(hex));
        const wb = (adj[mateHex] || []).find(hex => hex !== actorHex && (adj[wc] || []).includes(hex));
        if (wa == null || wb == null) throw new Error('No valid breach arc fixture.');
        units[support].hex = back;
        for (const hex of [wa, wc, wb]) { cells[hex].wall = true; cells[hex].hard = false; }
        _wallGen++; occTouch(); _brMemo = null;
        legacyRealtime.breachAvailable = !!breachClusterFor(f.actor);
        legacyRealtime.breach = request(f, { action: 'breach', unit: f.actor });
      }
      const forgedFree = {};
      for (const action of ['focus', 'flip']) {
        const f = hostActionFixture(); tb.seat = 0;
        forgedFree[`offTurn${action}`] = request(f, action === 'focus'
          ? { action, unit: f.actor, hex: units[f.foe].hex, dir: 2 }
          : { action, unit: f.actor });
      }
      for (const action of ['focus', 'flip']) {
        const f = hostActionFixture(); tb.busy = true;
        forgedFree[`busy${action}`] = request(f, action === 'focus'
          ? { action, unit: f.actor, hex: units[f.foe].hex, dir: 2 }
          : { action, unit: f.actor });
      }
      const legalFree = {};
      {
        const f = hostActionFixture(), actor = units[f.actor], before = { ap: actor.tbAp, busy: tb.busy, seat: tb.seat };
        mpHostReceive({ _team: 1 }, { t: 'input', team: 1, action: 'focus', unit: f.actor, hex: units[f.foe].hex, dir: 2 });
        legalFree.focus = { before, after: { ap: actor.tbAp, busy: tb.busy, seat: tb.seat, focus: actor.focus, facing: actor.facing }, expectedFocus: units[f.foe].hex };
      }
      {
        const f = hostActionFixture(), actor = units[f.actor], before = { ap: actor.tbAp, busy: tb.busy, seat: tb.seat, hand: actor.hand };
        mpHostReceive({ _team: 1 }, { t: 'input', team: 1, action: 'flip', unit: f.actor });
        legalFree.flip = { before, after: { ap: actor.tbAp, busy: tb.busy, seat: tb.seat, hand: actor.hand } };
      }
      out.legacyRemoteGate = { legacyRealtime, forgedFree, legalFree };

      // category: neutral-zone-authority — a remote punt is a free turn control, so only the
      // active, not-busy seat may apply it; the legal active-seat request still moves and stuns.
      const neutralZoneFixture = () => {
        const fixture = hostActionFixture(), center = hexAt(0, 0);
        units[fixture.actor].hex = center;
        units[fixture.foe].hex = hexShift(center, 0, 1);
        units[fixture.foe].nzOffend = [fixture.actor];
        units[fixture.foe].tbStunTurns = 0; units[fixture.foe].tbStunnedThisTurn = false;
        units[fixture.foe].stunMs = 0; units[fixture.foe].state = 'hold';
        occTouch();
        return fixture;
      };
      const neutralZoneAuthority = {};
      {
        const f = neutralZoneFixture(); tb.seat = 0;
        neutralZoneAuthority.offTurn = request(f, { action: 'nzkick', unit: f.actor, target: f.foe });
      }
      {
        const f = neutralZoneFixture(), actor = units[f.actor], target = units[f.foe];
        const before = { actorAp: actor.tbAp, seat: tb.seat, busy: tb.busy, targetHex: target.hex };
        mpHostReceive({ _team: 1 }, { t: 'input', team: 1, action: 'nzkick', unit: f.actor, target: f.foe });
        neutralZoneAuthority.legal = {
          before,
          after: { actorAp: actor.tbAp, seat: tb.seat, busy: tb.busy, targetHex: target.hex, targetStunTurns: target.tbStunTurns || 0 }
        };
      }
      out.neutralZoneAuthority = neutralZoneAuthority;

      // category: retired-surface — former plan/aim controls must not be constructed or leak into the rendered API/UI.
      const surfaceFixture = boot();
      let retiredPlanningReads = 0;
      const retiredPlanningValues = { actsLeft: 3, clockMs: 0, clkTot: null, ready: new Set(), wallGhosts: [] };
      for (const [key, value] of Object.entries(retiredPlanningValues)) Object.defineProperty(tb, key, {
        configurable: true,
        get() { retiredPlanningReads++; return value; }
      });
      const state = JSON.parse(render_game_to_text());
      tb.busy = true;
      const busyState = JSON.parse(render_game_to_text());
      tb.busy = false;
      for (const key of Object.keys(retiredPlanningValues)) delete tb[key];
      wizStep = 1; renderWizard();
      out.retiredSurface = {
        setSightButtons: [...document.querySelectorAll('button')].filter(button => /set sight/i.test(button.textContent)).length,
        hasPicking: !!(state.tb && Object.hasOwn(state.tb, 'picking')),
        hasAutoaim: Object.hasOwn(state.settings || {}, 'autoaim'),
        hasPlans: Object.hasOwn(tb, 'plans'),
        activeSeat: tb.seat,
        fixture: surfaceFixture,
        helpText: document.getElementById('helpList').textContent,
        setupText: document.getElementById('setupSheet').textContent,
        settingsText: (() => { renderSetPanel(); return document.getElementById('setBody').textContent; })(),
        protocolTbKeys: Object.keys(mpSnap().tb || {}).sort(),
        retiredPlanningReads,
        textApiTb: state.tb,
        busyTextApiTb: busyState.tb
      };
      return out;
    } finally {
      gTimeout = originalGTimeout;
    }
  });

  assert.deepEqual(results.twoTurns, { seats: [[0, 2, 1], [1, 1, 1], [1, 2, 1]], restored: 2 });
  assert.deepEqual(results.roundAp.opening, { seat: 0, round: 1, phase: 'active', plans: false });
  assert.deepEqual(results.roundAp.afterFirstPass, { seat: 0, round: 1, phase: 'active' });
  assert.deepEqual(results.roundAp.afterRoundOne, { seat: 0, round: 2, phase: 'active', ap: [1, 1, 1] });
  assert.deepEqual(results.roundAp.afterRoundTwo, { seat: 0, round: 3, ap: [1, 1, 1] });
  assert.equal(results.actionTransition.firstAction.accepted, true);
  assert.equal(results.actionTransition.firstAction.at, results.actionTransition.firstDestination);
  assert.equal(results.actionTransition.firstAction.busy, true);
  assert.equal(results.actionTransition.firstAction.callbacks, 1);
  assert.ok(results.actionTransition.firstAction.delay >= 260);
  assert.equal(results.actionTransition.afterHandoff.at, results.actionTransition.firstDestination);
  assert.deepEqual(results.actionTransition.afterHandoff, { seat: 0, round: 1, at: results.actionTransition.firstDestination });
  assert.deepEqual(results.actionTransition.afterFullCycle, { seat: 0, round: 2 });
  assert.equal(results.actionTransition.secondAccepted, true);
  assert.equal(results.actionTransition.secondAt, results.actionTransition.secondDestination);
  assert.equal(results.actionTransition.secondCallbacks, 1);
  assert.deepEqual(results.actionTransition.afterSecondHandoff, { seat: 0, round: 2 });
  assert.deepEqual(results.freeAim.before, { hex: results.freeAim.after.hex, seat: results.freeAim.after.seat, round: results.freeAim.after.round, busy: false });
  assert.equal(results.freeAim.after.focusSource, 'user');
  assert.equal(typeof results.freeAim.after.aimA, 'number');
  assert.deepEqual(results.timeout.before, results.timeout.after);
  assert.equal(results.timeout.explicitPassSeat, 0);
  assert.equal(results.hostAuthority.spoofAfter, results.hostAuthority.spoofBefore);
  assert.equal(results.hostAuthority.hostAt, results.hostAuthority.hostDestination);
  assert.equal(results.hostAuthority.busy, true);
  assert.equal(results.guestAuthority.accepted, true);
  assert.equal(results.guestAuthority.after, results.guestAuthority.before);
  assert.equal(results.guestAuthority.seat, 0);
  assert.deepEqual(results.guestAuthority.messages.map(message => message.action), ['tbmove', 'tbpass']);
  assert.equal(results.guestWaitingView.waiting, true);
  assert.deepEqual(results.guestWaitingView.modes, ['tbfit', 'team', 'team']);
  assert.ok(results.guestWaitingView.zooms[1] > results.guestWaitingView.zooms[0], 'TEAM view did not zoom in while the guest waited');
  assert.ok(results.guestWaitingView.zooms[2] > results.guestWaitingView.zooms[1], 'TIGHT view did not zoom past TEAM while the guest waited');
  assert.deepEqual(results.guestWaitingView.move, { accepted: false, before: results.guestWaitingView.move.before, after: results.guestWaitingView.move.before });
  assert.deepEqual(results.protocolValidation.before, { seat: 1, round: 1, hasPlans: false });
  assert.deepEqual(results.protocolValidation.after, { seat: 1, round: 1, hasPlans: false, phase: 'active' });
  assert.ok(results.protocolValidation.malformed.steps > results.protocolValidation.malformed.maxSteps);
  assert.deepEqual(results.protocolValidation.malformed.after, results.protocolValidation.malformed.before);
  assert.equal(results.protocolValidation.legal.at, results.protocolValidation.legal.destination);
  assert.equal(results.protocolValidation.legal.busy, true);
  for (const [name, result] of Object.entries(results.remoteLegality.rejected)) assert.equal(result.unchanged, true, `forged ${name} request mutated host state`);
  for (const [name, result] of Object.entries(results.remoteLegality.allowed)) assert.equal(result.unchanged, false, `host refused ${name}, which is a legal request now`);
  for (const [action, result] of Object.entries(results.remoteLegality.wrongUnit)) assert.equal(result.unchanged, true, `${action} accepted another seat's unit`);
  for (const [action, result] of Object.entries(results.remoteLegality.whileBusy)) assert.equal(result.unchanged, true, `${action} mutated state while a turn action was busy`);
  for (const [action, result] of Object.entries(results.remoteLegality.legal)) {
    if (action === 'tbpass') continue;
    assert.equal(result.busy, true, `${action} positive control did not arm the handoff`);
    assert.ok(Object.values(result).some(value => value === true), `${action} positive control did not execute`);
  }
  assert.deepEqual(results.remoteLegality.legal.tbpass, { before: { seat: 1, round: 1 }, after: { seat: 1, round: 1 } });
  assert.equal(results.remoteLegality.passRejected.wrongSeat.unchanged, true);
  assert.equal(results.remoteLegality.passRejected.busy.unchanged, true);
  assert.equal(results.legacyRemoteGate.legacyRealtime.breachAvailable, true);
  for (const [action, result] of Object.entries(results.legacyRemoteGate.legacyRealtime)) {
    if (action === 'breachAvailable') continue;
    assert.equal(result.unchanged, true, `legacy ${action} command mutated sequential state`);
  }
  for (const [action, result] of Object.entries(results.legacyRemoteGate.forgedFree)) {
    assert.equal(result.unchanged, true, `forged ${action} command mutated sequential state`);
  }
  assert.equal(results.legacyRemoteGate.legalFree.focus.after.focus, results.legacyRemoteGate.legalFree.focus.expectedFocus);
  assert.deepEqual(
    { ap: results.legacyRemoteGate.legalFree.focus.after.ap, busy: results.legacyRemoteGate.legalFree.focus.after.busy, seat: results.legacyRemoteGate.legalFree.focus.after.seat },
    results.legacyRemoteGate.legalFree.focus.before
  );
  assert.notEqual(results.legacyRemoteGate.legalFree.flip.after.hand, results.legacyRemoteGate.legalFree.flip.before.hand);
  assert.deepEqual(
    { ap: results.legacyRemoteGate.legalFree.flip.after.ap, busy: results.legacyRemoteGate.legalFree.flip.after.busy, seat: results.legacyRemoteGate.legalFree.flip.after.seat },
    { ap: results.legacyRemoteGate.legalFree.flip.before.ap, busy: results.legacyRemoteGate.legalFree.flip.before.busy, seat: results.legacyRemoteGate.legalFree.flip.before.seat }
  );
  assert.equal(results.neutralZoneAuthority.offTurn.unchanged, true, 'forged off-turn neutral-zone punt mutated host state');
  assert.notEqual(results.neutralZoneAuthority.legal.after.targetHex, results.neutralZoneAuthority.legal.before.targetHex, 'legal active-seat punt did not move its target');
  assert.equal(results.neutralZoneAuthority.legal.after.targetStunTurns, 1, 'legal active-seat punt did not arm the target stun');
  assert.deepEqual(
    { actorAp: results.neutralZoneAuthority.legal.after.actorAp, seat: results.neutralZoneAuthority.legal.after.seat, busy: results.neutralZoneAuthority.legal.after.busy },
    { actorAp: results.neutralZoneAuthority.legal.before.actorAp, seat: results.neutralZoneAuthority.legal.before.seat, busy: results.neutralZoneAuthority.legal.before.busy }
  );
  assert.deepEqual(results.snapshotValidation.active, { phase: 'active', seat: 1, busy: false, legacyKeys: [] });
  assert.deepEqual(results.snapshotValidation.oldPlan, { phase: 'active', seat: 1, busy: false, legacyKeys: [] });
  assert.deepEqual(results.snapshotValidation.malformed, { phase: 'active', seat: 1, busy: false, legacyKeys: [] });
  assert.equal(results.retiredSurface.setSightButtons, 0);
  assert.equal(results.retiredSurface.hasPicking, false);
  assert.equal(results.retiredSurface.hasAutoaim, false);
  assert.equal(results.retiredSurface.hasPlans, false);
  assert.equal(results.retiredSurface.activeSeat, 0);
  assert.ok(results.retiredSurface.fixture.team0 >= 0 && results.retiredSurface.fixture.team1 >= 0);
  assert.equal(results.retiredSurface.textApiTb.seatCanAct, true);
  assert.equal(results.retiredSurface.textApiTb.passAvailable, true);
  assert.equal(results.retiredSurface.textApiTb.seatCanAct, results.retiredSurface.textApiTb.passAvailable);
  assert.ok(results.retiredSurface.textApiTb.units.some(unit => unit.team === results.retiredSurface.activeSeat && unit.canAct), 'active seat exposes no legal unit');
  assert.ok(results.retiredSurface.textApiTb.units.filter(unit => unit.team !== results.retiredSurface.activeSeat).every(unit => unit.canAct === false), 'off-seat unit advertised canAct');
  assert.equal(results.retiredSurface.busyTextApiTb.seatCanAct, false);
  assert.equal(results.retiredSurface.busyTextApiTb.passAvailable, false);
  assert.equal(results.retiredSurface.busyTextApiTb.seatCanAct, results.retiredSurface.busyTextApiTb.passAvailable);
  assert.ok(results.retiredSurface.busyTextApiTb.units.every(unit => unit.canAct === false), 'busy turn advertised an actionable unit');
  assert.match(results.retiredSurface.helpText, /one active (?:seat|commander)/i);
  assert.match(results.retiredSurface.helpText, /pass/i);
  assert.match(results.retiredSurface.helpText, /Step 1 sets match format, objective, and movement mode\./);
  assert.match(results.retiredSurface.helpText, /Tap a trooper on the board to select it\./);
  assert.match(results.retiredSurface.helpText, /In real-time, long-press opens the action ring with HOLD and the other live commands\./);
  assert.match(results.retiredSurface.helpText, /In turn-based, long-press offers SUPPRESS and SPIN only\./);
  assert.match(results.retiredSurface.helpText, /Tap an already-selected trooper to flip its firing shoulder; shoulder flip is never in the action ring\./);
  assert.doesNotMatch(results.retiredSurface.helpText, /Long-press a trooper to open its on-board action ring for GUARD, SUPPRESS, shoulder flip, spin, and squad commands\./);
  assert.doesNotMatch(results.retiredSurface.helpText, /\bGUARD\b/);
  assert.match(results.retiredSurface.helpText, /TAKE means the physical ray reaches that target and the shot will fire\./);
  assert.match(results.retiredSurface.helpText, /WALL means a wall will absorb the shot\./);
  assert.match(results.retiredSurface.helpText, /BLOCKED means another body or the lane itself stops the shot\./);
  assert.doesNotMatch(results.retiredSurface.helpText, /simultaneous|20-second|shared round|ready locks|turn style|bottom roster dock|trooper cards dock/i);
  assert.doesNotMatch(results.retiredSurface.helpText, /\b(?:CLEAR|PLATE|BODY|CORE)\b/);
  assert.match(results.retiredSurface.setupText, /one seat at a time/i);
  assert.doesNotMatch(results.retiredSurface.setupText, /plan, then resolve/i);
  assert.doesNotMatch(results.retiredSurface.settingsText, /orders timer|auto-ready|round automatically/i);
  assert.equal(results.retiredSurface.retiredPlanningReads, 0, 'public text API still constructs retired planning fields before hiding them');
  assert.equal(results.retiredSurface.textApiTb.turnSystem, 'sequential');
  assert.equal(results.retiredSurface.textApiTb.phasePresentation, 'ACTIVE TURN');
  for (const field of ['actionPool', 'actionsLeft', 'timerTotalMs', 'timerRemainingMs', 'endCondition', 'plannedGhosts', 'plannedWalls', 'participatingPlayers', 'playersCommitted']) {
    assert.equal(Object.hasOwn(results.retiredSurface.textApiTb, field), false, `retired text API field ${field} is still public`);
  }
  for (const field of ['clockMs', 'clkTot', 'actsLeft']) assert.equal(results.retiredSurface.protocolTbKeys.includes(field), false, `retired turn wire field ${field} is still public`);

  const artifactDir = path.join(__dirname, '..', 'artifacts', 'tests', 'test-turn-simultaneous');
  fs.mkdirSync(artifactDir, { recursive: true });
  await page.screenshot({ path: path.join(artifactDir, 'current-turn-lifecycle.png'), fullPage: true });
  assertNoPageErrors(errors);
  console.log(JSON.stringify({ pass: true, categories: Object.keys(results), results }, null, 2));
}))().catch(error => { console.error(error); process.exit(1); });
