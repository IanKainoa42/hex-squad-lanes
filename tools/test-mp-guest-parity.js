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
   "the array is non-empty" but "the guest rebuilt the host's own offset,
   measured on a page with a deliberately different viewport".

   The second trap is the clock. t/t0 are host gnow(); without +clockOffset the
   mark is either already expired or centuries young, and in both cases it
   simply never draws -- which reads exactly like the sync not landing at all.

   The third is audio dedupe. Cues are keyed on identity, never a time
   watermark: clockOffset is recomputed every snapshot, so a high-water mark
   re-fires everything it drifts past. Re-applying the same snapshot must be
   silent.

   THE FIXTURE IS STAMPED, NOT WAITED FOR (2026-09-01). This used to sit on a
   90s waitForFunction for hitFx AND coreKillFx AND a ring plateFx to all
   emerge from one AI-vs-AI match. newGame() rerolls the map every run and
   nothing here is seeded, so whether a given 90 seconds produced a core kill
   was a coin toss and the test timed out on the boards that didn't. Same call
   as test-mp-guest-identity.js: this is about the WIRE, so the wire's payload
   is placed deliberately -- through the game's own hfa()/boom() producers, at
   offsets a real ray genuinely produces -- instead of being fished for.

   AND THE GEOMETRY CHECK IS AN EQUALITY, NOT A PROXIMITY (same date). It used
   to assert every mark landed within 1.8*HEXR of its own hex centre, which is
   not a property the data has: hfa() anchors an impact to the VICTIM'S hex
   while x/y is the interpolated point along the ray, and a measured live round
   sat 2.598 hex radii out -- on the host as well as the guest. That assertion
   was failing honest data. What actually matters is that the guest reproduces
   the host's own hex-relative offset on a board with a different HEXR and
   different centres, so that is what is asserted now, to the wire's own
   3-decimal precision. It is strictly stronger: copying the host's absolute
   pixel passed the old 1.8 test whenever the two boards happened to line up,
   and cannot pass this one at all. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

