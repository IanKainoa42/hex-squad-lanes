#!/usr/bin/env node
/* Ian, 2026-08-29, three reports about turn-based FIRE mode:
     A. "fire mode, shoots thru walls. it should shoot, but hit and respect
         every wall including adjacent walls."
     B. "why does the aiming direction pop when i click on an enemy, lots of
         the time it pops off of my line causing me to miss"
     C. "if i aim at the enemy ... a ring pops up so i can tell that if i let go
         there, it will hit them"

   A was real and total: tbExecuteSlingshot hardcoded `wc:1,wcH:-1`, a literal
   "nothing is in the way", so the manual round was the one shot in the game that
   carried no wall cut at all. B was tbExecuteShoot overwriting a hand-set aimA
   with the hex-centre-to-hex-centre bearing on every tap. C and B share one
   predicate (aimImpactUnit), which is the point: the ring must be drawn off the
   same geometry the round leaves down, or it is a ring that lies. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

const scenario = () => {
  TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;   /* standing rule: silence before any scripted run */
  settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
  settings.mode = 'turns'; settings.walls = 'none';
  settings.seats = [false, true, true, true, true, true];
  mp.active = false; mp.isHost = false; mp.myTeam = 0;
  newGame(); cullLobbyDummies(); tbStart(); setScreen('battle');

  const si = units.findIndex(u => u.alive && u.team === 0), ti = units.findIndex(u => u.alive && u.team === 1);
  const s = units[si], t = units[ti];
  for (let i = 0; i < units.length; i++) if (i !== si && i !== ti) units[i].alive = false;
  const mid = centers.reduce((b, c, i) => { const d = Math.hypot(c.x - cx, c.y - cy); return d < b.d ? { d, i } : b; }, { d: 1e9, i: 0 }).i;

  /* settings.walls='none' does NOT hand back a bare board -- measured, a barricade
     still sat one hex off the muzzle. Every case below clears the cells itself. */
  const clear = () => { for (const c of cells) { c.wall = false; c.hard = false; c.wsh = null; c.wbrk = 0; c.wcore = 0; c.dmg = 0; } };
  const arm = () => { tb.busy = false; tb.seat = s.team; s.tbAp = 2; s.tbActivated = false; s.tbStunnedThisTurn = false; shotFx.length = 0; };
  const aimAt = a => {
    s.aimA = a; s.faceAngle = a; s.focusSource = 'user'; s.facing = aimDirFromVector(Math.cos(a), Math.sin(a));
    tbThreatDirty = true; tbUpdateIntel();   /* AFTER the facing: squad vision is cone-derived, so refreshing first leaves the shooter blind to the body it is pointed at */
    const g = allyOf(s.team), v = tbIntel && tbIntel.vis && tbIntel.vis.get(g); if (v) v.add(t.hex);
  };
  const settle = () => { for (let k = 0; k < 400 && shotFx.some(x => !x.resolved); k++) { simClock += 16; resolveShotFx(gnow() + k * 16); } };
  const bodyState = () => JSON.stringify({ core: t.tbCoreHp, body: t.tbBodyHp, plate: t.tbPlateHp, hp: t.hp, al: t.al });

  /* ---- A. manual FIRE respects a barricade, adjacent and one hex out, all six bearings ---- */
  const walls = [];
  for (let d = 0; d < 6; d++) for (const gap of [1, 2]) {
    let wh = mid; for (let k = 0; k < gap && wh >= 0; k++) wh = hexShift(wh, d);
    if (wh < 0 || wh === mid) continue;
    const eh = hexShift(wh, d); if (eh < 0) continue;
    clear(); s.hex = mid; s.alive = true; t.hex = eh; t.alive = true; occTouch();
    cells[wh].wall = true; cells[wh].wtype = 0; cells[wh].hard = false; wallShardsInit(cells[wh]);
    _wallGen++; _bgDirty = true;
    const c0 = centers[mid], ce = centers[eh], ang = Math.atan2(ce.y - c0.y, ce.x - c0.x);
    aimAt(ang); arm();
    const before = bodyState();
    const fired = tbExecuteSlingshot(si, ang);
    const cuts = shotFx.map(x => ({ wc: x.wc, wcH: x.wcH }));
    settle();
    walls.push({
      dir: d, gap, fired,
      everyRoundCutAtTheWall: cuts.length > 0 && cuts.every(c => c.wcH === wh && c.wc < 1),
      wallChipped: (cells[wh].dmg || 0) > 0,
      bodyBehindUntouched: before === bodyState(),
      lockRefused: aimImpactUnit(si, ang) === -1   // and the ring must not promise a body the wall is standing in front of
    });
  }

  /* ---- B + C. a hand aim that already reaches him survives the tap; one that does not still snaps ---- */
  const aims = [];
  for (const off of [-6, -3, 0, 3, 6, 25, 60]) {
    clear(); let eh = mid; for (let k = 0; k < 3; k++) eh = hexShift(eh, 0);
    s.hex = mid; s.alive = true; t.hex = eh; t.alive = true; occTouch(); _wallGen++;
    const c0 = centers[mid], ce = centers[eh], centre = Math.atan2(ce.y - c0.y, ce.x - c0.x);
    const hand = centre + off * Math.PI / 180;
    aimAt(hand); arm();
    const reaches = aimImpactUnit(si) === ti;
    const fired = tbExecuteShoot(si, ti);
    aims.push({ off, reaches, fired, keptHandAim: Math.abs(normAngle(s.aimA - hand)) < 1e-9 });
    settle();
  }
  /* ---- D. a peer's shot carries its own angle (the MP path) ---- */
  const peer = [];
  for (const wire of [null, 'good', Infinity, NaN, 'nonsense']) {
    clear(); let eh = mid; for (let k = 0; k < 3; k++) eh = hexShift(eh, 0);
    s.hex = mid; s.alive = true; t.hex = eh; t.alive = true; occTouch(); _wallGen++;
    const c0 = centers[mid], ce = centers[eh], centre = Math.atan2(ce.y - c0.y, ce.x - c0.x);
    const stale = centre + Math.PI / 2;   // what the HOST happens to think this trooper is pointing at
    aimAt(stale); arm();
    const sent = wire === 'good' ? centre - 3 * Math.PI / 180 : (wire === 'nonsense' ? 'east' : wire);
    const fired = tbExecuteShoot(si, ti, sent);
    const isNum = Number.isFinite(sent);
    peer.push({
      wire: String(wire), fired, finite: Number.isFinite(s.aimA),
      keptSent: isNum && Math.abs(normAngle(s.aimA - sent)) < 1e-9,      // a finite lane that reaches him is applied AND survives the kept-aim rule
      snappedToCentre: Math.abs(normAngle(s.aimA - centre)) < 1e-9       // junk or nothing sent: the host falls back to exactly today's behaviour
    });
    settle();
  }
  return { walls, aims, peer };
};

