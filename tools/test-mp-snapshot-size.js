#!/usr/bin/env node
/* WIRE-FORMAT REGRESSION for the zomboids guest-lag payload (Ian, 2026-09-01:
   "Zomboids gameplay online for guest is glitchy and slow"). The glitchy half was
   body identity, fixed in 864b8ed; this guards the SLOW half.

   Measured on a 120s zomboids host run at MP_TICK_MS=90 (11.1Hz): ~225 KB/s at
   wave 8. Two constant, avoidable payers:

     1. DEAD HORDE BODIES. 14 of 20 wire units were dead horde, ~790 B each, 11x
        a second -- for bodies the guest discards in every loop it owns (draw,
        sim and the _occ index all gate on u.alive; there is no corpse rendering
        and no deathT in this game). They now ship SLIM.
     2. cells. All 217 hexes rode every tick as a 7-tuple -- a CONSTANT ~4.2 KB
        regardless of board state, while walls only change on wall damage or a
        ring collapse. An all-default hex now ships as the scalar 0.

   The design rule both halves depend on, and the thing this file actually tests:
   SLIM ON THE WIRE, FULL SHAPE ON THE GUEST OBJECT. mpApply must expand every
   omitted key to a neutral value, because u.hp/u.maxHp and the per-frame facing
   ease run over units[] and go NaN in silence.

   Culling dead bodies from the array was rejected, and this test also pins that
   choice: u.focus, flag.carrier, raid carriers, shotFx.shooter/target, plateFx.vi,
   the index-keyed _aimPred map and tbSeen are all RAW INDICES into units[].
   Shrinking keeps every index valid; culling would silently retarget all of them.

   SCOPE IS HORDE-ONLY, DELIBERATELY. The wire predicate is `!u.alive && u.horde`,
   so a dead TROOPER in any other objective still ships the full record -- correct,
   because a trooper slot is a persistent identity a player selects, scores and
   respawns, while a horde slot is anonymous and recycled by zSeatUnit. The slim
   assertions below therefore only ever see horde bodies; a passing run is NOT
   evidence that all corpses ship slim. Widening the predicate needs its own
   coverage here first.

   Assertions are RELATIVE and STRUCTURAL on purpose -- newGame() rerolls the map
   per trial, so any absolute byte figure for cells is a wall-density lottery. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

const SILENCE = `TUNE.musicVol=0;TUNE.sfxVol=0;TUNE.voiceVol=0;`;   /* standing rule: silence any scripted run */
const DEAD_WANTED = 3;

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors, url }) => {

  await page.evaluate(`(()=>{${SILENCE}
    settings.format='3v3';settings.squad='balanced';settings.objective='zomboids';settings.mode='march';settings.walls='sparse';
    settings.seats=[true,true,true,true,true,true];
    mp.active=false;mp.isHost=true;mp.myTeam=0;
    newGame();cullLobbyDummies();setScreen('battle');rt.phase='combat';rt.running=true;
  })()`);
  await page.waitForFunction(`units.filter(u=>u.horde&&u.alive).length>=${DEAD_WANTED + 1}`, null, { timeout: 60000 });

  const host = await page.evaluate(`(()=>{
    rt.running=false;

    /* Kill horde bodies outright rather than waiting on emergent deaths: this test is
       about the WIRE SHAPE, not about whether a given stretch of combat killed enough. */
    const live=units.map((u,i)=>[u,i]).filter(([u])=>u.horde&&u.alive);
    for(let k=0;k<${DEAD_WANTED};k++)live[k][0].alive=false;
    const deadIdx=live.slice(0,${DEAD_WANTED}).map(([,i])=>i);

    /* Guarantee the cells assertions are not vacuous on a low-wall map roll: stamp one
       pristine wall and one damaged wall, so both the "0 means default" and the
       "a real wall round-trips intact" halves have something to bite on. */
    const open=cells.map((c,i)=>[c,i]).filter(([c])=>!c.wall).map(([,i])=>i);
    if(open.length<2)throw new Error('fixture: board has no open hexes');
    const wPristine=open[0],wHurt=open[1];
    setWall(wPristine);setWall(wHurt);
    cells[wHurt].dmg=2;if(cells[wHurt].wsh)cells[wHurt].wsh[0]=1;cells[wHurt].wcore=17;

    const snap=mpSnap();

    /* BinaryPack throws on a raw undefined/Infinity and kills MP silently; JSON.stringify hides both. */
    const bad=[];(function walk(v,p){
      if(v===undefined){bad.push(p+' = undefined');return;}
      if(typeof v==='number'&&!isFinite(v)){bad.push(p+' = '+v);return;}
      if(Array.isArray(v)){v.forEach((x,i)=>walk(x,p+'['+i+']'));return;}
      if(v&&typeof v==='object'){for(const k in v)walk(v[k],p+'.'+k);}
    })(snap,'snap');

    const bytes=v=>JSON.stringify(v).length;   /* BinaryPack is not reachable as a global here; JSON length is a fine proxy once every assertion is relative */
    const deadRecs=snap.units.filter(a=>a.hd&&!a.alive);
    const liveRecs=snap.units.filter(a=>a.alive);

    /* LOSSLESSNESS: the scalar 0 must mean "this hex is all-default" and nothing else,
       and a wall's seven fields must survive the trip byte-for-byte. */
    const cellMismatch=[];
    snap.cells.forEach((a,i)=>{
      const c=cells[i],flat=!c.wall&&!c.wtype&&!c.dmg&&!c.hard;
      if(a===0){ if(!flat)cellMismatch.push('hex '+i+' shipped 0 but is not default'); return; }
      if(flat)cellMismatch.push('hex '+i+' is default but shipped a tuple');
      if((!!a[0])!==!!c.wall||(a[1]||0)!==(c.wtype||0)||(a[2]||0)!==(c.dmg||0)||(!!a[3])!==!!c.hard
         ||a[4]!==wallPackLo(c)||a[5]!==wallPackHi(c)||a[6]!==(c.wcore|0))cellMismatch.push('hex '+i+' round-trip differs');
    });

    return{snap,bad,deadIdx,cellMismatch,
      nDead:deadRecs.length,nLive:liveRecs.length,
      deadKeyCounts:deadRecs.map(a=>Object.keys(a).length),
      deadBytes:deadRecs.length?Math.max(...deadRecs.map(bytes)):0,
      liveBytes:liveRecs.length?Math.min(...liveRecs.map(bytes)):0,
      cellsBytes:bytes(snap.cells),
      denseCellsBytes:bytes(cells.map(c=>[c.wall?1:0,c.wtype||0,c.dmg||0,c.hard?1:0,wallPackLo(c),wallPackHi(c),c.wcore|0])),
      nZeroCells:snap.cells.filter(a=>a===0).length,nCells:snap.cells.length,
      roster:snap.units.map(a=>[a.uid,a.team,a.hex,a.alive?1:0,a.hd?1:0])};
  })()`);

  assert.deepEqual(host.bad, [], 'mpSnap must carry no Infinity/undefined -- BinaryPack throws and MP dies silently');
  assert.deepEqual(host.cellMismatch, [], 'sparse cells must be LOSSLESS: 0 exactly when the hex is all-default, every wall round-tripping intact');
  assert.equal(host.nDead, DEAD_WANTED, 'fixture is broken -- the host must be shipping dead horde records');
  assert.ok(host.nLive > 0, 'fixture is broken -- the host must also be shipping live records to compare against');

  /* the shrink itself */
  for (const n of host.deadKeyCounts) {
    assert.ok(n <= 7, `a dead horde body must ship a SLIM record -- found one with ${n} keys, so the ~790 B/tick/corpse this exists to remove is back`);
  }
  assert.ok(host.deadBytes * 6 < host.liveBytes,
    `a dead horde record (${host.deadBytes} B) must be far smaller than a live one (${host.liveBytes} B) -- at wave 8 most of the roster is corpses`);
  assert.ok(host.nZeroCells > host.nCells * 0.5,
    `most hexes hold no wall, so most must ship as the scalar 0 (${host.nZeroCells}/${host.nCells})`);
  assert.ok(host.cellsBytes < host.denseCellsBytes * 0.6,
    `sparse cells must cut the constant per-tick board cost (${host.cellsBytes} B vs ${host.denseCellsBytes} B dense)`);

  /* SELF-SUFFICIENCY. The join path sends a single mpSnap() to a brand-new peer
     ({t:'assign',...,snap}), so a snapshot may never depend on one the peer never saw. */
  assert.ok(host.snap.cells.length === host.nCells && host.snap.units.length === host.roster.length,
    'every snapshot must still describe the WHOLE board and roster -- the join path hands one snapshot to a peer with no history');

  /* ---- GUEST: different viewport, and it must RENDER the slim corpses ---- */
  const gctx = await page.context().browser().newContext({ viewport: { width: 620, height: 1180 } });
  const guest = await gctx.newPage();
  const gerr = [];
  guest.on('console', m => { if (m.type() === 'error') gerr.push(`console: ${m.text()}`); });
  guest.on('pageerror', e => gerr.push(`page: ${e.message}`));
  await guest.goto(url, { waitUntil: 'load' });
  await guest.evaluate(`(()=>{${SILENCE}
    settings.format='3v3';settings.squad='balanced';settings.objective='zomboids';settings.mode='march';settings.walls='sparse';
    settings.seats=[true,true,true,true,true,true];
    newGame();cullLobbyDummies();setScreen('battle');rt.phase='combat';rt.running=false;
    mp.active=true;mp.isHost=false;mp.myTeam=1;
  })()`);

  const applied = await guest.evaluate(async ([snap, deadIdx]) => {
    mpApply(snap);
    /* A guest that RENDERS a roster of slim corpses without a page error is the
       cheapest available proof the expansion is complete -- neither existing MP test
       draws, and this is what catches the NaN class an eyeball survey cannot. */
    draw();
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    draw();

    const nan = [];
    units.forEach((u, i) => {
      for (const k in u) {
        const v = u[k];
        if (v === undefined && k !== '_visHex' && k !== 'tbSeen') nan.push(`units[${i}].${k} = undefined`);
        if (typeof v === 'number' && !isFinite(v)) nan.push(`units[${i}].${k} = ${v}`);
      }
    });
    return {
      HEXR, nan,
      roster: units.map(u => [u._uid, u.team, u.hex, u.alive ? 1 : 0, u.horde ? 1 : 0]),
      corpses: deadIdx.map(i => {
        const u = units[i];
        return { hp: u.hp, maxHp: u.maxHp, face: u.faceAngle, facing: u.facing, state: u.state,
                 order: Array.isArray(u.order) ? u.order.length : null, seen: u.seen instanceof Set,
                 alive: u.alive, horde: u.horde, hex: u.hex, team: u.team, type: u.type };
      }),
      nWall: cells.filter(c => c.wall).length
    };
  }, [host.snap, host.deadIdx]);

  await guest.close();
  await gctx.close();
  assertNoPageErrors(errors);
  assertNoPageErrors(gerr);

  assert.deepEqual(applied.nan, [],
    'the guest expansion must leave NO undefined and NO NaN on any unit -- u.hp/u.maxHp and the facing ease run over units[] and corrupt in silence');

  /* PER-INDEX PARITY is the invariant that makes shrinking safe where culling is not:
     every raw index on the wire (focus, flag.carrier, raid carriers, shotFx, _aimPred)
     must still land on the same body it named on the host. */
  assert.deepEqual(applied.roster, host.roster,
    'the guest roster must match the host SLOT FOR SLOT -- every wire index (focus, flag.carrier, shotFx.shooter, _aimPred keys) is a raw units[] index and a shifted array retargets all of them');

  for (const c of applied.corpses) {
    assert.equal(c.alive, false, 'a slim record must expand to a DEAD body');
    assert.equal(c.horde, true, 'and keep its horde identity, or the guest will treat a zomboid corpse as a trooper');
    assert.ok(Number.isFinite(c.hp) && Number.isFinite(c.maxHp) && c.maxHp > 0, 'hp/maxHp must be finite with a non-zero maxHp -- u.hp/u.maxHp is a ratio and 0/0 is NaN');
    assert.ok(Number.isFinite(c.face) && Number.isFinite(c.facing), 'faceAngle/facing must be finite -- the per-frame ease in loop() poisons them otherwise');
    assert.ok(typeof c.state === 'string' && c.state, 'state must expand to a real string');
    assert.equal(c.order, 0, 'order must expand to a real empty array, never undefined');
    assert.equal(c.seen, true, 'seen must expand to a Set -- coverInfo reads .size');
    assert.ok(Number.isFinite(c.hex) && Number.isFinite(c.team) && c.type != null, 'a slim record still carries team/type/hex');
  }

  assert.equal(applied.nWall, host.snap.cells.filter(a => a !== 0).length,
    'the guest must rebuild exactly the walls the host sent -- a dropped wall is an invisible one on a guest');
  assert.ok(applied.nWall >= 2, 'fixture is broken -- the board must carry walls or the cells round-trip proves nothing');

  const saved = host.denseCellsBytes - host.cellsBytes;
  console.log(`PASS mp snapshot size — ${host.nDead} dead horde bodies ship slim ` +
    `(${host.deadBytes} B vs ${host.liveBytes} B live, ${host.deadKeyCounts[0]} keys) · ` +
    `cells ${host.nZeroCells}/${host.nCells} hexes as scalar 0, ${host.cellsBytes} B vs ${host.denseCellsBytes} B dense (−${saved} B/tick) · ` +
    `guest rebuilt the roster slot-for-slot and rendered it clean at HEXR ${Math.round(applied.HEXR)}`);
}))().catch(e => { console.error(e); process.exit(1); });
