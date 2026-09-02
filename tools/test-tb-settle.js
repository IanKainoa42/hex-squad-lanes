#!/usr/bin/env node
/* Ian, 2026-09-01: "After moving, you should get more and more accurate after so many
   turns of not moving. So, if you move your player and then the next turn, if you make
   that person shoot, it should be wildly inaccurate, and then it should, for every turn
   that passes, get more and more accurate."

   Real-time already charged for movement (aimStress/aimSpreadMul off u.steadyMs), but
   turn-based passed lineFireSpec a flat spreadMul of 1, so repositioning cost a trooper
   nothing at all. tbSettleMul is the turn-based twin, counting turns instead of seconds
   through u.tbIdleTurns.

   Three things here fail SILENTLY in the shipping game and are the reason this file
   exists rather than a one-off check:
     - the ladder is driven off a -1 sentinel written by tbExecuteMove, so an innocent
       Math.max(0,...) anywhere on the read path deletes the "next turn is the worst
       turn" step and nothing throws;
     - aimJitter takes spreadMul with `??`, which catches null/undefined but NOT NaN or
       0 -- either sails into sigma and every round in the mode flies at NaN;
     - turning the dial to 0 must be a flat 1 (the multiplier this replaced), NOT a
       fall-through to aimSpreadMul, which reads u.steadyMs -- a field turn-based never
       ticks, because aimStanceTick runs out of updateSim and updateSim does not run in
       turn-based. That fall-through would pin every turn-based shot to the LOOSE cone,
       i.e. turning the feature off would make the game worse than before it existed. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

const scenario = () => {
  TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;   /* standing rule: silence before any scripted run */
  settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
  settings.mode = 'turns'; settings.walls = 'none';
  settings.seats = [false, true, true, true, true, true];
  mp.active = false; mp.isHost = false; mp.myTeam = 0;
  newGame(); cullLobbyDummies(); tbStart(); setScreen('battle');

  const si = units.findIndex(u => u.alive && u.team === 0), s = units[si];
  const cap = Math.round(TUNE.tbSettleTurns), tight = TUNE.aimTightMul, loose = TUNE.aimLooseMul;
  const out = { cap, tight, loose };

  out.atDeploy = { idle: s.tbIdleTurns, mul: tbSettleMul(s) };   // nobody has moved yet: the opening shot is a settled one

  const ladder = []; for (let k = -1; k <= cap + 2; k++) { s.tbIdleTurns = k; ladder.push(+tbSettleMul(s).toFixed(4)); }
  out.ladder = ladder;

  /* the dial off, and both NaN doors */
  const keep = TUNE.tbSettleTurns;
  TUNE.tbSettleTurns = 0; s.tbIdleTurns = 0; out.dialOff = tbSettleMul(s);
  TUNE.tbSettleTurns = NaN; out.nanDial = tbSettleMul(s);
  TUNE.tbSettleTurns = keep; s.tbIdleTurns = NaN; out.nanIdle = tbSettleMul(s);
  s.tbIdleTurns = undefined; out.undefIdle = tbSettleMul(s);

  /* THE REAL PATH, not a hand-written counter: drive tbExecuteMove and then let
     tbBeginTurn tick, which is the only thing that ever advances this. */
  const seat = s.team;
  tbBeginTurn(seat); s.tbIdleTurns = 99;
  const dest = adj[s.hex].find(h => h >= 0 && !cells[h].wall && !units.some(v => v.alive && v.hex === h));
  out.moved = tbExecuteMove(si, [s.hex, dest]);
  out.idleAfterMove = s.tbIdleTurns;
  const seq = []; for (let r = 0; r < cap + 1; r++) { tb.busy = false; tbBeginTurn(seat); seq.push({ idle: s.tbIdleTurns, mul: +tbSettleMul(s).toFixed(4) }); }
  out.afterMove = seq;

  /* THE ASSERTION THAT PROVES THE FEATURE, and the one a hand-written aimJitter call cannot
     make. aimJitter's sigma is aimSpreadDeg*(1-acc)*spreadMul, so on a precision of 1 the sigma
     is ZERO -- and multiplying zero by 2.2 is still zero. tbTargets hands every candidate
     info:{chance:1,precision:1}; today that info only ever reaches tbOutcome, which runs
     deterministic=true and never calls aimJitter, while tbExecuteShoot recomputes a real
     coverageInfo (precision:chance, .05..<1). If that ever changes -- if the executor starts
     passing the candidacy info straight through -- the dial, the ladder, the sentinel and the
     wire field all go silently inert IN GAME, and a probe that supplies its own precision still
     passes green. So fire real shots down the real path and read the jitter the ray was
     actually built with. */
  const rec = [], precs = []; const _origSpec = lineFireSpec;
  window.lineFireSpec = function () { const inf = arguments[2]; const r = _origSpec.apply(this, arguments); if (r && Number.isFinite(r.jitter)) { rec.push(Math.abs(r.jitter)); precs.push(inf ? (inf.precision ?? inf.chance) : null); } return r; };
  const ei = units.findIndex(u => u.alive && allyOf(u.team) !== allyOf(s.team)), e = units[ei];
  const shootOnce = (idle) => {
    tb.busy = false; s.tbAp = 1; s.tbActivated = false; s.aimA = null; s.focusSource = null;
    e.alive = true; occTouch();
    const gv = tbIntel && tbIntel.vis.get(allyOf(s.team)); if (gv) gv.add(e.hex);
    s.tbIdleTurns = idle; return tbExecuteShoot(si, ei);
  };
  /* THE MAP IS REROLLED EVERY RUN (newGame has no seeded RNG), so "a clear hex 3 away" is not
     the same scenario twice. tbExecuteShoot falls back to {chance:1,precision:1} whenever
     coverageInfo comes back null -- blocked line, walled hex, out of cone -- and precision 1 is
     sigma 0, i.e. a straight shot with no cone for the settle to widen. That is real shipping
     behaviour, not a bug (there is no firing solution to degrade), but it makes an unfiltered
     hex pick a lottery that reports the mechanic dead on some maps and alive on others.

     Do NOT approximate the executor's view to filter it. Reproducing the call as
     coverageInfo(s, h, dirToward(s.hex, h)) reported a healthy 0.836 on a map where every
     fired shot still came out at precision 1: coverageInfo measures from losHex(s), not s.hex,
     and those two disagree while a trooper is mid-move -- which this one is, having just been
     driven through tbExecuteMove above. So ask the executor itself. Fire one probe shot per
     candidate and read the precision lineFireSpec was actually handed. */
  const foe = (() => {
    const back = e.hex;
    for (const d of [3, 2, 4, 1]) for (let h = 0; h < cells.length; h++) {
      if (cells[h].wall || fallenRing(h) || hexDistance(losHex(s), h) !== d) continue;
      if (units.some(v => v.alive && v !== e && v.hex === h)) continue;
      e.hex = h; occTouch();
      const at = precs.length;
      if (!shootOnce(0)) continue;
      const p = precs.slice(at).find(x => x != null);
      if (p != null && p < 1) { out.shotPrecision = p; return h; }
    }
    e.hex = back; occTouch(); return -1;
  })();
  const volley = (idle, n) => {
    const at = rec.length; let fired = 0;
    for (let k = 0; k < n; k++) { e.hex = foe; if (shootOnce(idle)) fired++; }
    const j = rec.slice(at), q = precs.slice(at).filter(x => x != null);
    return { fired, shots: j.length, meanDeg: j.length ? j.reduce((a, b) => a + b, 0) / j.length * 180 / Math.PI : 0,
      worstPrecision: q.length ? Math.max(...q) : null };
  };
  out.foe = foe;
  out.firedJustMoved = volley(0, 200); out.firedSettled = volley(cap, 200);
  window.lineFireSpec = _origSpec;
  return out;
};

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors }) => {
  const r = await page.evaluate(`(${scenario.toString()})()`);
  console.log(JSON.stringify(r, null, 2));

  assert.ok(r.cap >= 1, 'the shipped dial must actually be on, or every assertion below is vacuous');
  assert.ok(r.loose > r.tight, 'the loose cone must be wider than the tight one for any of this to mean anything');

  assert.equal(r.atDeploy.idle, 99, 'deployment is a planted stance — nobody has moved yet');
  assert.equal(+r.atDeploy.mul.toFixed(4), +r.tight.toFixed(4), 'so the opening shot of a match fires at the tight cone');

  /* ladder[0] is the -1 sentinel, ladder[1] is idle 0 — both fully loose, then one step per turn */
  assert.equal(r.ladder[0], +r.loose.toFixed(4), 'the just-moved sentinel reads fully loose');
  assert.equal(r.ladder[1], +r.loose.toFixed(4), 'and so does idle 0');
  for (let k = 1; k < r.cap + 1; k++) assert.ok(r.ladder[k + 1] < r.ladder[k], `turn ${k} must be strictly tighter than turn ${k - 1} — "for every turn that passes, get more and more accurate"`);
  assert.equal(r.ladder[r.cap + 1], +r.tight.toFixed(4), 'the ladder reaches exactly the tight cone at the dial');
  assert.equal(r.ladder[r.cap + 2], +r.tight.toFixed(4), 'and clamps there rather than running past it');

  assert.equal(r.dialOff, 1, 'dial at 0 must be a FLAT 1 — the multiplier this replaced — never a fall-through to the real-time path');
  assert.equal(r.nanDial, 1, 'a NaN dial must degrade to the flat 1, not poison sigma');
  assert.ok(Number.isFinite(r.nanIdle) && r.nanIdle === r.loose, 'a NaN counter must read as unsettled, not as NaN');
  assert.ok(Number.isFinite(r.undefIdle) && r.undefIdle === r.loose, 'an absent counter must read as unsettled, not as NaN');

  assert.equal(r.moved, true, 'the move must actually execute or the cadence below proves nothing');
  assert.equal(r.idleAfterMove, -1, 'moving writes the sentinel, not 0 — 0 would already have bought a step of settling');
  assert.equal(r.afterMove[0].idle, 0, 'the turn straight after a move is the fully unsettled one');
  assert.equal(r.afterMove[0].mul, +r.loose.toFixed(4), '"the next turn ... it should be wildly inaccurate"');
  for (let k = 1; k < r.afterMove.length; k++) assert.ok(r.afterMove[k].mul < r.afterMove[k - 1].mul, `turn ${k} after the move must be tighter than turn ${k - 1}`);
  assert.equal(r.afterMove[r.afterMove.length - 1].mul, +r.tight.toFixed(4), 'and it arrives at the tight cone after exactly the dialled number of turns');

  assert.ok(r.foe >= 0, 'the end-to-end volley needs a hex where coverageInfo yields a real firing solution — on a map with none, the shots below would prove nothing');
  assert.ok(r.shotPrecision > 0 && r.shotPrecision < 1, `the shot must see a real precision, not the {precision:1} fallback — saw ${r.shotPrecision}`);
  assert.ok(r.firedJustMoved.worstPrecision < 1, `every measured shot must carry a real cone — worst precision ${r.firedJustMoved.worstPrecision}`);
  assert.ok(r.firedSettled.worstPrecision < 1, `and so must every settled one — worst precision ${r.firedSettled.worstPrecision}`);
  assert.equal(r.firedJustMoved.fired, 200, 'every just-moved shot must actually execute');
  assert.equal(r.firedSettled.fired, 200, 'and so must every settled one');
  assert.ok(r.firedJustMoved.shots > 0 && r.firedSettled.shots > 0, 'the real fire path must reach lineFireSpec');
  assert.ok(r.firedJustMoved.meanDeg > 0, 'A PRECISION OF 1 GIVES SIGMA 0: a mean deflection of exactly zero means the executor is handing lineFireSpec candidacy info, and the whole mechanic is inert in game');
  assert.ok(r.firedJustMoved.meanDeg > r.firedSettled.meanDeg * 1.5, `real shots must MEASURABLY widen after a move — just-moved ${r.firedJustMoved.meanDeg.toFixed(3)}° vs settled ${r.firedSettled.meanDeg.toFixed(3)}°`);

  assertNoPageErrors(errors);
  console.log('PASS tb settle — a move costs the stance, the next turn is the worst one, and every turn planted walks it back to the tight cone');
}))();