const rings = () => {
  TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;
  settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
  settings.mode = 'turns'; settings.walls = 'none';
  settings.seats = [false, true, true, true, true, true];
  mp.active = false; mp.isHost = false; mp.myTeam = 0;
  newGame(); cullLobbyDummies(); tbStart(); setScreen('battle');
  const si = units.findIndex(u => u.alive && u.team === 0), ti = units.findIndex(u => u.alive && u.team === 1);
  const s = units[si], t = units[ti];
  for (let i = 0; i < units.length; i++) if (i !== si && i !== ti) units[i].alive = false;
  for (const c of cells) { c.wall = false; c.hard = false; c.wsh = null; c.wbrk = 0; c.wcore = 0; }
  const mid = centers.reduce((b, c, i) => { const d = Math.hypot(c.x - cx, c.y - cy); return d < b.d ? { d, i } : b; }, { d: 1e9, i: 0 }).i;
  /* FIVE HEXES OUT, NOT THREE. Measured: at three, the vision cone and the window in which
     the lane still ends in his body are the same width -- he leaves both at the same degree,
     so there is no aim at which he is visible and off-lane, and any "did the board change"
     comparison is answering about FOG. His body shrinks with range while the cone does not,
     so at five there is a real gap (12 degrees: lane misses, still plainly visible) and the
     question becomes the one Ian actually asked. */
  let eh = mid; for (let k = 0; k < 5; k++) eh = hexShift(eh, 0);
  s.hex = mid; t.hex = eh; occTouch(); _wallGen++;
  const c0 = centers[mid], ce = centers[eh], line = Math.atan2(ce.y - c0.y, ce.x - c0.x);
  S.sel = si; tb.seat = s.team; s.tbAp = 2; s.tbActivated = false; tb.busy = false;
  const aimAt = a => { s.aimA = a; s.faceAngle = a; s.focusSource = 'user'; s.facing = aimDirFromVector(Math.cos(a), Math.sin(a)); tbThreatDirty = true; tbUpdateIntel(); const g = allyOf(s.team), v = tbIntel && tbIntel.vis && tbIntel.vis.get(g); if (v) v.add(t.hex); };

  /* SPY ON THE STAGE, NEVER ON draw(). The GPU board layer swaps the renderer off
     the page-scope 2D context, so a hooked stroke() counts zero across a whole
     frame and getImageData on #cv reads a blank canvas -- measured. Calling the
     stage directly is the same technique test-training-lessons uses. */
  const spy = (fn) => {
    const arcs = []; let err = null, dash = null, pend = null;
    const realArc = ctx.arc.bind(ctx), realStroke = ctx.stroke.bind(ctx), realDash = ctx.setLineDash.bind(ctx);
    ctx.arc = function (x, y, r, ...a) { pend = { x, y, r }; return realArc(x, y, r, ...a); };
    ctx.setLineDash = function (d) { dash = d && d.length ? d.slice() : null; return realDash(d); };
    ctx.stroke = function (...a) { if (pend) { arcs.push({ ...pend, col: String(ctx.strokeStyle).replace(/\s/g, ''), dash }); pend = null; } return realStroke(...a); };
    try { fn(); } catch (e) { err = String(e && e.message || e); }
    ctx.arc = realArc; ctx.stroke = realStroke; ctx.setLineDash = realDash;
    return { arcs, err };
  };
  const CRIMSON = 'rgba(255,64,104,0.95)';
  const onTargetBody = (r) => { const p = unitRenderPos(t); return Math.hypot(r.x - p.x, r.y - p.y) < 2 && Math.abs(r.r - HEXR * .82) < 1; };
  /* THE .82 IS LOAD-BEARING, NOT INCIDENTAL. Since 2026-09-02 a second ring lives on the
     same body at .98 HEXR -- the "do they see me" ring, which Ian carved out as the one
     marker allowed to stay lit in fire mode. This filter deliberately excludes it, so the
     "no ring" assertions below mean "no CANDIDACY ring", not "nothing is drawn on him".
     If you ever widen this radius test, those assertions start failing for a correct build.
     tools/test-tb-sight-ring.js owns the .98 ring and asserts it survives arming. */
  const locks = (r) => r.arcs.filter(a => onTargetBody(a) && a.col === CRIMSON);
  /* THE REAL PROPERTY IS "IDENTICAL", NOT "NOT CRIMSON". Asserting the absence of one
     colour only outlaws the ring we happened to delete; the rule Ian gave is that the
     board must not change AT ALL as the lane crosses him. So fingerprint every arc drawn
     on his body -- radius, colour, dash -- and require the aimed and aimed-away frames to
     produce the same string. Know what this does NOT cover: the spy hooks ctx.arc + ctx.stroke
     only, so a tell painted as fillText, a filled shape, a Path2D or a colour change on the
     body itself sails straight through green. It outlaws the whole family of RING tells --
     which is the family the deleted one belonged to -- not every possible tell. */
  const bodySig = (r) => JSON.stringify(r.arcs.filter(onTargetBody)
    .map(a => `${a.r.toFixed(2)}|${a.col}|${a.dash ? a.dash.join(',') : 'solid'}`).sort());

  aimAt(line); const onAim = spy(() => drawWorld());
  const lockOn = aimImpactUnit(si);
  aimAt(line + Math.PI / 2); const offAim = spy(() => drawWorld());
  const lockOff = aimImpactUnit(si);

  /* THE NEAR MISS IS THE ONE THAT PROVES IT. A 90-degree turn also swings the vision cone
     off him, so his hex leaves the fog set and EVERYTHING stops drawing on him -- comparing
     that frame to the aimed one would fail on fog and tell us nothing about the aim. Nudge
     just far enough that the lane no longer ends in his body while he stays plainly visible:
     that is exactly the sweep a player makes hunting for the tell, and across it the board
     must not flicker. */
  aimAt(line + 12 * Math.PI / 180); const nearMiss = spy(() => drawWorld());
  const lockNear = aimImpactUnit(si);

  /* ARMED BUT NOT YET PULLING IS ITS OWN FRAME, AND IT IS THE ONE A PLAYER SITS IN.
     slingLaserOff(u) is `u.slingArm || slingPulling(u)` -- two ways into fire mode, and until
     2026-09-02 this file only ever exercised the second. A player who taps FIRE and then studies
     the board before touching the band is in `slingArm` alone, which is precisely the pause where
     a candidacy ring would hand him the target list. Capture it separately. */
  aimAt(line); s.slingArm = true;
  const armed = spy(() => drawWorld());
  s.slingArm = false;

  aimAt(line); s.slingArm = true; _draggingSlingshot = true;
  const sc = unitRenderPos(s);
  _slingshotStart = { x: sc.x, y: sc.y, hex: s.hex, ui: si, px: sc.x - Math.cos(line) * HEXR * 2.5, py: sc.y - Math.sin(line) * HEXR * 2.5 };
  const pull = spy(() => drawWorld());   /* through drawWorld: the band draws inside it, and drawWorld is what refreshes _lastVis -- the fog set the lock ring is gated on */
  _draggingSlingshot = false; _slingshotStart = null; s.slingArm = false;

  return { err: [onAim.err, offAim.err, armed.err, pull.err], lockOn, lockOff,
    onAimLocks: locks(onAim), offAimLocks: locks(offAim), pullLocks: locks(pull), nearLocks: locks(nearMiss), armedLocks: locks(armed),
    lockNear, onAimSig: bodySig(onAim), offAimSig: bodySig(offAim), pullSig: bodySig(pull), nearSig: bodySig(nearMiss), armedSig: bodySig(armed) };
};

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors }) => {
  const g = await page.evaluate(`(${scenario.toString()})()`);
  const r = await page.evaluate(`(${rings.toString()})()`);
  assertNoPageErrors(errors);
  console.log(JSON.stringify({ walls: g.walls, aims: g.aims, rings: r }, null, 2));

  assert.equal(g.walls.length, 12, 'every bearing at both wall distances must be exercised');
  for (const w of g.walls) {
    assert.ok(w.fired, `dir ${w.dir} gap ${w.gap}: manual FIRE must still pull the trigger — the wall advises, it never vetoes`);
    assert.ok(w.everyRoundCutAtTheWall, `dir ${w.dir} gap ${w.gap}: every round in the volley must carry a wall cut at the barricade`);
    assert.ok(w.wallChipped, `dir ${w.dir} gap ${w.gap}: the barricade must take the round`);
    assert.ok(w.bodyBehindUntouched, `dir ${w.dir} gap ${w.gap}: the body behind the wall must not be hit`);
    assert.ok(w.lockRefused, `dir ${w.dir} gap ${w.gap}: the lock ring must not promise a body a wall is standing in front of`);
  }
  for (const a of g.aims) {
    assert.ok(a.fired, `${a.off}deg: the shot must go`);
    assert.equal(a.keptHandAim, a.reaches,
      `${a.off}deg: a lane that reaches him must be kept verbatim and one that does not must snap (reaches=${a.reaches}, kept=${a.keptHandAim})`);
  }

  /* THE ANGLE HAS TO RIDE THE WIRE. The host re-runs tbExecuteShoot for a peer and would
     otherwise test the kept-aim rule against ITS OWN copy of that trooper's angle -- rebuilt
     from a quantised `focus` message and dropped by every snapshot rebuild -- so the guest's
     ring and the guest's round would be two numbers on two devices. */
  for (const p of g.peer) {
    assert.ok(p.fired, `wire=${p.wire}: the peer's shot must still go`);
    assert.ok(p.finite, `wire=${p.wire}: a junk angle must never reach the geometry`);
    if (p.wire === 'good') assert.ok(p.keptSent, "wire=good: the peer's own lane must be applied and kept, not re-derived from hex centres");
    else assert.ok(p.snappedToCentre, `wire=${p.wire}: with no usable angle on the wire the host must fall back to the hex-centre snap`);
  }

  assert.deepEqual(r.err, [null, null, null, null], 'no draw stage may throw');
  /* FIRE MODE TELLS YOU NOTHING (Ian 2026-09-01: "it shows the user when the laser lines up
     with the target by changing the ring.... IT SHOULD SHOW NOTHING"). aimImpactUnit must
     keep answering correctly -- the round resolves through it and tbExecuteShoot reads it for
     a held aim -- but NOTHING the player can see may move when its answer changes. These
     assertions are the inversion of the 08-29 pair above them: the predicate still tracks the
     lane, the board no longer admits that it does. */
  assert.ok(r.lockOn >= 0 && r.lockOff === -1, 'the predicate must still follow the lane, not the selection');
  assert.equal(r.onAimLocks.length, 0, 'a lane that reaches him must NOT light a crimson lock ring');
  assert.equal(r.offAimLocks.length, 0, 'a lane pointed away wears no lock ring');
  assert.equal(r.pullLocks.length, 0, 'the slingshot pull must draw no lock ring on the body it would hit');
  assert.equal(r.lockNear, -1, 'the near-miss aim must actually miss him, or this proves nothing');
  assert.equal(r.nearLocks.length, 0, 'nudging the lane off him must not light a ring either');

  /* OUTSIDE FIRE MODE THE BOARD MUST NOT FLICKER; INSIDE IT THE BODY MUST BE BARE.
     Ian scoped the rule 2026-09-02 -- "Just when you're in fire mode. Anytime else, it's fine."
     -- so these are two different properties and the two frames must NOT be compared to each
     other. Not-armed: the candidacy ring is legitimate, and the requirement is only that it does
     not CHANGE as the lane sweeps across him (nearSig === onAimSig). Armed: the ring itself is
     the tell, because the set it marks is the set a shot can reach, so the body must carry
     literally nothing (armedSig === pullSig === '[]').
     onAimSig !== '[]' is what keeps the armed pair honest: same target, same aim, same fog, so a
     bare body while armed is the gate firing and not the enemy having quietly gone invisible.
     Until 2026-09-02 the last line here read `pullSig === onAimSig`, which asserted the exact
     opposite of the shipped rule and would pass a fire mode that shows everything. */
  assert.ok(r.onAimSig !== '[]', 'NOT armed, he must be visible and wearing his candidacy ring -- otherwise the armed assertions below are vacuous and prove nothing');
  assert.equal(r.nearSig, r.onAimSig, `not armed, his body must render identically with the lane ON him and nudged OFF him -- on:${r.onAimSig} near:${r.nearSig}`);
  assert.equal(r.armedLocks.length, 0, 'arming may not light a lock ring on him');
  assert.equal(r.armedSig, '[]', `FIRE armed: no candidacy ring at .82 -- got ${r.armedSig} (the .98 sight ring is a separate, sanctioned marker; see test-tb-sight-ring.js)`);
  assert.equal(r.pullSig, '[]', `pulling the band: no candidacy ring at .82 -- got ${r.pullSig}`);

  console.log('PASS tb fire mode — manual FIRE stops in every wall · a hand aim that reaches him survives the tap · the board says nothing when the lane lands on him');
}))();
