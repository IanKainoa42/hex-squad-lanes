#!/usr/bin/env node
/* Ian, 2026-09-02: "real time should have equivalent" -- the real-time half of the
   "do they see me" ring that shipped for turn-based the same day.

   The two modes answer the same question from DIFFERENT state, and that is the thing
   this file guards. Turn-based has to ask geometrically (tbSeersOf re-runs each foe's
   own sightRadius) because TB sight is instantaneous and keeps no per-tick contact.
   Real-time already knows: u.seen is what tryNotice maintains and what the AI itself
   fires on. A "cleanup" that unified them onto one geometric probe would light the
   ring the moment a cone crossed you, while the sim still owed SPOT_BASE_MS of
   acquisition -- promising a shot that cannot come yet. Hence case A drives the REAL
   tryNotice rather than assigning to seen by hand: assert the sim's own answer.

   Pinned here:
     1. The ring answers the ENEMY's question. My facing is byte-identical in A and B;
        only his changes. A ring wired to my own vis set passes everything else.
     2. Fog first -- no ring may betray an enemy I cannot see.
     3. Horde always rings. tryNotice returns early on u.horde and hordeTick homes with
        zHunterField, a sight-free flow field, so an empty seen set on a zomboid is a
        different sensor, not ignorance. Bare would read "he hasn't noticed you" over
        the one enemy that never has to.
     4. Same amber, same .98 HEXR as turn-based. One ring, one meaning, two sources. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

const scenario = () => {
  TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;   /* standing rule: silence before any scripted run */
  settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
  settings.mode = 'teleport'; settings.walls = 'none';
  settings.seats = [false, true, true, true, true, true];
  mp.active = false; mp.isHost = false; mp.myTeam = 0;
  newGame(); cullLobbyDummies(); setScreen('battle');
  rt.phase = 'combat'; rt.running = false; rt.visionGraceMs = 0;

  const si = units.findIndex(u => u.alive && u.team === 0), ti = units.findIndex(u => u.alive && u.team === 1);
  const s = units[si], e = units[ti];
  for (let i = 0; i < units.length; i++) if (i !== si && i !== ti) units[i].alive = false;
  for (const c of cells) { c.wall = false; c.hard = false; c.wsh = null; c.wbrk = 0; c.wcore = 0; c.dmg = 0; }

  /* Four hexes apart: past sightRadius's close-range r360, so FACING is the only
     variable -- and past hordeTick's adjacency bite, so case D stays about the ring. */
  const mid = centers.reduce((b, c, i) => { const d = Math.hypot(c.x - cx, c.y - cy); return d < b.d ? { d, i } : b; }, { d: 1e9, i: 0 }).i;
  let far = mid; for (let k = 0; k < 4; k++) { const n = hexShift(far, 0); if (n < 0) break; far = n; }
  if (far === mid) throw new Error('need two hexes four apart on a clear board');
  s.hex = mid; s.alive = true; e.hex = far; e.alive = true; s.spawnT = 0; e.spawnT = 0; occTouch();

  const cs = centers[mid], ce = centers[far];
  const toE = Math.atan2(ce.y - cs.y, ce.x - cs.x), toS = toE + Math.PI;
  const face = (u, a) => { u.aimA = a; u.faceAngle = a; u.focusSource = 'user'; u.facing = aimDirFromVector(Math.cos(a), Math.sin(a)); };
  const settle = () => { _wallGen++; _bgDirty = true; };   /* HARD key of _visMemo: forces the fog to recompute past the LANE_SOFT_MS window */

  const spy = (fn) => {
    const arcs = []; let err = null, pend = null;
    const realArc = ctx.arc.bind(ctx), realStroke = ctx.stroke.bind(ctx);
    ctx.arc = function (x, y, r, ...a) { pend = { x, y, r }; return realArc(x, y, r, ...a); };
    ctx.stroke = function (...a) { if (pend) { arcs.push({ ...pend, col: String(ctx.strokeStyle).replace(/\s/g, '') }); pend = null; } return realStroke(...a); };
    try { fn(); } catch (er) { err = String(er && er.message || er); }
    ctx.arc = realArc; ctx.stroke = realStroke;
    return { arcs, err };
  };
  const sig = (res) => { const p = unitRenderPos(e); return JSON.stringify(res.arcs
    .filter(a => Math.hypot(a.x - p.x, a.y - p.y) < 2 && Math.abs(a.r - HEXR * .98) < 1).map(a => a.col).sort()); };

  const shot = (label) => { settle(); S.sel = si;
    const r = spy(() => drawWorld());
    return { label, err: r.err, ring: sig(r), seen: !!(e.seen && e.seen.has(si)), vis: _lastVis.has(e.hex), horde: !!e.horde }; };

  /* Run the REAL acquisition, never a hand-set Set: 60ms ticks until tryNotice adds me,
     so what is asserted is the sim's own cone gate. Measured on this exact geometry --
     facing me it lands in 120ms; facing away it never accumulates at all, spotAcc still
     0 after 8s. The gate blocks accrual outright rather than slowing it. */
  const acquire = (foeAngle, capMs) => { face(s, toE); face(e, foeAngle); e.seen = new Set(); e.spotAcc = {};
    for (let t = 0; t < capMs; t += 60) { tryNotice(ti, 60); if (e.seen.has(si)) return t + 60; }
    return null; };

  /* A. He is looking down the line at me. */
  const awareMs = acquire(toS, 2000);
  const aware = shot('aware');
  /* B. Only HIS facing changes -- mine is byte-identical to A -- and he never acquires me.
     NOTE this is an ACQUISITION test, not a forgetting one: at range, turning away does not
     drop a contact he already has. blindSet is a near-body diamond (measured: 8 hexes, none
     past distance 2), so only walls, spawn protection or closing to knife range force the
     delete branch. Do not "fix" this by expecting a foe to forget you when he looks away. */
  const unawareMs = acquire(toE, 2000);
  const unaware = shot('unaware');
  /* C. He has me (A's state, re-established), then I turn away: out of my fog, ring gone. */
  acquire(toS, 2000); face(s, toS);
  const fogged = shot('fogged');
  /* D. A zomboid with an empty seen set is hunting, not blind. */
  face(s, toE); face(e, toE); e.horde = true; e.seen = new Set(); e.spotAcc = {};
  const horde = shot('horde'); e.horde = false;

  return { aware, unaware, fogged, horde, awareMs, unawareMs };
};

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors }) => {
  const r = await page.evaluate(`(${scenario.toString()})()`);
  assertNoPageErrors(errors);
  for (const k of ['aware', 'unaware', 'fogged', 'horde']) assert.equal(r[k].err, null, `${k}: drawWorld threw -- ${r[k].err}`);

  const AMBER = '"rgba(255,184,92,0.72)"';   /* byte-identical to the turn-based ring: one meaning, one colour */

  /* The fog precondition. Without it every "he has a ring" assertion is vacuous -- an
     enemy that was never drawn also carries no ring. */
  assert.ok(r.aware.vis && r.unaware.vis && r.horde.vis, `A,B,D need him inside my fog -- aware:${r.aware.vis} unaware:${r.unaware.vis} horde:${r.horde.vis}`);

  assert.ok(r.awareMs != null && r.awareMs <= 1000, `facing down the line at me he must acquire fast, got ${r.awareMs}ms`);
  assert.equal(r.unawareMs, null, `looking the wrong way he must never acquire me, got ${r.unawareMs}ms`);
  assert.equal(r.aware.seen, true, 'facing straight down the line at me, tryNotice must put me in his seen set');
  assert.equal(r.aware.ring, `[${AMBER}]`, `he sees me: one amber ring, got ${r.aware.ring}`);

  /* THE INVERSION GUARD. My facing is identical in A and B. A ring driven off MY vis
     set returns the same string twice and sails through everything else here. */
  assert.equal(r.unaware.seen, false, 'looking the wrong way, he must not have acquired me');
  assert.equal(r.unaware.ring, '[]', `he is unaware: bare body, got ${r.unaware.ring}`);
  assert.notEqual(r.aware.ring, r.unaware.ring, 'the ring must change when HIS state changes and mine does not');

  /* B and C both end '[]' and would collapse into one case without this: B is an enemy
     I CAN see who cannot see me, C is one I cannot see at all. */
  assert.equal(r.fogged.vis, false, 'turned away from him, he must fall out of my fog');
  assert.equal(r.fogged.ring, '[]', `fogged enemy: no ring may betray his position, got ${r.fogged.ring}`);

  assert.equal(r.horde.seen, false, 'the horde case is only meaningful with an EMPTY seen set');
  assert.equal(r.horde.ring, `[${AMBER}]`, `a zomboid hunts by flow field, so it always rings, got ${r.horde.ring}`);

  console.log('rt sight ring OK', JSON.stringify(r));
}))().catch((e) => { console.error(e); process.exit(1); });
