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
    const near = (fxa, lim) => fxa.every(m => {
      const c = centers[m.h]; if (!c) return false;
      return Math.hypot(m.x - c.x, m.y - c.y) <= lim * HEXR;
    });
    const now = gnow();
    return {
      HEXR, c0: centers[0] ? { x: centers[0].x, y: centers[0].y } : null,
      hitN: hitFx.length, ckN: coreKillFx.length, pfN: plateFx.length, bmN: booms.length,
      hitNear: near(hitFx, 1.8), ckExact: coreKillFx.every(p => centers[p.h] && p.x === centers[p.h].x && p.y === centers[p.h].y),
      bmSeed: booms.every(b => b.seed === (b.h % 7) + 1),
      hitAlive: hitFx.every(m => now - m.t < 900 && now - m.t > -900),
      ckAlive: coreKillFx.every(p => now - p.t0 < 700 && now - p.t0 > -700),
      fragsOk: plateFx.filter(p => p.ring).every(p => Array.isArray(p.frags) && p.frags.every(g => typeof g.o === 'number' && typeof g.dr === 'number')),
      feedN: eventLog.length,
      cues: window.__cues.slice()
    };
  }, host.snap);

  const replay = await guest.evaluate(snap => { window.__cues.length = 0; mpApply(snap); return window.__cues.slice(); }, host.snap);

  await guest.close();
  await gctx.close();
  assertNoPageErrors(errors);
  assertNoPageErrors(gerr);

  /* the whole point: the two pages really do disagree about the board */
  assert.notEqual(Math.round(host.HEXR * 100), Math.round(applied.HEXR * 100),
    'fixture is broken -- the two viewports must produce different HEXR or nothing is being tested');

  assert.equal(applied.hitN, host.snap.ifx.length, 'guest must rebuild every impact mark');
  assert.equal(applied.ckN, host.snap.ckfx.length, 'guest must rebuild every core-kill streak');
  assert.ok(applied.hitNear, 'impact marks must land on their own hex, not at the host pixel');
  assert.ok(applied.ckExact, 'core-kill streaks are hex centres and must rebuild exactly');
  assert.ok(applied.bmSeed, 'boom seed is a function of the hex and must survive the wire');
  assert.ok(applied.hitAlive, 'hitFx lifetimes must be rebased onto the guest clock');
  assert.ok(applied.ckAlive, 'coreKillFx t0 must be rebased onto the guest clock');
  assert.ok(applied.pfN > 0, 'plate breaks must ride the snapshot');
  assert.ok(applied.fragsOk, 'shatter splinters must rebuild as objects, not raw tuples');
  assert.ok(applied.cues.length > 0, 'a guest must hear the fight');
  assert.deepEqual(replay, [], 're-applying the same snapshot must be silent (identity dedupe, not a time watermark)');

  console.log(`PASS mp guest parity — host HEXR ${host.HEXR.toFixed(2)} vs guest ${applied.HEXR.toFixed(2)} · ` +
    `${applied.hitN} impacts, ${applied.ckN} core streaks, ${applied.pfN} plates, ${applied.bmN} booms rebuilt on the guest board · ` +
    `${applied.cues.length} audio cues fired, 0 on replay · feed ${applied.feedN} lines · no Infinity on the wire`);
}))().catch(e => { console.error(e); process.exit(1); });
