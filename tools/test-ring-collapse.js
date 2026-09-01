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
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

function assert(value, message) {
  if (!value) throw new Error(message);
}

(async () => withGamePage({ viewport: { width: 1280, height: 800 } }, async ({ page, errors }) => {

  /* ---- SCENARIO A: the collapse mechanics, on a FORCED wave clock ----
     This block used to drive a natural AI-vs-AI match and hope it lived long enough to
     see the ring fall. It does not. Measured on this tree: a Wreck match to 3 points ends
     at wave 1 after 282 ticks -- fourteen virtual seconds -- long before the wave clock
     ever reaches a cascade, so the whole block was a lottery on the map roll. Seeding
     Math.random does not make it repeatable either: unitKnownToTeam memoises on
     performance.now(), so the AI sees a different board depending on how fast the headless
     run happens to be, and two runs of the identical seed 20260817 failed on two
     DIFFERENT assertions. The precondition is therefore constructed, exactly the way
     scenarios C and D already construct theirs -- run the wave clock out on demand
     (rt.phaseMs = waveMs()-100) and lift wreckTarget so the match cannot score itself to
     an end underneath the collapse. Termination is a real property and keeps its own
     assertion; it just gets a block where it is the thing being measured (A2). */
  const r = await page.evaluate(() => {
    /* deterministic RNG so a rerun is comparable. NOT sufficient on its own -- see above. */
    let seed = 20260817;
    Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

    setPro(true);
    TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;   /* standing rule: silence any scripted run */
    TUNE.wreckTarget = 999;   /* the match must OUTLIVE the collapses being measured */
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
      kills: [], killsWithAnEscape: 0, killsWarned3s: 0,
      endsCommitted: 0,           /* collapse ended AND committed its shrink */
      endsByRoundReset: 0,        /* collapse ended because a Wreck round closed under it */
      endsUnexplained: 0,         /* neither -- a collapse that silently vanished */
      roundResets: 0,              /* Wreck round resets (shrink back to 0) */
      cascadeRuns: 0,              /* rt.cascading false->true transitions */
      cascadeEnds: 0,              /* true->false */
      forcedCollapses: 0,          /* wave clocks we ran out on purpose that produced one */
      ringKills: 0,                /* captureUnit calls with shooterIndex -1 */
      ringKillEvents: 0,           /* those that reached the event feed */
      regroupTicks: 0,             /* ticks spent in the regroup phase (must be 0 for TDM) */
      pausedTicks: 0,              /* ticks where rt.running went false mid-match */
      standingOnFallen: 0,         /* worst case: living units on a fallen hex after a tick */
      warnRingDarkDuringCascade: 0,/* ticks mid-collapse with NO hex blinking (the lost-warning bug) */
      warnLitTicks: 0,
      maxWave: 0, ticks: 0, endedEarly: false,
      shrinkFloorReached: false
    };

    /* the one trooper we deliberately hold on the doomed ring, so lethality does not
       depend on whether the AI happens to loiter. Its kill is flagged and excluded from
       the fairness figures, which are only meaningful for a trooper that chose its hex. */
    let parkedIdx = -1;

    /* count ring kills at the source: shooterIndex -1 is "the board did it" */
    const realCapture = window.captureUnit;
    window.captureUnit = function (vi, si, msg, quiet) {
      const v = units[vi], before = v && v.alive;
      /* FAIRNESS READ, taken at the instant of death: did this trooper have a way off the ring, and
         how long had it been standing on a hex it could SEE was about to go? A ring kill only proves
         lethality works; it does not prove the kill was earned. If a victim had an open inward
         neighbour and seconds of orange warning, the AI chose to stand there (an AI bug under the
         "AI is the reference implementation" rule). If it had neither, the warning window is too
         short and that is Ian's ringWarnS dial to set, not ours. */
      let esc = 0;
      if (before) for (const k of adj[v.hex]) if (hexRing(k) < hexRing(v.hex) && canStand(k, vi)) esc++;
      const warned = before ? Math.round((v._warnMs || 0)) : 0, mcd = before ? Math.round(v.moveCooldown || 0) : 0;
      const evBefore = (typeof eventLog !== 'undefined' && eventLog) ? eventLog.length : 0;
      realCapture(vi, si, msg, quiet);
      if (before && units[vi] && !units[vi].alive && !units[si]) {
        const parked = vi === parkedIdx;
        out.ringKills++;
        out.kills.push({ escapeHexes: esc, warnedMs: warned, moveCooldownMs: mcd, parked });
        if (!parked && esc > 0) out.killsWithAnEscape++;
        if (!parked && warned >= 3000) out.killsWarned3s++;
        if ((typeof eventLog !== 'undefined' && eventLog) && eventLog.length > evBefore) out.ringKillEvents++;
      }
    };

    const DT = 50;
    let lastShrink = rt.shrink || 0, lastCasc = !!rt.cascading;
    const tick = () => {
      const shrinkAtTickStart = rt.shrink || 0, wreckAtTickStart = rt.wreckRound || 1;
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
      if (!!rt.cascading !== lastCasc) {
        lastCasc = !!rt.cascading;
        if (lastCasc) out.cascadeRuns++;
        else {
          /* CLASSIFY every collapse end. A collapse that finished commits exactly one shrink. One
             interrupted by a Wreck round closing under it commits none -- wreckNextRound resets
             shrink to 0 and clears the flag, which is correct. Anything in neither bucket is a
             collapse that silently vanished, i.e. doomedRingR() never advanced and the same ring
             would cascade forever -- the exact failure the shrink-commit guard exists to catch. */
          out.cascadeEnds++;
          if ((rt.shrink || 0) > shrinkAtTickStart) out.endsCommitted++;
          else if ((rt.wreckRound || 1) !== wreckAtTickStart) out.endsByRoundReset++;
          else out.endsUnexplained++;
        }
      }
      if ((rt.wave || 0) > out.maxWave) out.maxWave = rt.wave || 0;
      if (doomedRingR() <= 3) out.shrinkFloorReached = true;

      if (cascadeActive()) {
        let lit = 0;
        for (let k = 0; k < cells.length; k++) if (warnRing(k)) lit++;
        if (lit > 0) out.warnLitTicks++; else out.warnRingDarkDuringCascade++;
      }
      for (const u of units) { if (u.alive && fallenRing(u.hex)) out.standingOnFallen++;
        if (u.alive && warnRing(u.hex)) u._warnMs = (u._warnMs || 0) + DT; else u._warnMs = 0; }
    };

    const COLLAPSES = 4;
    for (let n = 0; n < COLLAPSES && !S.over; n++) {
      rt.phaseMs = waveMs() - 100;                       /* run the wave clock out on demand */
      for (let t = 0; t < 400 && !rt.cascading && !S.over; t++) tick();
      if (!rt.cascading) break;
      out.forcedCollapses++;
      for (let t = 0; t < 4000 && rt.cascading && !S.over; t++) {
        /* hold one trooper on a hex that has not fallen yet, so the collapse must eat it:
           this is what makes lethality reachable without waiting on AI loitering */
        if (n === 0) {
          if (parkedIdx < 0 || !units[parkedIdx] || !units[parkedIdx].alive) parkedIdx = units.findIndex(u => u.alive);
          if (parkedIdx >= 0) {
            const doomed = doomList().filter(k => !fallenRing(k) && !cells[k].wall && canStand(k, parkedIdx));
            if (doomed.length) { units[parkedIdx].hex = doomed[0]; occTouch(); }
          }
        }
        tick();
      }
    }
    out.endedEarly = !!S.over;
    out.finalShrink = rt.shrink || 0;
    out.finalCascading = !!rt.cascading;
    out.snapHasCascade = (() => { const s = mpSnap(); return s && s.rt && 'cascading' in s.rt && 'cascMs' in s.rt; })();
    /* state hygiene across matches: whatever the collapse was doing, a new match must not inherit it */
    rt.cascading = true; rt.cascMs = 1234; rt.cascDone = 5;
    newGame();
    out.cascadingClearedByNewGame = !rt.cascading && !(rt.cascMs > 0) && !(rt.cascDone > 0);
    /* the wire must never carry a non-finite number (b259: Infinity throws inside BinaryPack) */
    out.snapFinite = (() => { const s = mpSnap(); return Number.isFinite(s.rt.cascMs) && Number.isFinite(s.rt.cascDone) && typeof s.rt.cascading === 'boolean'; })();
    return out;
  });

  console.log(JSON.stringify(r, null, 2));

  assertNoPageErrors(errors);
  assert(r.endedEarly === false, 'the match ended under the forced collapses -- wreckTarget is not holding it open');
  assert(r.forcedCollapses === 4, `only ${r.forcedCollapses} of 4 forced wave expiries produced a collapse`);
  assert(r.cascadeRuns >= 4, `the ring started collapsing ${r.cascadeRuns} times for 4 forced wave expiries`);
  assert(r.shrinkIncs > 0, 'rt.shrink never advanced -- the same ring would cascade forever');
  assert(r.endsUnexplained === 0,
    `${r.endsUnexplained} collapse(s) ended without committing a shrink and without a round reset -- doomedRingR() never advances and the same ring cascades forever`);
  assert(r.endsCommitted + r.endsByRoundReset === r.cascadeEnds,
    `every collapse end must be classified: ${r.endsCommitted}+${r.endsByRoundReset} != ${r.cascadeEnds}`);
  assert(r.endsCommitted === r.shrinkIncs,
    `a shrink committed outside a finishing collapse: ${r.shrinkIncs} shrinks vs ${r.endsCommitted} finished collapses`);
  assert(r.regroupTicks === 0, `TDM entered the regroup phase for ${r.regroupTicks} ticks -- there must be no break`);
  assert(r.pausedTicks === 0, `combat stopped running for ${r.pausedTicks} ticks mid-match`);
  assert(r.ringKills > 0, 'no trooper was ever killed by the ring -- lethality is not reachable');
  assert(r.ringKillEvents === r.ringKills, `ring kills must all reach the event feed: ${r.ringKillEvents}/${r.ringKills}`);
  /* Reported, deliberately NOT asserted: these are Ian's feel numbers, not correctness. Printed so a
     future change that makes the ring unfair (nobody ever had an out) is visible instead of silent.
     The parked trooper is excluded -- it did not choose its hex, we put it there. */
  const natural = r.kills.filter(k => !k.parked).length;
  console.log(`  fairness (${natural} unparked of ${r.ringKills} ring kills): ${r.killsWithAnEscape} had an open inward hex, `
    + `${r.killsWarned3s} had 3s+ of orange warning underfoot`
    + (natural ? '' : ' (none unparked this run -- both figures count unparked kills only, so zero here means no sample, not an unfair ring)'));
  console.log('  per-kill: ' + JSON.stringify(r.kills));
  assert(r.standingOnFallen === 0, `${r.standingOnFallen} unit-ticks spent alive on a fallen hex`);
  assert(r.warnLitTicks > 0, 'the orange warning ring was never lit during a collapse');
  assert(r.warnRingDarkDuringCascade === 0,
    `the warning ring went dark for ${r.warnRingDarkDuringCascade} ticks mid-collapse -- that is the only warning there is`);
  /* A collapse CAN legitimately still be in flight when the match ends -- updateSim returns early
     once S.over, so the board simply freezes half-eaten on the result screen. What must not happen
     is that leftover state surviving into the NEXT match, so that is what is asserted. */
  assert(r.cascadingClearedByNewGame === true,
    'rt.cascading survived newGame() -- a fresh match would start eating its outer ring');
  assert(r.snapHasCascade, 'mpSnap does not carry the collapse clock -- guests would see a different board');
  assert(r.snapFinite, 'mpSnap collapse fields are not finite/boolean (BinaryPack would throw)');

  /* ---- SCENARIO A2: the match still terminates on its own ----
     Split out of A because the two want opposite fixtures: A needs a match that CANNOT end
     while four collapses are driven through it, this needs one that does end. wreckTarget is
     the dial that separates them -- lowering the TARGET (never the lethality) is what makes
     the real termination path reachable inside a test run; measure points-per-round before
     blaming the target. */
  const term = await page.evaluate(() => {
    let seed = 20260817;
    Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    setPro(true);
    TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;
    TUNE.wreckTarget = 3;
    settings.objective = 'tdm'; settings.mode = 'teleport'; settings.board = 7;
    settings.players = 2; settings.seats = [false, false, true, true, true, true];
    mp.active = false;
    newGame(); cullLobbyDummies(); setScreen('battle');
    S.ai[0] = true; S.ai[1] = true;
    startWave(); rt.running = true; rt.countdownMs = 0;
    const o = { ticks: 0, maxWave: 0, regroupTicks: 0, pausedTicks: 0 };
    for (let t = 0; t < 40000 && !S.over; t++) {
      GT += 50; updateSim(50); o.ticks++;
      if (rt.phase === 'regroup') o.regroupTicks++;
      if (rt.phase === 'combat' && !rt.running && !(rt.countdownMs > 0)) o.pausedTicks++;
      if ((rt.wave || 0) > o.maxWave) o.maxWave = rt.wave || 0;
    }
    o.over = !!S.over; o.winner = S.over ? S.winner : null;
    return o;
  });
  console.log('A2 ' + JSON.stringify(term));
  assert(term.over, `match never terminated in ${term.ticks} ticks (wave ${term.maxWave})`);
  assert(term.regroupTicks === 0, `TDM entered the regroup phase for ${term.regroupTicks} ticks`);
  assert(term.pausedTicks === 0, `combat stopped running for ${term.pausedTicks} ticks mid-match`);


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


  /* ---- SCENARIO D: a network event must never execute a squad ----
     Regression for a bug introduced in build 272 and fixed in 273. enterRegroup() called
     finishCascade() to avoid stranding a half-fallen ring, but finishCascade's remainder loop runs
     hexFalls() over the rest of the ring -- and hexFalls now KILLS. mpMigrateReform() -> enterRegroup()
     is reachable mid-collapse, so a host dropping during the collapse window instantly killed every
     trooper still standing on the ring. Migration is supposed to RESET the fields a regroup resets;
     killing squads is destruction, not a reset. */
  const dScen = await page.evaluate(() => {
    let seed = 4242; Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    setPro(true);
    settings.objective = 'tdm'; settings.mode = 'march'; settings.board = 7; settings.players = 2;
    settings.seats = [false, false, true, true, true, true]; mp.active = false;
    newGame(); cullLobbyDummies(); setScreen('battle'); S.ai[0] = true; S.ai[1] = true;
    startWave(); rt.countdownMs = 0; rt.running = true;
    for (let t = 0; t < 30; t++) { GT += 50; updateSim(50); }
    rt.phaseMs = waveMs() - 100;
    for (let t = 0; t < 40 && !rt.cascading; t++) { GT += 50; updateSim(50); }
    /* park a living trooper squarely on a not-yet-fallen hex of the collapsing ring */
    const doomed = doomList().filter(k => !fallenRing(k) && !cells[k].wall);
    const vi = units.findIndex(u => u.alive);
    if (vi < 0 || !doomed.length) return { setupFailed: true, cascading: !!rt.cascading, doomed: doomed.length };
    units[vi].hex = doomed[Math.floor(doomed.length / 2)]; occTouch();
    const out = {
      cascadingBefore: !!rt.cascading, onRing: hexRing(units[vi].hex) === doomedRingR(),
      aliveBefore: units.filter(u => u.alive).length,
      shrinkBefore: rt.shrink || 0, victimAliveBefore: units[vi].alive
    };
    enterRegroup();                    /* exactly what mpMigrateReform does on a host drop */
    out.aliveAfter = units.filter(u => u.alive).length;
    out.victimAliveAfter = units[vi].alive;
    out.shrinkAfter = rt.shrink || 0;
    out.cascadingAfter = !!rt.cascading;
    out.phaseAfter = rt.phase;
    /* with the collapse abandoned rather than committed, the ring must read WHOLE again */
    out.ringWholeAgain = doomList().every(k => !fallenRing(k));
    out.victimOnFallenHex = fallenRing(units[vi].hex);
    return out;
  });
  console.log('D ' + JSON.stringify(dScen));
  assert(!dScen.setupFailed, 'scenario D could not park a trooper on a collapsing ring');
  assert(dScen.cascadingBefore && dScen.onRing, 'scenario D victim was not on a live collapsing ring');
  assert(dScen.victimAliveAfter === true,
    'a host-migration regroup KILLED a trooper standing on the collapsing ring -- a network event must never execute a squad');
  assert(dScen.aliveAfter === dScen.aliveBefore,
    `host-migration regroup killed ${dScen.aliveBefore - dScen.aliveAfter} trooper(s)`);
  assert(dScen.cascadingAfter === false, 'the collapse flag survived enterRegroup');
  assert(dScen.shrinkAfter === dScen.shrinkBefore,
    'an abandoned collapse committed its shrink -- the ring would vanish without ever finishing');
  assert(dScen.ringWholeAgain, 'the ring did not read whole again after the collapse was abandoned');
  assert(dScen.victimOnFallenHex === false, 'the victim was left standing on a hex the board still calls fallen');
  console.log('  migration mid-collapse: nobody died, ring reads whole, shrink uncommitted');

  console.log('\nPASS  live lethal ring collapse: '
    + `${r.cascadeRuns} forced collapses, shrink ${r.shrinkSteps.join('->')}, ${r.ringKills} ring kills, `
    + `0 regroup ticks, 0 paused ticks · match terminates on its own at wave ${term.maxWave} winner ${term.winner}`);
  assertNoPageErrors(errors);
}))().catch(err => { console.error('FAIL ' + err.message); process.exit(1); });
