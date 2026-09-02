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
        the one enemy that never has to. Asserted TWICE on purpose: case D hand-sets the
        flag inside the tdm board (cheap, isolates the branch), and a second pass runs a
        real settings.objective='zomboids' match with real zVariant bodies. D alone would
        prove only that the branch renders -- not that it is reachable in the one mode it
        was written for, where the fog, the spawner and the seat layout all differ.
     4. Same amber, same .98 HEXR as turn-based. One ring, one meaning, two sources.
     5. A GUEST gets the same answer. Only the host runs tryNotice, so u.seen exists on a
        joiner solely because it rides mpSnap as `sn` (and the horde flag as `hd`). That is
        the one claim here that no host-side case can prove: read off the wire format it
        looks obviously fine, and it is exactly the shape of bug that ships silently. */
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
    const realBegin = ctx.beginPath.bind(ctx), realFill = ctx.fill.bind(ctx);
    /* beginPath and fill MUST clear `pend`. A spy that only pairs arc->stroke attributes a
       FILLED arc to whatever strokes next: drawZomboid fills a little eye disc and then
       strokes its lobe triangles, and the pair reported a phantom #12300e circle at the
       ring's exact radius. Two hours went into a paint-order question that did not exist. */
    ctx.beginPath = function (...a) { pend = null; return realBegin(...a); };
    ctx.fill = function (...a) { pend = null; return realFill(...a); };
    ctx.arc = function (x, y, r, ...a) { pend = { x, y, r }; return realArc(x, y, r, ...a); };
    ctx.stroke = function (...a) { if (pend) { arcs.push({ ...pend, col: String(ctx.strokeStyle).replace(/\s/g, '') }); pend = null; } return realStroke(...a); };
    try { fn(); } catch (er) { err = String(er && er.message || er); }
    ctx.arc = realArc; ctx.stroke = realStroke; ctx.beginPath = realBegin; ctx.fill = realFill;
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

/* E. The same ring in a REAL zomboids match. Separate pass because it needs its own
   newGame: zomboids is its own 3-seat format (teams 0+1 allied, team 2 the horde) and
   the bodies come from zVariant, which only ever runs inside startWave -> zSpawnWave.
   Forcing rt.phase='combat' by hand skips the spawner entirely and leaves zLive() 0,
   which would make every assertion below vacuously true. */
