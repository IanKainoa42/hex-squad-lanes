#!/usr/bin/env node
/* Regression for the MP guest impact-FX gap (2026-08-30).

   Four FX streams -- hitFx, plateFx, coreKillFx, booms -- only ever existed on
   the host, because updateSim bails on line one for a joiner. A guest therefore
   watched rounds arrive on a board where nothing broke, flashed or made a
   sound. They now ride mpSnap.

   The trap this test exists for is geometry. The guest lays its board out from
   its OWN aspect ratio, so HEXR and every centers[] entry differ from the
   host's; a world pixel copied across the wire lands nowhere near the shooter
   ("the bullets are still out in space, like they're not attached to his
   person"). So the wire form is hex-relative and the assertion here is not
   "the array is non-empty" but "the mark landed on the right hex, measured on a
   page with a deliberately different viewport".

   The second trap is the clock. t/t0 are host gnow(); without +clockOffset the
   mark is either already expired or centuries young, and in both cases it
   simply never draws -- which reads exactly like the sync not landing at all.

   The third is audio dedupe. Cues are keyed on identity, never a time
   watermark: clockOffset is recomputed every snapshot, so a high-water mark
   re-fires everything it drifts past. Re-applying the same snapshot must be
   silent. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

const SILENCE = `TUNE.musicVol=0;TUNE.sfxVol=0;TUNE.voiceVol=0;`;   /* standing rule: silence any scripted run */

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors, url }) => {
  /* ---- HOST: run a real all-AI match until the impact streams have content ---- */
  await page.evaluate(`(()=>{${SILENCE}
    settings.format='3v3';settings.squad='balanced';settings.objective='tdm';settings.mode='march';settings.walls='sparse';
    settings.seats=[true,true,true,true,true,true];
    mp.active=false;mp.isHost=true;mp.myTeam=0;
    newGame();cullLobbyDummies();setScreen('battle');rt.phase='combat';rt.running=true;
  })()`);
  await page.waitForFunction('hitFx.length>0&&coreKillFx.length>0&&plateFx.some(p=>p.ring)', null, { timeout: 90000 });

  const host = await page.evaluate(`(()=>{
    rt.running=false;
    const snap=mpSnap();
    /* BinaryPack kills the whole connection on a raw Infinity or undefined and
       JSON.stringify hides both (null / key dropped), so walk the real object. */
    const bad=[];(function walk(v,p){
      if(v===undefined){bad.push(p+' = undefined');return;}
      if(typeof v==='number'&&!isFinite(v)){bad.push(p+' = '+v);return;}
      if(Array.isArray(v)){v.forEach((x,i)=>walk(x,p+'['+i+']'));return;}
      if(v&&typeof v==='object'){for(const k in v)walk(v[k],p+'.'+k);}
    })(snap,'snap');
    return{snap,bad,HEXR,hitN:hitFx.length,ckN:coreKillFx.length,pfN:plateFx.length,bmN:booms.length,
      c0:centers[0]?{x:centers[0].x,y:centers[0].y}:null};
  })()`);

  assert.deepEqual(host.bad, [], 'mpSnap must carry no Infinity/undefined -- BinaryPack throws and MP dies silently');
  assert.ok(host.snap.ifx && host.snap.ifx.length, 'hitFx must ride the snapshot');
  assert.ok(host.snap.ckfx && host.snap.ckfx.length, 'coreKillFx must ride the snapshot');
  for (const m of host.snap.ifx) assert.ok(Number.isInteger(m.h), 'every impact mark needs its anchor hex');

  /* ---- GUEST: a deliberately different viewport, so HEXR and centers[] differ ---- */
  const gctx = await page.context().browser().newContext({ viewport: { width: 620, height: 1180 } });
  const guest = await gctx.newPage();
  const gerr = [];
  guest.on('console', m => { if (m.type() === 'error') gerr.push(`console: ${m.text()}`); });
  guest.on('pageerror', e => gerr.push(`page: ${e.message}`));
  await guest.goto(url, { waitUntil: 'load' });

  await guest.evaluate(`(()=>{${SILENCE}
    settings.format='3v3';settings.squad='balanced';settings.objective='tdm';settings.mode='march';settings.walls='sparse';
    settings.seats=[true,true,true,true,true,true];
    newGame();cullLobbyDummies();setScreen('battle');rt.phase='combat';rt.running=false;
    mp.active=true;mp.isHost=false;mp.myTeam=1;
    window.__cues=[];
    for(const fn of ['playOutcomeSfx','playTrooperSfx','playVoice'])
      window[fn]=((n)=>(...a)=>window.__cues.push(n+':'+a[0]))(fn);
  })()`);

  const applied = await guest.evaluate(snap => {
    window.__cues.length = 0;
    mpApply(snap);
    /* EXACT, NOT WITHIN-A-TOLERANCE. This used to be "within 1.8 * HEXR of the hex
       centre", which conflates the property under test (did the guest anchor the mark
       on its own hex?) with a property of the SIM (how far from the centre a legitimate
       impact point sits). In march mode the impact point is solved against a unit's
       INTERPOLATED render position, which diverges ~1.5 HEXR from centers[u.hex]
       mid-move; measured over 151 real marks the spread ran p50 0.29, p95 0.93, max
       1.84 -- so about 1 snapshot in 8 carried a perfectly correct mark that tripped
       the tolerance. The reconstruction formula has no such window: rebuilt x must be
       exactly the guest's own hex centre plus the wire offset in the guest's own HEXR.
       That is strictly stronger than any tolerance and a host pixel cannot satisfy it. */
    const rebuilt = (fxa, wire) => fxa.every((m, i) => {
      const w = wire[i]; if (!w) return false;
      const c = centers[w.h]; if (!c) return false;
      return m.h === w.h && m.x === c.x + (w.ox || 0) * HEXR && m.y === c.y + (w.oy || 0) * HEXR;
    });
    const now = gnow();
    return {
      HEXR, c0: centers[0] ? { x: centers[0].x, y: centers[0].y } : null,
      hitN: hitFx.length, ckN: coreKillFx.length, pfN: plateFx.length, bmN: booms.length,
      hitExact: rebuilt(hitFx, snap.ifx || []),
      hitAnchored: (snap.ifx || []).every(w => !!centers[w.h]),
      hitOffsetMax: Math.max(0, ...(snap.ifx || []).map(w => Math.abs(w.ox || 0) + Math.abs(w.oy || 0))),
      ckExact: coreKillFx.every(p => centers[p.h] && p.x === centers[p.h].x && p.y === centers[p.h].y),
      bmSeed: booms.every(b => b.seed === (b.h % 7) + 1),
      hitAlive: hitFx.every(m => now - m.t < 900 && now - m.t > -900),
      ckAlive: coreKillFx.every(p => now - p.t0 < 700 && now - p.t0 > -700),
      fragsOk: plateFx.filter(p => p.ring).every(p => Array.isArray(p.frags) && p.frags.every(g => typeof g.o === 'number' && typeof g.dr === 'number')),
      feedN: eventLog.length,
      cues: window.__cues.slice()
    };
  }, host.snap);

  const replay = await guest.evaluate(snap => { window.__cues.length = 0; mpApply(snap); return window.__cues.slice(); }, host.snap);

  /* ---- CONSTRUCTED FIXTURE: the geometry claim, proved on marks we chose ----
     The live match above is what proves the streams ride the wire, that the clock
     rebases and that the cues fire, and it is worth keeping for that. It is a poor
     witness for the GEOMETRY though: which offsets a 90-second AI brawl happens to
     produce is a roll of the dice, and a snapshot that caught only wall and arrival
     marks (ox/oy both 0) would satisfy the reconstruction formula without testing
     anything at all. So the offsets are built here instead -- including 2.4 and 2.6
     HEXR, past the tolerance this assertion used to carry, which is precisely the
     legitimate mark that was failing the smoke tier about 1 run in 8. */
  const built = await page.evaluate(() => {
    const hexes = [hexAt(0, 0), hexAt(2, -1), hexAt(-3, 1), hexAt(1, 3), hexAt(-2, -2), hexAt(3, 2)]
      .filter(h => h >= 0 && centers[h]);
    const offs = [[0, 0], [0.4, -0.9], [-2.4, 1.7], [2.4, 0], [0, -2.6], [1.25, 1.25]];
    const t0 = gnow();
    hitFx.length = 0;
    hexes.forEach((h, i) => {
      const c = centers[h], o = offs[i % offs.length];
      hitFx.push({ x: c.x + o[0] * HEXR, y: c.y + o[1] * HEXR, t: t0 - i * 7, hit: true,
        col: '#fff', dmg: i + 1, wall: false, defl: false, dodged: false, h, ox: o[0], oy: o[1], vt: 1 });
    });
    return { snap: mpSnap(), n: hexes.length };
  });
  assert.ok(built.n >= 6, `the constructed fixture needs six real hexes, found ${built.n}`);
  assert.equal(built.snap.ifx.length, built.n, 'the constructed impact marks did not all reach the wire');

  const rebuilt = await guest.evaluate(snap => {
    mpApply(snap);
    const off = (m, i) => { const c = centers[snap.ifx[i].h]; return c ? Math.hypot(m.x - c.x, m.y - c.y) / HEXR : -1; };
    return {
      n: hitFx.length,
      exact: hitFx.every((m, i) => {
        const w = snap.ifx[i], c = centers[w.h];
        return !!c && m.h === w.h && m.x === c.x + w.ox * HEXR && m.y === c.y + w.oy * HEXR;
      }),
      maxOff: Math.max(...hitFx.map(off)),
      distinctHexes: new Set(hitFx.map(m => m.h)).size
    };
  }, built.snap);

  await guest.close();
  await gctx.close();
  assertNoPageErrors(errors);
  assertNoPageErrors(gerr);

  /* the whole point: the two pages really do disagree about the board */
  assert.notEqual(Math.round(host.HEXR * 100), Math.round(applied.HEXR * 100),
    'fixture is broken -- the two viewports must produce different HEXR or nothing is being tested');

  assert.equal(applied.hitN, host.snap.ifx.length, 'guest must rebuild every impact mark');
  assert.equal(applied.ckN, host.snap.ckfx.length, 'guest must rebuild every core-kill streak');
  assert.ok(applied.hitAnchored, 'every impact mark must name a hex the guest actually has -- h:-1 rebuilds at the origin');
  assert.ok(applied.hitExact, 'impact marks must rebuild exactly on their own hex, not at the host pixel');
  assert.ok(applied.ckExact, 'core-kill streaks are hex centres and must rebuild exactly');
  assert.ok(applied.bmSeed, 'boom seed is a function of the hex and must survive the wire');
  assert.ok(applied.hitAlive, 'hitFx lifetimes must be rebased onto the guest clock');
  assert.ok(applied.ckAlive, 'coreKillFx t0 must be rebased onto the guest clock');
  assert.ok(applied.pfN > 0, 'plate breaks must ride the snapshot');
  assert.ok(applied.fragsOk, 'shatter splinters must rebuild as objects, not raw tuples');
  assert.ok(applied.cues.length > 0, 'a guest must hear the fight');
  assert.deepEqual(replay, [], 're-applying the same snapshot must be silent (identity dedupe, not a time watermark)');

  /* the constructed set: every mark rebuilt exactly, and it really does contain the
     far-offset case -- without this the check could be passing on nothing but zeroes */
  assert.equal(rebuilt.n, built.n, 'guest must rebuild every constructed impact mark');
  assert.equal(rebuilt.distinctHexes, built.n, 'the constructed marks must sit on six distinct hexes');
  assert.ok(rebuilt.exact, 'constructed impact marks must rebuild exactly on the guest board');
  assert.ok(rebuilt.maxOff > 1.8,
    `the fixture must include a mark further than the old 1.8*HEXR tolerance, max was ${rebuilt.maxOff.toFixed(2)}`);

  console.log(`PASS mp guest parity — host HEXR ${host.HEXR.toFixed(2)} vs guest ${applied.HEXR.toFixed(2)} · ` +
    `${applied.hitN} impacts, ${applied.ckN} core streaks, ${applied.pfN} plates, ${applied.bmN} booms rebuilt on the guest board · ` +
    `${applied.cues.length} audio cues fired, 0 on replay · feed ${applied.feedN} lines · no Infinity on the wire · ` +
    `constructed ${rebuilt.n} marks rebuilt exactly, furthest ${rebuilt.maxOff.toFixed(2)} HEXR off centre (live max ${applied.hitOffsetMax.toFixed(2)})`);
}))().catch(e => { console.error(e); process.exit(1); });
