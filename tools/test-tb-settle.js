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

  /* and the jitter actually widens: same shooter, same precision, wide vs settled */
  const spread = (idle) => { s.tbIdleTurns = idle; let m = 0; for (let k = 0; k < 4000; k++) m = Math.max(m, Math.abs(aimJitter(0.5, s, tbSettleMul(s)))); return m; };
  out.widestJustMoved = spread(0); out.widestSettled = spread(cap);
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

  assert.ok(Number.isFinite(r.widestJustMoved) && r.widestJustMoved > 0, 'the jitter must be a real finite angle');
  assert.ok(r.widestJustMoved > r.widestSettled * 1.5, `the cone must MEASURABLY widen, not just multiply on paper — just-moved ${r.widestJustMoved} vs settled ${r.widestSettled}`);

  assertNoPageErrors(errors);
  console.log('PASS tb settle — a move costs the stance, the next turn is the worst one, and every turn planted walks it back to the tight cone');
}))();