const scenarioZ = () => {
  TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;
  settings.objective = 'zomboids'; settings.squad = 'trio'; settings.mode = 'teleport'; settings.walls = 'none';
  settings.seats = [false, true, true, true, true, true];
  mp.active = false; mp.isHost = false; mp.myTeam = 0;
  newGame(); cullLobbyDummies(); setScreen('battle');
  startWave();   /* the only path that spawns a horde; zSpawnWave bursts immediately, no ticks needed */
  rt.phase = 'combat'; rt.running = false; rt.visionGraceMs = 0;

  const si = units.findIndex(u => u.alive && u.horde !== true && u.team === 0);
  const zi = units.findIndex(u => u.alive && u.horde);
  if (si < 0) throw new Error('zomboids match has no living trooper on team 0');
  if (zi < 0) throw new Error('startWave spawned no horde -- zLive ' + zLive());
  /* A third body, kept alive to stand in as an ALLY. zomboids puts allyOf(1) at 0, so a
     trooper flipped to team 1 here is friendly-but-not-mine -- the one arrangement that
     separates the correct hostile test (allyOf(e.team) !== myG) from the wrong one
     (e.team !== units[si].team), which passes every other case in this file. */
  const ai = units.findIndex((u, i) => u.alive && u.horde !== true && u.team === 0 && i !== si);
  if (ai < 0) throw new Error('need a second team-0 body to stand in as the ally');
  const s = units[si], z = units[zi], ally = units[ai];
  for (let i = 0; i < units.length; i++) if (i !== si && i !== zi && i !== ai) units[i].alive = false;
  for (const c of cells) { c.wall = false; c.hard = false; c.wsh = null; c.wbrk = 0; c.wcore = 0; c.dmg = 0; }

  /* TWO hexes, not four like the tdm pass, and the difference is load-bearing. Zomboids
     hands you its own squad preset, which can seat a SHOTGUN -- coneHalf 0.216 rad, too
     narrow to hold a body at distance 3 (measured: visible at 1-2, dark at 3, 4 and 5 on
     the same clear board). Distance 2 sits inside sightRadius's close-range r360, so this
     case's fog precondition holds for any weapon the preset rolls. Case E is a
     REACHABILITY test, not the inversion guard -- that lives in A/B above. */
  const mid = centers.reduce((b, c, i) => { const d = Math.hypot(c.x - cx, c.y - cy); return d < b.d ? { d, i } : b; }, { d: 1e9, i: 0 }).i;
  let far = mid; for (let k = 0; k < 2; k++) { const n = hexShift(far, 0); if (n < 0) break; far = n; }
  if (hexDistance(mid, far) !== 2) throw new Error('need two hexes exactly two apart on a clear board');
  /* The ally goes the OTHER way, same distance: inside r360 like the zomboid, so its
     silence is a decision and not a fog accident. It carries a real contact on me, which
     is what a broken hostile test would light up. */
  let opp = mid; for (let k = 0; k < 2; k++) { const n = hexShift(opp, 3); if (n < 0) break; opp = n; }
  if (hexDistance(mid, opp) !== 2) throw new Error('need an ally hex exactly two away on the far side');
  s.hex = mid; z.hex = far; ally.hex = opp; s.spawnT = 0; z.spawnT = 0; ally.spawnT = 0;
  ally.team = 1; ally.seen = new Set([si]); ally.horde = false; occTouch();

  const cs = centers[mid], ce = centers[far];
  const toZ = Math.atan2(ce.y - cs.y, ce.x - cs.x);
  const face = (u, a) => { u.aimA = a; u.faceAngle = a; u.focusSource = 'user'; u.facing = aimDirFromVector(Math.cos(a), Math.sin(a)); };
  /* I look at it; IT LOOKS AWAY, and its seen set is emptied. Both halves matter: a
     zomboid must ring on the flow field alone, never on facing or on a contact set
     tryNotice will not even populate for it. */
  face(s, toZ); face(z, toZ); z.seen = new Set(); z.spotAcc = {};

  /* Diffed against the SAME body with the flag off rather than asserted as "there is an
     arc on it": a shambler's own art is busy, and the control is what proves the amber
     belongs to the horde branch. Deduped because under EXP.glRender the shim replays a
     stroke and the spy can see one arc twice; identity is under test, not submission
     count -- but `order` below keeps the raw sequence, because a body stroke landing at
     this radius AFTER the ring would hide it while every colour assertion still passed. */
  const shotZ = () => {
    _wallGen++; _bgDirty = true; S.sel = si;
    const arcs = []; let err = null, pend = null;
    const realArc = ctx.arc.bind(ctx), realStroke = ctx.stroke.bind(ctx);
    const realBegin = ctx.beginPath.bind(ctx), realFill = ctx.fill.bind(ctx);
    ctx.beginPath = function (...a) { pend = null; return realBegin(...a); };
    ctx.fill = function (...a) { pend = null; return realFill(...a); };
    ctx.arc = function (x, y, r, ...a) { pend = { x, y, r }; return realArc(x, y, r, ...a); };
    ctx.stroke = function (...a) { if (pend) { arcs.push({ ...pend, col: String(ctx.strokeStyle).replace(/\s/g, '') }); pend = null; } return realStroke(...a); };
    try { drawWorld(); } catch (er) { err = String(er && er.message || er); }
    ctx.arc = realArc; ctx.stroke = realStroke; ctx.beginPath = realBegin; ctx.fill = realFill;
    const p = unitRenderPos(z);
    const on = arcs.filter(a => Math.hypot(a.x - p.x, a.y - p.y) < 2 && Math.abs(a.r - HEXR * .98) < 1).map(a => a.col);
    /* `on` keeps SUBMISSION order on purpose -- the deduped set below cannot answer paint
       order, and paint order is the whole question when two strokes share a radius. */
    return { err, ring: JSON.stringify([...new Set(on)].sort()), order: on, arcs,
      vis: _lastVis.has(z.hex), vis2: _lastVis.has(ally.hex) };
  };
  const lit = shotZ();
  z.horde = false;   /* the control: same body, same hex, same empty seen set, flag off */
  const bare = shotZ();
  z.horde = true;

  const p = unitRenderPos(ally);
  const allyRing = JSON.stringify([...new Set(lit.arcs
    .filter(a => Math.hypot(a.x - p.x, a.y - p.y) < 2 && Math.abs(a.r - HEXR * .98) < 1).map(a => a.col))].sort());
  return { err: lit.err || bare.err, ring: lit.ring, bare: bare.ring, order: lit.order, objective: settings.objective,
    zLive: zLive(), horde: !!z.horde, seen: !!(z.seen && z.seen.size),
    vis: lit.vis, bareVis: bare.vis, mine: !!tbMineView(units[si]),
    allyRing, allyVis: lit.vis2, allySees: ally.seen.has(si),
    allied: allyOf(ally.team) === allyOf(units[si].team), allyMine: !!isMyTeam(ally.team) };
};