const SILENCE = `TUNE.musicVol=0;TUNE.sfxVol=0;TUNE.voiceVol=0;`;   /* standing rule: silence any scripted run */

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors, url }) => {
  /* ---- HOST: a real match for a real board, then a deliberately placed payload ---- */
  await page.evaluate(`(()=>{${SILENCE}
    settings.format='3v3';settings.squad='balanced';settings.objective='tdm';settings.mode='march';settings.walls='sparse';
    settings.seats=[true,true,true,true,true,true];
    mp.active=false;mp.isHost=true;mp.myTeam=0;
    newGame();cullLobbyDummies();setScreen('battle');rt.phase='combat';rt.running=true;
  })()`);
  /* the only emergent thing needed is two live bodies on opposing teams to hang the fixture on */
  await page.waitForFunction('units.filter(u=>u.alive&&!u.dummy).length>=2&&new Set(units.filter(u=>u.alive&&!u.dummy).map(u=>u.team)).size>=2', null, { timeout: 60000 });

  const host = await page.evaluate(`(()=>{
    rt.running=false;
    /* PUSH THIS PAGE'S VIRTUAL CLOCK FIVE MINUTES AHEAD, before anything is stamped.
       The clock rebase is half of what this test covers, and it can only be tested
       against a page that genuinely disagrees: a real guest joins a host that has
       been up for minutes, so every host timestamp lands far in the guest's PAST and
       an un-rebased age goes hugely negative. This used to come for free from the 90s
       waitForFunction; stamping the fixture removed the wait and quietly took the gap
       down to ~300ms with it, at which point hitAlive/ckAlive/pfAlive all passed no
       matter what mpApply did. Five minutes, set deliberately, is the fixture. */
    GT+=300000;
    const live=units.filter(u=>u.alive&&!u.dummy);
    const v=live[0],vi=units.indexOf(v),sh=live.find(u=>u.team!==v.team),shi=units.indexOf(sh);
    const vc=centers[v.hex],now=gnow();
    hitFx.length=0;plateFx.length=0;coreKillFx.length=0;booms.length=0;_boomed.clear();

    /* THREE IMPACT MARKS, spanning the offsets hfa() actually emits.
       (1) off-centre inside the cell, the ordinary interpolated-ray case;
       (2) far outside it -- a measured live round anchored to a victim's hex
           sat 2.598 hex radii away, so the wire has to carry that faithfully
           and any proximity-shaped assertion is simply wrong about the data;
       (3) dead on a hex centre, the wall-impact form (ox/oy hand-set to 0). */
    const p1={x:vc.x+HEXR*.63,y:vc.y-HEXR*.41},p2={x:vc.x+HEXR*2.35,y:vc.y+HEXR*.9};
    hitFx.push({x:p1.x,y:p1.y,t:now,hit:true,col:COLORS[sh.team].c,dmg:1,mine:false,vt:v.team,...hfa(v.hex,p1.x,p1.y)});
    hitFx.push({x:p2.x,y:p2.y,t:now-40,hit:false,col:COLORS[sh.team].c,dmg:0,vt:-1,...hfa(v.hex,p2.x,p2.y)});
    const wc=centers[sh.hex];
    hitFx.push({x:wc.x,y:wc.y,t:now-80,hit:false,wall:1,col:COLORS[v.team].c,dmg:0,h:sh.hex,ox:0,oy:0});

    /* a shattered ring plate, frags pre-rolled exactly as the shatter branch rolls them */
    const frags=[];for(let g=0;g<3;g++)frags.push({o:(g-1)*RING_HALFW*.62,w:RING_HALFW*.34,v:.55+g*.2,sp:(g-1)*1.1,dr:(g-1)*.2});
    plateFx.push({vi,ring:true,ang:.7,t0:now,frags,col:COLORS[v.team].c});
    plateFx.push({vi,rel:3,inner:true,t0:now-30});   /* and a legacy non-ring chip, so both shapes cross the wire */

    coreKillFx.push({h:v.hex,fh:sh.hex,x:vc.x,y:vc.y,fromX:wc.x,fromY:wc.y,facet:3,cored:true,t0:now,col:COLORS[sh.team].c});
    boom(v.hex);boom(sh.hex);

    /* SUPPRESSION BURN-DOWN. The reactor's PIN bloom fades across SUPPRESS_DUR:
       sp = 1 - supActiveMs/SUPPRESS_DUR, and its alpha is (.3+.5*sp). That field
       never crossed the wire, so on a guest it read undefined, 1-(undefined/DUR)
       clamped to sp=1, and the core sat pinned at its OPENING brightness for the
       whole ten seconds instead of burning down -- a stuck bright disc that only
       ever appeared on the guest. Stamped near the end of the burn so a guest
       that merely defaults the field is off by 0.9, not by a rounding error. */
    sh.suppressing=true;sh.supActiveMs=Math.round(SUPPRESS_DUR*.9);sh.rgHold=true;   /* SUPPRESS_DUR is 10000*PACE, not a constant -- take the fraction, never a magic millisecond */

    const snap=mpSnap();
    /* BinaryPack kills the whole connection on a raw Infinity or undefined and
       JSON.stringify hides both (null / key dropped), so walk the real object. */
    const bad=[];(function walk(v2,p){
      if(v2===undefined){bad.push(p+' = undefined');return;}
      if(typeof v2==='number'&&!isFinite(v2)){bad.push(p+' = '+v2);return;}
      if(Array.isArray(v2)){v2.forEach((x,i)=>walk(x,p+'['+i+']'));return;}
      if(v2&&typeof v2==='object'){for(const k in v2)walk(v2[k],p+'.'+k);}
    })(snap,'snap');
    /* the host's OWN measurement of where each mark sits relative to its anchor, in its own
       HEXR units -- this is the number the guest has to reproduce on a different board, and
       it is measured off hitFx rather than recomputed from the wire so the two are independent */
    const hrel=hitFx.map(m=>{const c=centers[m.h];return c?[(m.x-c.x)/HEXR,(m.y-c.y)/HEXR]:null;});
    const supSp=Math.max(0,Math.min(1,1-(sh.supActiveMs/SUPPRESS_DUR)));
    return{snap,bad,HEXR,nCenters:centers.length,hrel,vi,victimHex:v.hex,
      supUid:sh._uid,supMs:sh.supActiveMs,supSp,SUPPRESS_DUR,
      hitN:hitFx.length,ckN:coreKillFx.length,pfN:plateFx.length,bmN:booms.length,
      c0:centers[0]?{x:centers[0].x,y:centers[0].y}:null};
  })()`);

  assert.deepEqual(host.bad, [], 'mpSnap must carry no Infinity/undefined -- BinaryPack throws and MP dies silently');
  assert.ok(host.snap.ifx && host.snap.ifx.length, 'hitFx must ride the snapshot');
  assert.ok(host.snap.ckfx && host.snap.ckfx.length, 'coreKillFx must ride the snapshot');
  assert.ok(host.hrel.every(r => r), 'fixture is broken -- every stamped mark must resolve its own anchor hex on the host');
  assert.ok(host.hrel.some(r => Math.hypot(r[0], r[1]) > 1.8),
    'fixture is broken -- at least one mark must sit well outside its anchor hex, which is the case a proximity check got wrong');
  /* hfa() returns h:-1 when the anchor hex has no centre, and Number.isInteger(-1) is true --
     so the old gate waved an unanchored mark through here and let it fail on the guest, where
     centers[-1] is undefined. An index that names no hex is a defect at the SOURCE. */
  for (const m of host.snap.ifx)
    assert.ok(Number.isInteger(m.h) && m.h >= 0 && m.h < host.nCenters,
      `every impact mark needs a real anchor hex, got h=${m.h} against ${host.nCenters} hexes`);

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

  const applied = await guest.evaluate(([snap, __supUid]) => {
    window.__cues.length = 0;
    const geoBefore = _geoGen;   /* the lattice generation: layout() bumps it, and every mark below is measured against centers[] */
    mpApply(snap);
    const geoAfter = _geoGen;
    /* OUR measurement of the same offsets, on our own board */
    const rel = hitFx.map(m => { const c = centers[m.h]; return c ? [(m.x - c.x) / HEXR, (m.y - c.y) / HEXR] : null; });
    const now = gnow();
    return {
      HEXR, c0: centers[0] ? { x: centers[0].x, y: centers[0].y } : null, geoBefore, geoAfter,
      hitN: hitFx.length, ckN: coreKillFx.length, pfN: plateFx.length, bmN: booms.length,
      rel, anchored: hitFx.every(m => !!centers[m.h]),
      ckExact: coreKillFx.every(p => centers[p.h] && p.x === centers[p.h].x && p.y === centers[p.h].y),
      bmSeed: booms.every(b => b.seed === (b.h % 7) + 1),
      clockGap: Math.round(gnow() - snap.now),   /* the two pages load minutes apart, so this is the thing +clockOffset has to cancel; without asserting it is large the three *Alive checks below can all pass by coincidence */
      hitAlive: hitFx.every(m => now - m.t < 900 && now - m.t > -900),
      ckAlive: coreKillFx.every(p => now - p.t0 < 700 && now - p.t0 > -700),
      pfAlive: plateFx.every(p => now - p.t0 < 720 && now - p.t0 > -720),
      fragsOk: plateFx.filter(p => p.ring).every(p => Array.isArray(p.frags) && p.frags.every(g => typeof g.o === 'number' && typeof g.dr === 'number')),
      feedN: eventLog.length,
      sup: (() => {
        const u = units.find(x => x._uid === __supUid);
        if (!u) return null;
        const sp = Math.max(0, Math.min(1, 1 - ((u.supActiveMs || 0) / SUPPRESS_DUR)));
        return { on: !!u.suppressing, ms: u.supActiveMs, hold: !!u.rgHold, sp, alpha: .3 + .5 * sp };
      })(),
      cues: window.__cues.slice()
    };
  }, [host.snap, host.supUid]);

  const replay = await guest.evaluate(snap => { window.__cues.length = 0; mpApply(snap); return window.__cues.slice(); }, host.snap);

  await guest.close();
  await gctx.close();
  assertNoPageErrors(errors);
  assertNoPageErrors(gerr);

  /* the whole point: the two pages really do disagree about the board */
  assert.notEqual(Math.round(host.HEXR * 100), Math.round(applied.HEXR * 100),
    'fixture is broken -- the two viewports must produce different HEXR or nothing is being tested');
  /* and the guest board must not have MOVED under the measurement: adaptCanvasResolution ->
     layout() rebuilds every centre, and hitFx holds absolute pixels resolved once inside
     mpApply, so a lattice bump mid-apply would strand them against the centres we compare to */
  assert.equal(applied.geoAfter, applied.geoBefore,
    'fixture is broken -- the guest lattice was rebuilt during mpApply, so these marks are being measured against centres they were never resolved from');

  assert.equal(applied.hitN, host.snap.ifx.length, 'guest must rebuild every impact mark');
  assert.equal(applied.ckN, host.snap.ckfx.length, 'guest must rebuild every core-kill streak');
  assert.ok(applied.anchored, 'every impact mark must resolve its anchor hex on the guest board');
  /* THE GEOMETRY ASSERTION: same offset, different board. 0.01 HEXR is the wire's own
     3-decimal rounding of ox/oy plus float slop -- nothing looser. */
  for (let i = 0; i < host.hrel.length; i++) {
    const h = host.hrel[i], g = applied.rel[i];
    assert.ok(g, `impact mark ${i} lost its anchor on the guest`);
    const dx = Math.abs(h[0] - g[0]), dy = Math.abs(h[1] - g[1]);
    assert.ok(dx < 0.01 && dy < 0.01,
      `impact mark ${i} must land at the host's own hex-relative offset, not at the host pixel: host (${h[0].toFixed(3)}, ${h[1].toFixed(3)}) vs guest (${g[0].toFixed(3)}, ${g[1].toFixed(3)}) in HEXR units`);
  }
  assert.ok(applied.ckExact, 'core-kill streaks are hex centres and must rebuild exactly');
  assert.ok(applied.bmSeed, 'boom seed is a function of the hex and must survive the wire');
  assert.ok(Math.abs(applied.clockGap) > 1000,
    `fixture is broken -- the two pages must genuinely disagree about gnow() or the three lifetime checks below prove nothing (gap ${applied.clockGap}ms)`);
  assert.ok(applied.hitAlive, 'hitFx lifetimes must be rebased onto the guest clock');
  assert.ok(applied.ckAlive, 'coreKillFx t0 must be rebased onto the guest clock');
  assert.ok(applied.pfN > 0, 'plate breaks must ride the snapshot');
  assert.ok(applied.pfAlive,
    'plateFx t0 must be rebased onto the guest clock -- the shatter fills PURE WHITE at .98 alpha for its first 90ms, so a raw host stamp on a guest running behind pins age negative and leaves a solid white disc that never expires');
  assert.ok(applied.fragsOk, 'shatter splinters must rebuild as objects, not raw tuples');
  assert.ok(applied.sup, 'the suppressing trooper vanished on the guest');
  assert.ok(applied.sup.on, 'a suppressing trooper must still be suppressing on the guest');
  assert.equal(applied.sup.ms, host.supMs, 'supActiveMs must ride the wire -- without it the PIN bloom never burns down and the core sits pinned white-bright for the full SUPPRESS_DUR');
  assert.ok(Math.abs(applied.sup.sp - host.supSp) < 1e-9,
    `the guest must compute the host's own bloom phase: host sp ${host.supSp.toFixed(3)} vs guest ${applied.sup.sp.toFixed(3)}`);
  assert.ok(applied.sup.alpha < .4,
    `a bloom 90% through its burn must be nearly out, not at its opening alpha (got ${applied.sup.alpha.toFixed(3)} at ${host.supMs}ms of ${Math.round(host.SUPPRESS_DUR)}ms; a defaulted supActiveMs gives .800 for the whole burn)`);
  assert.ok(applied.sup.hold, 'rgHold must ride the wire too -- it sits above suppress in the same core-light priority chain');
  assert.ok(applied.cues.length > 0, 'a guest must hear the fight');
  assert.deepEqual(replay, [], 're-applying the same snapshot must be silent (identity dedupe, not a time watermark)');

  const far = host.hrel.reduce((m, r) => Math.max(m, Math.hypot(r[0], r[1])), 0);
  console.log(`PASS mp guest parity — host HEXR ${host.HEXR.toFixed(2)} vs guest ${applied.HEXR.toFixed(2)} · ` +
    `${applied.hitN} impacts (furthest ${far.toFixed(2)} hex radii off its anchor), ${applied.ckN} core streaks, ${applied.pfN} plates, ${applied.bmN} booms rebuilt at the host's own offsets · ` +
    `${applied.cues.length} audio cues fired, 0 on replay · feed ${applied.feedN} lines · no Infinity on the wire`);
}))().catch(e => { console.error(e); process.exit(1); });
