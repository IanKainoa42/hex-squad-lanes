#!/usr/bin/env node
/* Regression for the LIVE, LETHAL ring collapse (2026-08-17).
   The ring used to fall only inside a frozen 'regroup' phase and shove whoever it caught one hex
   inward. It now falls on its own clock during live combat and kills. This drives a full AI-vs-AI
   TDM match through updateSim to completion and asserts the things that can silently break.

   Start a local server, then run:
   HSL_URL=http://127.0.0.1:8765/app/www/index.html node tools/test-ring-collapse.js

   HARNESS TRAPS THIS FILE WORKS AROUND (see .learnings + memory):
   - updateSim never advances GT, so every gnow()-based lifetime freezes. GT is stepped by hand.
   - Math.random is seeded so a rerun is comparable.
   - A wiped round REVIVES everyone (wreckNextRound), so "unit is dead" is not a durable signal --
     ring kills are counted as they happen from a wrapped captureUnit, not from a final sweep. */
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
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('pageerror', e => errors.push(`page: ${e.message}`));
  await page.goto(url, { waitUntil: 'load' });

  const r = await page.evaluate(() => {
    /* deterministic RNG so a rerun is comparable */
    let seed = 20260817;
    Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

    setPro(true);
    TUNE.wreckTarget = 3;   /* a Wreck match to the shipped 21 points needs ~25 rounds; measured, 2000 virtual
                               seconds only reaches 7. Lowering the TARGET (not the lethality) is what makes the
                               real termination path reachable in a test -- see the match-length memo: measure
                               points-per-round before blaming the target. */
    settings.objective = 'tdm'; settings.mode = 'teleport'; settings.board = 7;
    settings.players = 2; settings.seats = [false, false, true, true, true, true];  /* both seats AI */
    mp.active = false;
    newGame(); cullLobbyDummies(); setScreen('battle');
    S.ai[0] = true; S.ai[1] = true;

    startWave();                    /* leave setup for real combat */
    rt.running = true; rt.countdownMs = 0;

    const out = {
      shrinkSteps: [],             /* rt.shrink value each time it changes */
      shrinkIncs: 0,               /* collapses that committed a shrink */
      roundResets: 0,              /* Wreck round resets (shrink back to 0) */
      cascadeRuns: 0,              /* rt.cascading false->true transitions */
      cascadeEnds: 0,              /* true->false */
      ringKills: 0,                /* captureUnit calls with shooterIndex -1 */
      ringKillEvents: 0,           /* those that reached the event feed */
      regroupTicks: 0,             /* ticks spent in the regroup phase (must be 0 for TDM) */
      pausedTicks: 0,              /* ticks where rt.running went false mid-match */
      standingOnFallen: 0,         /* worst case: living units on a fallen hex after a tick */
      warnRingDarkDuringCascade: 0,/* ticks mid-collapse with NO hex blinking (the lost-warning bug) */
      warnLitTicks: 0,
      maxWave: 0, ticks: 0, over: false, winner: null,
      shrinkFloorReached: false
    };

    /* count ring kills at the source: shooterIndex -1 is "the board did it" */
    const realCapture = window.captureUnit;
    window.captureUnit = function (vi, si, msg, quiet) {
      const before = units[vi] && units[vi].alive;
      const evBefore = (typeof eventLog !== 'undefined' && eventLog) ? eventLog.length : 0;
      realCapture(vi, si, msg, quiet);
      if (before && units[vi] && !units[vi].alive && !units[si]) {
        out.ringKills++;
        if ((typeof eventLog !== 'undefined' && eventLog) && eventLog.length > evBefore) out.ringKillEvents++;
      }
    };

    const DT = 50, MAX = 40000;    /* 40k ticks * 50ms = 2000 virtual seconds */
    let lastShrink = rt.shrink || 0, lastCasc = !!rt.cascading;

    for (let t = 0; t < MAX && !S.over; t++) {
      GT += DT;                     /* THE TRAP: updateSim does not advance the virtual clock */
      updateSim(DT);
      out.ticks++;

      if (rt.phase === 'regroup') out.regroupTicks++;
      if (rt.phase === 'combat' && !rt.running && !(rt.countdownMs > 0)) out.pausedTicks++;
      if ((rt.shrink || 0) !== lastShrink) {
        /* a Wreck ROUND reset sends shrink back to 0 (wreckNextRound) -- that is correct behaviour and
           not a cascade, so only INCREMENTS count as "a collapse committed its shrink" */
        if ((rt.shrink || 0) > lastShrink) out.shrinkIncs++; else out.roundResets++;
        lastShrink = rt.shrink || 0; out.shrinkSteps.push(lastShrink);
      }
      if (!!rt.cascading !== lastCasc) { lastCasc = !!rt.cascading; lastCasc ? out.cascadeRuns++ : out.cascadeEnds++; }
      if ((rt.wave || 0) > out.maxWave) out.maxWave = rt.wave || 0;
      if (doomedRingR() <= 3) out.shrinkFloorReached = true;

      if (cascadeActive()) {
        let lit = 0;
        for (let k = 0; k < cells.length; k++) if (warnRing(k)) lit++;
        if (lit > 0) out.warnLitTicks++; else out.warnRingDarkDuringCascade++;
      }
      for (const u of units) if (u.alive && fallenRing(u.hex)) out.standingOnFallen++;
    }

    out.over = !!S.over; out.winner = S.over ? S.winner : null;
    out.finalShrink = rt.shrink || 0;
    out.finalCascading = !!rt.cascading;
    out.snapHasCascade = (() => { const s = mpSnap(); return s && s.rt && 'cascading' in s.rt && 'cascMs' in s.rt; })();
    /* the wire must never carry a non-finite number (b259: Infinity throws inside BinaryPack) */
    out.snapFinite = (() => { const s = mpSnap(); return Number.isFinite(s.rt.cascMs) && Number.isFinite(s.rt.cascDone) && typeof s.rt.cascading === 'boolean'; })();
    return out;
  });

  console.log(JSON.stringify(r, null, 2));

  assert(errors.length === 0, `page/console errors:\n${errors.join('\n')}`);
  assert(r.cascadeRuns > 0, 'the ring never started collapsing in a full TDM match');
  assert(r.shrinkIncs > 0, 'rt.shrink never advanced -- the same ring would cascade forever');
  assert(r.shrinkIncs === r.cascadeEnds,
    `shrink must commit exactly once per finished collapse: ${r.cascadeEnds} ended vs ${r.shrinkIncs} shrinks`);
  assert(r.regroupTicks === 0, `TDM entered the regroup phase for ${r.regroupTicks} ticks -- there must be no break`);
  assert(r.pausedTicks === 0, `combat stopped running for ${r.pausedTicks} ticks mid-match`);
  assert(r.ringKills > 0, 'no trooper was ever killed by the ring -- lethality is not reachable');
  assert(r.ringKillEvents === r.ringKills, `ring kills must all reach the event feed: ${r.ringKillEvents}/${r.ringKills}`);
  assert(r.standingOnFallen === 0, `${r.standingOnFallen} unit-ticks spent alive on a fallen hex`);
  assert(r.warnLitTicks > 0, 'the orange warning ring was never lit during a collapse');
  assert(r.warnRingDarkDuringCascade === 0,
    `the warning ring went dark for ${r.warnRingDarkDuringCascade} ticks mid-collapse -- that is the only warning there is`);
  assert(r.finalCascading === false, 'a collapse was left running at the end of the match');
  assert(r.snapHasCascade, 'mpSnap does not carry the collapse clock -- guests would see a different board');
  assert(r.snapFinite, 'mpSnap collapse fields are not finite/boolean (BinaryPack would throw)');
  assert(r.over, `match never terminated in ${r.ticks} ticks (wave ${r.maxWave}, shrink ${r.finalShrink})`);


  /* ---- SCENARIO B: the objectives that KEEP their regroup must be untouched ----
     zomboids rebuilds barricades in its regroup and raid/ctf use it as a breather; none of them
     cascade. If this change leaked into them, the ring would start eating a Raid base's routes. */
  const bScen = await page.evaluate(() => {
    let seed = 7; Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    setPro(true);
    const res = {};
    for (const obj of ['zomboids', 'ctf', 'raid']) {
      settings.objective = obj; settings.mode = 'teleport'; settings.board = 7; settings.players = 2;
      settings.seats = [false, false, true, true, true, true]; mp.active = false;
      newGame(); cullLobbyDummies(); setScreen('battle'); S.ai[0] = true; S.ai[1] = true;
      startWave(); rt.running = true; rt.countdownMs = 0;
      let regroup = 0, casc = 0;
      for (let t = 0; t < 9000 && !S.over; t++) {
        GT += 50; updateSim(50);
        if (rt.phase === 'regroup') regroup++;
        if (cascadeActive() || rt.cascading) casc++;
      }
      res[obj] = { regroupTicks: regroup, cascadeTicks: casc, shrink: rt.shrink || 0, ringShrinks: ringShrinks() };
    }
    return res;
  });
  console.log('B ' + JSON.stringify(bScen));
  assert(bScen.zomboids.regroupTicks > 0, 'zomboids lost its between-waves regroup window');
  for (const o of ['zomboids', 'ctf', 'raid']) {
    assert(bScen[o].ringShrinks === false, `${o} must not be a shrinking objective`);
    assert(bScen[o].cascadeTicks === 0, `${o} ran a ring cascade`);
    assert(bScen[o].shrink === 0, `${o} shrank the arena`);
  }

  /* ---- SCENARIO C: a real HUMAN seat plays straight through a collapse ----
     March mode on purpose: reach is plain walk range, so reachMap is a clean read on "can this
     player still be given a move order" without a teleport charge confounding it. Every figure is
     PAIRED against the same measurement taken mid-wave with no collapse running -- a bare zero
     inside the collapse would otherwise be indistinguishable from a broken probe. */
  const cScen = await page.evaluate(() => {
    let seed = 99; Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    setPro(true);
    settings.objective = 'tdm'; settings.mode = 'march'; settings.board = 7; settings.players = 2;
    settings.seats = [false, false, true, true, true, true]; mp.active = false;
    newGame(); cullLobbyDummies(); setScreen('battle'); S.ai[0] = false; S.ai[1] = true; S.current = 0;
    startWave(); rt.countdownMs = 0; rt.running = true;
    const rb = document.getElementById('regroupBanner'), ry = document.getElementById('readyBtn');
    const probe = () => {
      const i = units.findIndex(u => u.alive && u.team === 0); S.sel = i; refreshReach();
      updatePhaseUI();
      return { reach: reachMap.size, frozen: playerMoveFrozen(), running: rt.running,
               banner: !!(rb && rb.classList.contains('show')), ready: !!(ry && ry.style.display === ''),
               lit: (() => { let n = 0; for (let k = 0; k < cells.length; k++) if (warnRing(k)) n++; return n; })() };
    };
    const out = { humanSeat: isHumanTeam(0) };
    for (let t = 0; t < 40; t++) { GT += 50; updateSim(50); }
    out.before = probe(); out.beforeCasc = !!rt.cascading;
    rt.phaseMs = waveMs() - 100;
    for (let t = 0; t < 40 && !rt.cascading; t++) { GT += 50; updateSim(50); }
    out.duringCasc = !!rt.cascading;
    out.during = probe();
    for (let t = 0; t < 20; t++) { GT += 50; updateSim(50); }
    out.deeper = probe(); out.deeperCasc = !!rt.cascading;
    return out;
  });
  console.log('C ' + JSON.stringify(cScen));
  assert(cScen.humanSeat, 'seat 0 was not a human seat -- scenario C would prove nothing');
  assert(cScen.beforeCasc === false && cScen.duringCasc && cScen.deeperCasc, 'scenario C never entered a live collapse');
  assert(cScen.before.reach > 0, 'baseline reach was 0 -- the probe is broken, not the game');
  for (const [label, st] of [['during', cScen.during], ['deeper', cScen.deeper]]) {
    assert(st.reach > 0, `player had no reachable hexes ${label} the collapse (baseline ${cScen.before.reach})`);
    assert(st.frozen === false, `player movement-frozen ${label} the collapse`);
    assert(st.running === true, `sim paused ${label} the collapse`);
    assert(st.banner === false, `regroup banner shown ${label} the collapse -- that is the warning Ian removed`);
    assert(st.ready === false, `Ready gate shown ${label} the collapse`);
    assert(st.lit > 0, `warning ring dark ${label} the collapse -- it is the only warning there is`);
  }

  console.log('\nPASS  live lethal ring collapse: '
    + `${r.cascadeRuns} collapses, shrink ${r.shrinkSteps.join('->')}, ${r.ringKills} ring kills, `
    + `0 regroup ticks, 0 paused ticks, match ended wave ${r.maxWave} winner ${r.winner}`);
  await browser.close();
})().catch(err => { console.error('FAIL ' + err.message); process.exit(1); });