/* F. The wire. A guest never runs updateSim, so every contact it renders came off the
   snapshot: `sn` for seen, `hd` for the horde flag. Three foes at distance 2, one per
   condition, and the guest draws on a deliberately different viewport so its HEXR and
   centers[] are its own -- a ring accidentally keyed to host pixels lands nowhere. */
const scenarioW = () => {
  TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;
  settings.format = '3v3'; settings.squad = 'trio'; settings.objective = 'tdm';
  settings.mode = 'teleport'; settings.walls = 'none';
  settings.seats = [true, true, true, true, true, true];
  mp.active = true; mp.isHost = true; mp.myTeam = 0;
  newGame(); cullLobbyDummies(); setScreen('battle');
  rt.phase = 'combat'; rt.running = false; rt.visionGraceMs = 0;

  const si = units.findIndex(u => u && u.alive && u.team === 0);
  const foes = []; for (let i = 0; i < units.length; i++) { const u = units[i]; if (u && u.alive && u.team === 1) foes.push(i); }
  if (si < 0 || foes.length < 3) throw new Error('need one trooper and three foes, got ' + foes.length);
  const [fSeen, fHorde, fBare] = foes;
  for (let i = 0; i < units.length; i++) if (i !== si && !foes.slice(0, 3).includes(i)) units[i].alive = false;
  for (const c of cells) { c.wall = false; c.hard = false; c.wsh = null; c.wbrk = 0; c.wcore = 0; c.dmg = 0; }

  /* Distance 2 in three different directions: inside r360, so all three sit in my fog
     whatever weapon the preset rolled, and the only thing separating them is their state. */
  const mid = centers.reduce((b, c, i) => { const d = Math.hypot(c.x - cx, c.y - cy); return d < b.d ? { d, i } : b; }, { d: 1e9, i: 0 }).i;
  const at = (dir) => { let h = mid; for (let k = 0; k < 2; k++) { const n = hexShift(h, dir); if (n < 0) return -1; h = n; } return h; };
  const hexes = [at(0), at(2), at(4)];
  if (hexes.some(h => h < 0 || hexDistance(mid, h) !== 2)) throw new Error('board too small for three foes at distance 2');
  units[si].hex = mid; units[si].spawnT = 0;
  [fSeen, fHorde, fBare].forEach((fi, k) => { const u = units[fi]; u.hex = hexes[k]; u.spawnT = 0; u.seen = new Set(); u.horde = false; });
  occTouch();

  units[fSeen].seen = new Set([si]);   /* the host's tryNotice answer, the thing `sn` carries */
  units[fHorde].horde = true;          /* empty seen on purpose: the horde rings off `hd` alone */

  const snap = mpSnap();
  /* BinaryPack throws on a raw Infinity/undefined and kills MP silently, and JSON.stringify
     hides both -- so walk the real object, same guard as test-mp-guest-parity. */
  const bad = []; (function walk(v, pth) {
    if (v === undefined) { bad.push(pth + ' = undefined'); return; }
    if (typeof v === 'number' && !isFinite(v)) { bad.push(pth + ' = ' + v); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, pth + '[' + i + ']')); return; }
    if (v && typeof v === 'object') { for (const k in v) walk(v[k], pth + '.' + k); }
  })(snap, 'snap');
  return { snap, bad, si, fSeen, fHorde, fBare, HEXR };
};

