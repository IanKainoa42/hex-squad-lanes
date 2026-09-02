#!/usr/bin/env node
/* Ian, 2026-09-02: "Why is there no 'Do they see me?' ring? There should be.
   It's like the pink dashed line -- if I shoot them, they'd be shocked."

   The data was never missing. tbUpdateIntel has always built a vis set for EVERY
   alliance group, the enemy's included; every read of it just happened to pass the
   player's own group (fog, ghosts, AI targeting). Nobody ever asked it in reverse.

   What this file pins down is the part that is easy to get quietly wrong:

     1. The ring must answer the ENEMY's question, not mine. Turning MY trooper
        toward or away from a foe may not change that foe's ring -- only the foe's
        own facing may. A ring wired to my own vis set would look perfect in a
        screenshot and be exactly backwards.
     2. It must survive fire mode. This is the one ring Ian carved out
        ("the only thing I should see is the 'do they see me or not' ring"), so it
        is deliberately NOT gated on slingLaserOff -- while the .82 candidacy ring
        one line above it still goes dark. Both halves are asserted here, because
        "shows nothing in fire mode" and "shows this one thing" are one rule.
     2b. ONE state is drawn, not two. A dim dashed ring on unaware foes shipped first and
        measured invisible against a body's own armour plates, so it was cut: amber means
        he is watching you, a bare body means he is not. Absence is the ambush read.
     3. It must not leak fog. A ring on an enemy I cannot see would hand me its
        position -- strictly worse than the tell that got the candidacy ring
        blacked out in the first place. */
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
  const s = units[si], e = units[ti];
  for (let i = 0; i < units.length; i++) if (i !== si && i !== ti) units[i].alive = false;
  for (const c of cells) { c.wall = false; c.hard = false; c.wsh = null; c.wbrk = 0; c.wcore = 0; c.dmg = 0; }

  /* Four hexes apart along one axis: far enough that sightRadius's close-range r360
     (1, or 2 when braced -- walls are cleared, so 1) cannot see for either of them,
     which is what makes FACING the only thing under test. */
  const mid = centers.reduce((b, c, i) => { const d = Math.hypot(c.x - cx, c.y - cy); return d < b.d ? { d, i } : b; }, { d: 1e9, i: 0 }).i;
  let far = mid; for (let k = 0; k < 4; k++) { const n = hexShift(far, 0); if (n < 0) break; far = n; }
  if (far === mid) throw new Error('need two hexes four apart on a clear board');
  s.hex = mid; s.alive = true; e.hex = far; e.alive = true; occTouch();

  const cs = centers[mid], ce = centers[far];
  const toE = Math.atan2(ce.y - cs.y, ce.x - cs.x), toS = toE + Math.PI;
  const face = (u, a) => { u.aimA = a; u.faceAngle = a; u.focusSource = 'user'; u.facing = aimDirFromVector(Math.cos(a), Math.sin(a)); };

  /* _wallGen is in the HARD key of _visMemo, _laneHexMemo AND _seeMeMemo, so bumping it
     is the one lever that forces every layer to recompute. Without it the SOFT window
     (LANE_SOFT_MS) serves a stale answer and every case below reads identical. */
  const settle = () => { _wallGen++; _bgDirty = true; tbThreatDirty = true; tbUpdateIntel(); };

  const spy = (fn) => {
    const arcs = []; let err = null, dash = null, pend = null;
    const realArc = ctx.arc.bind(ctx), realStroke = ctx.stroke.bind(ctx), realDash = ctx.setLineDash.bind(ctx);
    const realBegin = ctx.beginPath.bind(ctx), realFill = ctx.fill.bind(ctx);
    /* beginPath and fill MUST clear `pend`, or a FILLED arc is attributed to whatever
       strokes next -- that pairing invented a phantom body circle at the ring's exact
       radius in the real-time file and cost an afternoon. */
    ctx.beginPath = function (...a) { pend = null; return realBegin(...a); };
    ctx.fill = function (...a) { pend = null; return realFill(...a); };
    ctx.arc = function (x, y, r, ...a) { pend = { x, y, r }; return realArc(x, y, r, ...a); };
    ctx.setLineDash = function (d) { dash = d && d.length ? d.slice() : null; return realDash(d); };
    ctx.stroke = function (...a) { if (pend) { arcs.push({ ...pend, col: String(ctx.strokeStyle).replace(/\s/g, ''), dash }); pend = null; } return realStroke(...a); };
    try { fn(); } catch (er) { err = String(er && er.message || er); }
    ctx.arc = realArc; ctx.stroke = realStroke; ctx.setLineDash = realDash; ctx.beginPath = realBegin; ctx.fill = realFill;
    return { arcs, err };
  };
  /* Two radii, two different questions. .98 is the sight ring under test; .82 is the
     candidacy ring, captured here only so the fire-mode case can prove the two rings
     were separated rather than both left on. */
  const onBody = (r, mul) => { const p = unitRenderPos(e); return Math.hypot(r.x - p.x, r.y - p.y) < 2 && Math.abs(r.r - HEXR * mul) < 1; };
  const sig = (res, mul) => JSON.stringify(res.arcs.filter(a => onBody(a, mul))
    .map(a => `${a.col}|${a.dash ? a.dash.join(',') : 'solid'}`).sort());

  const shot = (label) => { settle(); S.sel = si; tb.busy = false; tb.seat = 0; s.tbAp = 2; s.tbActivated = false;
    const r = spy(() => drawWorld());
    return { label, err: r.err, ring: sig(r, .98), cand: sig(r, .82), sees: !!(tbSeersOf(si) || {}).seers?.has(ti), vis: _lastVis.has(e.hex) }; };

  /* A. I see him and he sees me -- both facing down the same line. */
  face(s, toE); face(e, toS); const mutual = shot('mutual');
  /* B. I still see him; he is turned away. Only HIS facing changed, and his ring must vanish. */
  face(s, toE); face(e, toE); const blind = shot('blind');
  /* C. Fire mode, him facing me: the sight ring stays, the candidacy ring goes. */
  face(s, toE); face(e, toS); s.slingArm = true; const armed = shot('armed'); s.slingArm = false;
  /* D. I turn away: he leaves my fog and must lose his ring entirely, seeing me or not. */
  face(s, toS); face(e, toS); const fogged = shot('fogged');

  return { mutual, blind, armed, fogged };
};

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors }) => {
  const r = await page.evaluate(`(${scenario.toString()})()`);
  assertNoPageErrors(errors);
  for (const k of ['mutual', 'blind', 'armed', 'fogged']) assert.equal(r[k].err, null, `${k}: drawWorld threw -- ${r[k].err}`);

  const AMBER = '"rgba(255,184,92,0.72)|solid"';

  /* The fog precondition. Without it every "he has a ring" assertion below is vacuous:
     an enemy that was never drawn also carries no ring, and the test would pass on a
     board that renders nothing at all. */
  assert.ok(r.mutual.vis && r.blind.vis && r.armed.vis, `A-C need him inside my fog -- mutual:${r.mutual.vis} blind:${r.blind.vis} armed:${r.armed.vis}`);

  assert.equal(r.mutual.sees, true, 'facing straight down the line at me, he must count as seeing me');
  assert.equal(r.mutual.ring, `[${AMBER}]`, `he sees me: one solid amber ring, got ${r.mutual.ring}`);

  /* THE INVERSION GUARD. My own facing is identical in A and B; only his changed.
     A ring driven off MY vis set instead of his would return the same string twice
     here and sail through every other assertion in this file. */
  assert.equal(r.blind.sees, false, 'turned away at four hexes, he must NOT see me');
  assert.equal(r.blind.ring, '[]', `he is unaware: bare body, no ring at all, got ${r.blind.ring}`);
  assert.notEqual(r.mutual.ring, r.blind.ring, 'the ring must change when HIS facing changes and mine does not');
  /* B and D both end in '[]', so they would collapse into one case without this: B is an enemy
     I CAN see who cannot see me (vis true), D is one I cannot see at all (vis false). The fog
     precondition above pins r.blind.vis true, which is what keeps this assertion non-vacuous. */

  /* Ian's carve-out, both halves. */
  assert.equal(r.armed.ring, `[${AMBER}]`, `FIRE armed: the sight ring is the one ring that stays, got ${r.armed.ring}`);
  assert.notEqual(r.mutual.cand, '[]', 'not armed, the .82 candidacy ring must be present -- otherwise the armed check below proves nothing');
  assert.equal(r.armed.cand, '[]', `FIRE armed: the .82 candidacy ring must still go dark, got ${r.armed.cand}`);

  assert.equal(r.fogged.vis, false, 'turned away from him, he must fall out of my fog');
  assert.equal(r.fogged.ring, '[]', `fogged enemy: no ring may betray his position, got ${r.fogged.ring}`);

  console.log('tb sight ring OK', JSON.stringify(r));
}))().catch((e) => { console.error(e); process.exit(1); });
