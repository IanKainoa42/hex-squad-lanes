#!/usr/bin/env node
/* Focused browser regression for the frozen-board simultaneous turn lifecycle.
   Start a local server, then run:
   HSL_URL=http://127.0.0.1:8765/app/www/index.html node tools/test-turn-simultaneous.js */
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

function assert(value, message) {
  if (!value) throw new Error(message);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  page.on('pageerror', error => errors.push(`page: ${error.message}`));
  await page.goto(url, { waitUntil: 'load' });

  const results = await page.evaluate(() => {
    const fail = message => { throw new Error(message); };
    const ok = (value, message) => { if (!value) fail(message); };
    const boot = ({ autoReady = 'off', mpMode = 'local', ai = true } = {}) => {
      if (tb && tb.resolveTimer) clearTimeout(tb.resolveTimer);
      settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
      settings.mode = 'turns'; settings.autoReady = autoReady; settings.walls = 'sparse';
      settings.seats = [false, ai, true, true, true, true];
      mp.active = mpMode !== 'local'; mp.isHost = mpMode === 'host'; mp.myTeam = 0;
      newGame(); cullLobbyDummies(); tbStart(); setScreen('battle');
      TUNE.tbCineMs = 0; TUNE.tbSimSettle = 120; TUNE.tbSimMs = 900; TUNE.tbMarchMul = .2;
      units.forEach(u => { u.cooldown = 1e9; u.reactCd = 1e9; });
      if (ai) { tb.plans[1] = []; tb.ready.add(1); }
      return units.map((u, i) => ({ u, i })).filter(x => x.u.alive && x.u.team === 0).map(x => x.i);
    };
    const oneStep = ui => {
      const entry = [...pathReach(ui, tbMoveRange(units[ui])).entries()]
        .find(([h, p]) => h !== units[ui].hex && p.length === 2);
      if (!entry) fail(`No one-step route for unit ${ui}`);
      return entry[1].slice();
    };
    const completeResolve = () => {
      if (tb.phase !== 'resolve') fail(`Expected resolve, got ${tb.phase}`);
      refreshReach(); draw();
      const hadRouteAfterRender = units.some(u => u.order && u.order.length > 1);
      let guard = 0;
      while (tb.live && !S.over && guard++ < 500) updateSim(40);
      if (tb.resolveTimer) { clearTimeout(tb.resolveTimer); tb.resolveTimer = null; }
      if (!S.over && tb.phase === 'resolve' && !tb.live) tbSimBeginPlanning();
      return hadRouteAfterRender;
    };
    const out = {};

    // 0 queued: manual READY must still resolve and reopen planning.
    boot(); tbSimReady();
    out.zero = { renderKeptRoute: completeResolve(), round: tb.round, phase: tb.phase };
    ok(out.zero.round === 2 && out.zero.phase === 'plan', '0-order manual ready did not reach round 2');

    // 1 queued: manual READY must execute the submitted route before round 2.
    { const mine = boot(), from = units[mine[0]].hex, path = oneStep(mine[0]), to = path[1];
      tbOrderMove(mine[0], path); tbSimReady();
      const kept = completeResolve();
      out.one = { from, to, at: units[mine[0]].hex, kept, round: tb.round };
      ok(kept && out.one.at === to && tb.round === 2, '1-order manual ready lost or skipped the route'); }

    // 3 queued: all three acted/no-shot auto-ready must preserve every route.
    { const mine = boot({ autoReady: 'on' }), targets = [];
      for (const ui of mine) { const path = oneStep(ui); targets.push(path[1]); tbOrderMove(ui, path); }
      ok(tb.phase === 'resolve', '3-order auto-ready did not start resolve');
      const kept = completeResolve(), at = mine.map(ui => units[ui].hex);
      out.three = { targets, at, kept, round: tb.round };
      ok(kept && at.every((h, i) => h === targets[i]) && tb.round === 2, '3-order auto-ready lost a submitted route'); }

    // Timeout submits the current partial play rather than discarding it.
    { const mine = boot(), path = oneStep(mine[0]), to = path[1];
      tbOrderMove(mine[0], path); tb.clockMs = TB_TURN_MS - 10; tickShotClock(20);
      ok(tb.phase === 'resolve', '20-second expiry did not resolve');
      const kept = completeResolve(); out.timeout = { at: units[mine[0]].hex, to, kept, round: tb.round };
      ok(kept && out.timeout.at === to && tb.round === 2, 'timeout discarded the partial plan'); }

    // Two full consecutive rounds prove AP and planning input unlock again.
    { const mine = boot(); const destinations = [];
      for (let round = 1; round <= 2; round++) {
        const path = oneStep(mine[0]); destinations.push(path[1]); tbOrderMove(mine[0], path); tbSimReady(); completeResolve();
        ok(tb.round === round + 1 && tb.phase === 'plan' && tbActiveInput(), `planning did not unlock after round ${round}`);
      }
      out.twoRounds = { destinations, at: units[mine[0]].hex, round: tb.round, ap: units[mine[0]].tbAp };
      ok(out.twoRounds.at === destinations[1] && tb.round === 3 && out.twoRounds.ap === 2, 'second replay or AP reset failed'); }

    // Tap-to-aim is free, ghost-only during planning, and survives serialization/resolution.
    { const mine = boot(), ui = mine[0], before = units[ui].facing;
      S.sel = ui; const aimHex = cells.findIndex((cell, h) => !cell.wall && !unitAt(h) && hexDistance(units[ui].hex, h) >= 3 && centers[h]);
      tbPointerUp({ ...centers[aimHex] }, false, [], false, -1);
      const wire = tbSerializePlan(0), aim = wire.find(p => p.ui === ui).aim;
      ok(aim && units[ui].facing === before && units[ui].tbGhost, 'tap-to-aim mutated the frozen board or failed to create a ghost');
      tbSimReady(); const resolvedFacing = units[ui].facing; completeResolve();
      out.aim = { before, planned: aim.dir, resolvedFacing, wireHasSight: wire.some(p => Object.prototype.hasOwnProperty.call(p, 'sight')) };
      ok(resolvedFacing === aim.dir && !out.aim.wireHasSight, 'planned aim did not replay or legacy sight leaked onto the wire'); }

    // Host accepts a validated remote plan, drops legacy sight, and resolves both players.
    { boot({ mpMode: 'host', ai: false });
      const local = units.findIndex(u => u.alive && u.team === 0), remote = units.findIndex(u => u.alive && u.team === 1);
      const lp = oneStep(local), rp = oneStep(remote); tbOrderMove(local, lp); tbSimReady();
      const rawPlan = [{ ui: remote, acts: [{ t: 'move', path: rp }], sight: [1, 2], aim: { dir: 3, focus: rp[1] } }], sanitized = tbSanitizePlan(rawPlan, 1);
      ok(!Object.prototype.hasOwnProperty.call(sanitized[0], 'sight') && sanitized[0].aim.dir === 3, 'host retained legacy sight or rejected current aim');
      mpHostReceive({ _team: 1 }, { t: 'input', team: 1, action: 'tbready', plan: rawPlan }); ok(tb.phase === 'resolve', 'host protocol did not launch the combined resolve');
      const kept = completeResolve(); out.host = { localAt: units[local].hex, remoteAt: units[remote].hex, kept, round: tb.round };
      ok(kept && out.host.localAt === lp[1] && out.host.remoteAt === rp[1], 'host replay lost local or remote order'); }

    // The host's shared 20-second deadline submits its local partial plan and gives a silent remote player an empty plan.
    { boot({ mpMode: 'host', ai: false });
      const local = units.findIndex(u => u.alive && u.team === 0), path = oneStep(local), to = path[1]; tbOrderMove(local, path);
      tb.clockMs = TB_TURN_MS - 10; tickShotClock(20); ok(tb.phase === 'resolve', 'online host timeout did not launch resolve');
      const kept = completeResolve(); out.hostTimeout = { at: units[local].hex, to, kept, round: tb.round };
      ok(kept && out.hostTimeout.at === to && tb.round === 2, 'online host timeout discarded its local partial plan'); }

    // Guest submits one complete current-schema plan and keeps its frozen local board while waiting.
    { const mine = boot({ mpMode: 'guest', ai: false }), ui = mine[0], path = oneStep(ui), from = units[ui].hex; let sent = null;
      mpSendInput = message => { sent = JSON.parse(JSON.stringify(message)); };
      tbOrderMove(ui, path); const h = tbPlannedHex(ui), c = centers[h]; tbPlanAimAt(ui, { x: c.x, y: c.y - HEXR * 4 }); tbSimReady();
      out.guest = { sent, at: units[ui].hex, from, ready: tb.ready.has(0) };
      ok(sent && sent.action === 'tbready' && sent.plan[0].aim && !Object.prototype.hasOwnProperty.call(sent.plan[0], 'sight'), 'guest did not send the current complete plan');
      ok(out.guest.at === from && out.guest.ready, 'guest waiting state mutated the frozen board or failed to lock ready'); }

    const state = JSON.parse(render_game_to_text());
    out.surface = {
      setSightButtons: [...document.querySelectorAll('button')].filter(b => /set sight/i.test(b.textContent)).length,
      hasPicking: state.tb && Object.prototype.hasOwnProperty.call(state.tb, 'picking'),
      hasAutoaim: Object.prototype.hasOwnProperty.call(state.settings || {}, 'autoaim'),
      freeTeaching: state.tb && state.tb.actionTeaching && state.tb.actionTeaching.freeToTeam
    };
    ok(!out.surface.setSightButtons && !out.surface.hasPicking && !out.surface.hasAutoaim, 'retired control remains on a UI/state surface');
    return out;
  });

  await page.screenshot({ path: '/tmp/hsl-turn-simultaneous-regression.png', fullPage: true });
  assert(errors.length === 0, errors.join('\n'));
  console.log(JSON.stringify({ pass: true, results, errors, screenshot: '/tmp/hsl-turn-simultaneous-regression.png' }, null, 2));
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