const guestDraw = (arg) => {
  mpApply(arg.snap);
  S.sel = arg.si; _wallGen++; _bgDirty = true;
  const arcs = []; let err = null, pend = null;
  const realArc = ctx.arc.bind(ctx), realStroke = ctx.stroke.bind(ctx);
  const realBegin = ctx.beginPath.bind(ctx), realFill = ctx.fill.bind(ctx);
  ctx.beginPath = function (...a) { pend = null; return realBegin(...a); };
  ctx.fill = function (...a) { pend = null; return realFill(...a); };
  ctx.arc = function (x, y, r, ...a) { pend = { x, y, r }; return realArc(x, y, r, ...a); };
  ctx.stroke = function (...a) { if (pend) { arcs.push({ ...pend, col: String(ctx.strokeStyle).replace(/\s/g, '') }); pend = null; } return realStroke(...a); };
  try { drawWorld(); } catch (er) { err = String(er && er.message || er); }
  ctx.arc = realArc; ctx.stroke = realStroke; ctx.beginPath = realBegin; ctx.fill = realFill;
  const ringOn = (fi) => { const p = unitRenderPos(units[fi]); return [...new Set(arcs
    .filter(a => Math.hypot(a.x - p.x, a.y - p.y) < 2 && Math.abs(a.r - HEXR * .98) < 1).map(a => a.col))].sort(); };
  return { err, HEXR, mine: !!tbMineView(units[arg.si]),
    seenLanded: !!(units[arg.fSeen].seen && units[arg.fSeen].seen.has(arg.si)),
    hordeLanded: !!units[arg.fHorde].horde,
    vis: [arg.fSeen, arg.fHorde, arg.fBare].map(fi => _lastVis.has(units[fi].hex)),
    ring: { seen: ringOn(arg.fSeen), horde: ringOn(arg.fHorde), bare: ringOn(arg.fBare) } };
};

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors, url }) => {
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

  /* E: the real mode. */
  const z = await page.evaluate(`(${scenarioZ.toString()})()`);
  assertNoPageErrors(errors);
  assert.equal(z.err, null, `zomboids: drawWorld threw -- ${z.err}`);
  assert.equal(z.objective, 'zomboids', 'case E must actually be running the zomboids objective');
  assert.ok(z.zLive > 0, `startWave must have spawned a real horde, got zLive ${z.zLive}`);
  assert.equal(z.horde, true, 'the ringed body must be a real zVariant horde unit, not a flagged trooper');
  assert.equal(z.mine, true, 'the selected trooper must be mine to view, or the ring is gated off before it is drawn');
  assert.equal(z.seen, false, 'a zomboid never populates seen -- tryNotice returns early on u.horde');
  assert.ok(z.vis && z.bareVis, `case E needs the zomboid inside my fog in BOTH shots, or the diff is vacuous -- lit:${z.vis} bare:${z.bareVis}`);
  assert.ok(JSON.parse(z.ring).includes(JSON.parse(AMBER)), `zomboids: a shambler must carry the amber ring in its own mode, got ${z.ring}`);
  /* The control. Same body, same hex, same empty seen set -- only the horde flag moved.
     Without this, the shambler's own #12300e body stroke at .98 HEXR would let a broken
     ring pass on a technicality. */
  assert.ok(!JSON.parse(z.bare).includes(JSON.parse(AMBER)), `flag off, the amber must go with it, got ${z.bare}`);
  assert.notEqual(z.ring, z.bare, 'the ring must follow the horde flag and nothing else');
  /* PAINT ORDER, not just presence. Two strokes can share a radius, and the later one wins;
     a ring that is submitted and then covered passes every colour assertion above while the
     player sees nothing. Measured today: amber is the only thing drawn at .98 HEXR on a
     shambler, so this is a guard against a future body flourish, not a live defect. */
  assert.equal(z.order[z.order.length - 1], JSON.parse(AMBER), `the ring must be the LAST stroke at .98 HEXR on a shambler or its own art covers it -- order ${JSON.stringify(z.order)}`);

  /* An ALLY must never ring. Correct as written (allyOf(e.team) !== myG), but an edit to
     e.team !== units[si].team passes every other assertion in this file -- and that exact
     substitution has shipped wrong three times here, invisible outside co-op and FFA. */
  assert.equal(z.allied, true, 'the stand-in must be ALLIED to me, or this is just another enemy case');
  assert.equal(z.allyMine, false, 'the ally must not be one of mine -- an isMyTeam test would pass on its own');
  assert.equal(z.allySees, true, 'the ally must actually hold a contact on me, or it has nothing to ring about');
  assert.ok(z.allyVis, 'the ally must be inside my fog, or "no ring" is vacuous');
  assert.ok(!JSON.parse(z.allyRing).includes(JSON.parse(AMBER)), `an ally who sees me must stay bare, got ${z.allyRing}`);

  /* F: the wire. */
  const host = await page.evaluate(`(${scenarioW.toString()})()`);
  assert.deepEqual(host.bad, [], 'mpSnap must carry no Infinity/undefined -- BinaryPack throws and MP dies silently');
  const sent = host.snap.u || host.snap.units;
  assert.ok(Array.isArray(sent), 'mpSnap must carry a unit array for this assertion to mean anything');
  assert.deepEqual(sent[host.fSeen].sn, [host.si], `the host's seen set must ride the wire as sn, got ${JSON.stringify(sent[host.fSeen].sn)}`);
  assert.equal(sent[host.fHorde].hd, 1, 'the horde flag must ride the wire as hd');
  assert.equal(sent[host.fHorde].sn, 0, 'a horde unit sends no seen set -- tryNotice never fills one');

  const gctx = await page.context().browser().newContext({ viewport: { width: 620, height: 1180 } });
  const guest = await gctx.newPage();
  const gerr = [];
  guest.on('console', m => { if (m.type() === 'error') gerr.push(`console: ${m.text()}`); });
  guest.on('pageerror', e => gerr.push(`page: ${e.message}`));
  await guest.goto(url, { waitUntil: 'load' });
  await guest.evaluate(`(()=>{TUNE.musicVol=0;TUNE.sfxVol=0;TUNE.voiceVol=0;
    settings.format='3v3';settings.squad='trio';settings.objective='tdm';settings.mode='teleport';settings.walls='none';
    settings.seats=[true,true,true,true,true,true];
    newGame();cullLobbyDummies();setScreen('battle');rt.phase='combat';rt.running=false;rt.visionGraceMs=0;
    mp.active=true;mp.isHost=false;mp.myTeam=0;
  })()`);
  const g = await guest.evaluate(`(${guestDraw.toString()})(${JSON.stringify({ snap: host.snap, si: host.si, fSeen: host.fSeen, fHorde: host.fHorde, fBare: host.fBare })})`);
  await guest.close();
  await gctx.close();

  assert.deepEqual(gerr, [], `guest page errors: ${gerr.join(' | ')}`);
  assert.equal(g.err, null, `guest: drawWorld threw -- ${g.err}`);
  assert.notEqual(g.HEXR.toFixed(2), host.HEXR.toFixed(2), 'the guest must lay the board out itself, or this proves nothing about geometry');
  assert.equal(g.mine, true, 'the guest must own the view of the selected trooper');
  assert.equal(g.seenLanded, true, 'sn must rebuild the seen set on the guest');
  assert.equal(g.hordeLanded, true, 'hd must rebuild the horde flag on the guest');
  assert.deepEqual(g.vis, [true, true, true], `all three foes must be in the guest's own fog -- got ${JSON.stringify(g.vis)}`);
  assert.ok(g.ring.seen.includes(JSON.parse(AMBER)), `guest: a foe the host has spotted must ring, got ${JSON.stringify(g.ring.seen)}`);
  assert.ok(g.ring.horde.includes(JSON.parse(AMBER)), `guest: a horde body must ring, got ${JSON.stringify(g.ring.horde)}`);
  assert.ok(!g.ring.bare.includes(JSON.parse(AMBER)), `guest: an unaware foe must stay bare, got ${JSON.stringify(g.ring.bare)}`);

  console.log('rt sight ring OK', JSON.stringify(r), 'zomboids', JSON.stringify(z),
    `guest HEXR ${g.HEXR.toFixed(2)} vs host ${host.HEXR.toFixed(2)}`);
}))().catch((e) => { console.error(e); process.exit(1); });
