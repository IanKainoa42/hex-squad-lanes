#!/usr/bin/env node
/* Regression for three guest-side MP defects reported 2026-09-01.

   1. BODY IDENTITY. mpApply carried every client-only render field (_vis,
      _visHold, _visHex, faceAngle, aimA, slingArm) from the previous units[]
      entry at the SAME ARRAY INDEX. zSeatUnit recycles a dead horde slot in
      place -- `units[slot]=z` -- so in zomboids a brand-new body routinely
      lands on a corpse's index and inherited its visibility hold (popping
      straight through cone-only fog) and its eased facing. The carry now keys
      on a host-stamped uid.

   2. THE CLOCK. coreJoltT and flinchT were the only host timestamps copied
      raw, without +clockOffset. Both are read as `gnow()-stamp`, and a guest
      that loaded after the host has a GT hundreds of thousands of ms behind,
      so the stamp sat in the guest's FUTURE. flinchVeer's `t<0` guard made
      that "a guest never sees flinch"; the core-jolt bloom had no guard and
      its `1-jt/300` alpha saturated -- a permanently pure-white reactor.

   3. THE 1v1 FORK. mpMigrationCandidate elects the lowest surviving guest
      seat, and in a 1v1 the lone guest is trivially the lowest -- so every
      1v1 guest self-promoted after MP_MIGRATE_MS of host silence, forking the
      room while the host was still sitting in it. Migration must serve a room
      with other players in it, never a solo guest. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

const SILENCE = `TUNE.musicVol=0;TUNE.sfxVol=0;TUNE.voiceVol=0;`;   /* standing rule: silence any scripted run */

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors, url }) => {

  /* ---- 3. the election is pure state -- assert it before spending a match ---- */
  const election = await page.evaluate(`(()=>{${SILENCE}
    const save={players:settings.players};
    settings.players=2;
    mp.active=true;mp.isHost=false;mp.myTeam=1;mp.hostTeam=0;mp.roomCode='abcd';
    mp._lossPres=[{st:'live'},{st:'live'}];
    const lone=mpMigrationCandidate();
    settings.players=4;mp.myTeam=1;mp._lossPres=[{st:'live'},{st:'live'},{st:'live'},null];
    const lowestOfThree=mpMigrationCandidate();
    mp.myTeam=2;
    const notLowest=mpMigrationCandidate();
    mp._lossPres=null;mp.myTeam=1;
    const noPresence=mpMigrationCandidate();
    mp.active=false;mp.isHost=false;mp.myTeam=0;mp.roomCode=null;mp.hostTeam=undefined;settings.players=save.players;
    return{lone,lowestOfThree,notLowest,noPresence,MP_MIGRATE_MS};
  })()`);

  assert.equal(election.lone, false, 'a LONE 1v1 guest must never promote itself -- that forks the room out from under a host who is merely backgrounded');
  assert.equal(election.lowestOfThree, true, 'with other guests still present the lowest seat must still take over, or a dead host strands the room');
  assert.equal(election.notLowest, false, 'only the lowest surviving guest seat promotes');
  assert.equal(election.noPresence, false, 'no presence table = no electorate = no promotion');

  /* ---- HOST: a real zomboids match, run until the horde has recycled slots ---- */
  await page.evaluate(`(()=>{${SILENCE}
    settings.format='3v3';settings.squad='balanced';settings.objective='zomboids';settings.mode='march';settings.walls='sparse';
    settings.seats=[true,true,true,true,true,true];
    mp.active=false;mp.isHost=true;mp.myTeam=0;
    newGame();cullLobbyDummies();setScreen('battle');rt.phase='combat';rt.running=true;
  })()`);
  /* two live horde bodies is the whole requirement -- one to kill, one to prove the roster
     survived. Waiting on a big emergent number only buys a longer, more load-sensitive wait. */
  await page.waitForFunction('units.filter(u=>u.horde&&u.alive).length>=2', null, { timeout: 60000 });

  const host = await page.evaluate(`(()=>{
    rt.running=false;
    const snapA=mpSnap();
    const bad=[];(function walk(v,p){   /* BinaryPack throws on a raw Infinity/undefined and kills MP silently; JSON.stringify hides both */
      if(v===undefined){bad.push(p+' = undefined');return;}
      if(typeof v==='number'&&!isFinite(v)){bad.push(p+' = '+v);return;}
      if(Array.isArray(v)){v.forEach((x,i)=>walk(x,p+'['+i+']'));return;}
      if(v&&typeof v==='object'){for(const k in v)walk(v[k],p+'.'+k);}
    })(snapA,'snap');
    const uids=snapA.units.map(u=>u.uid);

    /* Kill a live horde body and seat a fresh one -- zSeatUnit reuses a slot in place.
       It takes the FIRST dead horde slot, not necessarily the one just killed, so the
       fixture has to name the slot the same way rather than assume its own victim wins:
       any horde body that died earlier in this match is ahead of ours in the array. */
    units[units.findIndex(u=>u.horde&&u.alive)].alive=false;
    const predicted=units.findIndex(u=>u.horde&&!u.alive);
    const deadFace=units[predicted].faceAngle;
    const fresh=zMakeUnit(units[predicted].hex,{hp:4,size:2,bite:1,stepMul:1},'shambler');
    fresh.faceAngle=deadFace+Math.PI;   /* unmistakably a different bearing from the corpse's */
    const nBefore=units.length;
    const slot=zSeatUnit(fresh);
    /* stamp one of each deterministically: this test is about the WIRE, not about
       whether a given 90s of combat happened to produce a flinch */
    const fu=units.find(u=>u.alive&&!u.horde&&!u.dummy);
    if(fu){fu.flinchT=gnow()-120;fu.flinchDir=1;fu.coreJoltT=gnow()-80;}
    const snapB=mpSnap();
    /* the invariant a rebase must preserve is AGE, not the raw number: capture the
       host's own ages so the guest can be held to them across an arbitrary clock gap */
    const hn=gnow();
    const joltAgeByUid={},flinchAgeByUid={};
    for(const u of snapB.units){if(u.cj)joltAgeByUid[u.uid]=hn-u.cj;if(u.ft)flinchAgeByUid[u.uid]=hn-u.ft;}
    return{snapA,snapB,bad,uids,reusedSlot:slot,recycled:slot===predicted&&slot<nBefore,
      freshUid:snapB.units[slot]&&snapB.units[slot].uid, deadUid:uids[slot],
      freshFace:fresh.faceAngle, deadFace, nUnits:units.length,
      joltAgeByUid, flinchAgeByUid};
  })()`);

  assert.deepEqual(host.bad, [], 'mpSnap must carry no Infinity/undefined -- BinaryPack throws and MP dies silently');
  assert.ok(host.uids.every(u => Number.isInteger(u) && u > 0), 'every unit must ship a finite integer uid');
  assert.equal(new Set(host.uids).size, host.uids.length, 'uids must be unique across the roster');
  assert.equal(host.recycled, true, 'fixture is broken -- zSeatUnit must have RECYCLED an existing slot in place, not pushed a new one, or the index-collision this test exists for never happens');
  assert.notEqual(host.freshUid, host.deadUid, 'a recycled slot must carry a NEW uid, not the corpse\'s');

  /* ---- GUEST: a different viewport, and a clock deliberately far behind the host's ---- */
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

  const applied = await guest.evaluate(([a, b, slot]) => {
    mpApply(a);
    const prev = units[slot];
    const carried = { vis: prev._vis, visHold: prev._visHold, visHex: prev._visHex, face: prev.faceAngle, uid: prev._uid };
    /* force the corpse's render state to something unmistakable, then land the snapshot
       in which a NEW body occupies that same index */
    prev._vis = true; prev._visHold = performance.now(); prev._visHex = prev.hex; prev.faceAngle = carried.face;
    mpApply(b);
    const now = gnow();
    const u = units[slot];
    const jolted = units.filter(x => x.coreJoltT);
    return {
      HEXR, carried,
      freshVis: u._vis, freshVisHold: u._visHold, freshUid: u._uid,
      freshFace: u.faceAngle,
      nJolted: jolted.length,
      joltAgeByUid: Object.fromEntries(jolted.map(x => [x._uid, now - x.coreJoltT])),
      flinchAgeByUid: Object.fromEntries(units.filter(x => x.flinchT).map(x => [x._uid, now - x.flinchT])),
      clockGap: Math.round(gnow() - b.now)
    };
  }, [host.snapA, host.snapB, host.reusedSlot]);

  await guest.close();
  await gctx.close();
  assertNoPageErrors(errors);
  assertNoPageErrors(gerr);

  assert.notEqual(applied.freshUid, host.deadUid, 'the guest must rebuild the recycled slot under the NEW uid');

  /* the whole point of (1): a body that did not exist last snapshot starts unseen */
  assert.equal(applied.freshVis, false, 'a fresh zomboid on a recycled slot must NOT inherit the corpse\'s _vis -- that pops it through cone-only fog');
  assert.ok(!applied.freshVisHold, 'nor the corpse\'s visibility hold');
  assert.ok(Math.abs(applied.carried.face - host.freshFace) > 0.5,
    'fixture is broken -- corpse and fresh body must hold visibly different bearings, or the facing check below passes for free');
  assert.ok(Math.abs(applied.freshFace - host.freshFace) < 1e-6,
    'a fresh body must face where the HOST says it faces, not ease across from the corpse\'s bearing');

  /* (2): the guest clock really is far from the host's, and the stamps landed on it */
  assert.ok(Math.abs(applied.clockGap) > 1000,
    'fixture is broken -- the two pages must disagree about gnow() or the rebase is not being tested');
  assert.ok(applied.nJolted > 0, 'the fixture needs at least one core-jolt stamp on the wire');
  /* A REBASE PRESERVES AGE. Asserting an absolute window would only say "the number looks
     plausible"; holding the guest to the host's own age for the same body is what actually
     fails by exactly clockGap when the +clockOffset is missing. */
  const ageDrift = (guestAges, hostAges, label) => {
    const uids = Object.keys(hostAges);
    assert.ok(uids.length > 0, `fixture needs at least one ${label} stamp on the wire`);
    for (const uid of uids) {
      assert.ok(uid in guestAges, `${label} stamp for uid ${uid} vanished on the guest`);
      const drift = Math.abs(guestAges[uid] - hostAges[uid]);
      assert.ok(drift < 500,
        `${label} must be rebased onto the guest clock: uid ${uid} reads ${Math.round(guestAges[uid])}ms old on the guest vs ${Math.round(hostAges[uid])}ms on the host (drift ${Math.round(drift)}ms across a ${applied.clockGap}ms clock gap)`);
    }
  };
  ageDrift(applied.joltAgeByUid, host.joltAgeByUid, 'core-jolt');
  ageDrift(applied.flinchAgeByUid, host.flinchAgeByUid, 'flinch');

  console.log(`PASS mp guest identity — 1v1 guest does not fork the room (lone=${election.lone}, 3-guest lowest=${election.lowestOfThree}) · ` +
    `slot ${host.reusedSlot} recycled, uid ${host.deadUid}→${host.freshUid}, fresh body unseen and facing the host's bearing · ` +
    `${applied.nJolted} core-jolts rebased across a ${applied.clockGap}ms clock gap`);
}))().catch(e => { console.error(e); process.exit(1); });
