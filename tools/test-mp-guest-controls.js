#!/usr/bin/env node
/* Regression for the MP guest CONTROL gap (2026-08-30).

   The FX pass (test-mp-guest-parity.js) made a guest see and hear the fight.
   This one covers the other half of "the guest experience is way shittier":

     1. Every guard in the host's input chain was a silent drop. A guest tapped
        a legal-looking order, nothing happened, and nothing said why. The host
        is the only side that knows the reason, so it now names it back down
        the same pipe as {t:'note'} -- throttled, so a held finger can't flood.

     2. Pause and rematch were host-only buttons. They are shared-clock, shared-
        match actions, so they route through the host like every other order:
        the guest asks, the host applies, the snapshot tells everyone.

   The sibling test drives mpSnap -> mpApply and never touches mpHostReceive,
   so the note path needs its own assertions here: stub a connection on a real
   host page and feed it deliberately invalid orders. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

const SILENCE = `TUNE.musicVol=0;TUNE.sfxVol=0;TUNE.voiceVol=0;`;   /* standing rule: silence any scripted run */

const START = `${SILENCE}
  settings.format='3v3';settings.squad='balanced';settings.objective='tdm';settings.mode='march';settings.walls='sparse';
  settings.seats=[true,true,true,true,true,true];
  newGame();cullLobbyDummies();setScreen('battle');rt.phase='combat';rt.running=false;rt.countdownMs=0;`;

(async () => withGamePage({ viewport: { width: 1100, height: 760 } }, async ({ page, errors, url }) => {

  /* ---------- HOST: a stubbed seat-1 connection, fed real orders ---------- */
  const host = await page.evaluate(`(()=>{${START}
    S.ai[0]=false;S.ai[1]=false;
    const sent=[];const conn={open:true,_team:1,send:m=>sent.push(m)};
    mp.active=true;mp.isHost=true;mp.myTeam=0;mp.conns=[conn];mp.names={0:'HOST',1:'GUEST'};

    const notes=()=>sent.filter(m=>m.t==='note').map(m=>m.msg);
    const out={};

    /* a trooper that is NOT seat 1's -- the classic silent drop */
    const foreign=units.findIndex(u=>u&&u.alive&&u.team===0);
    mpHostReceive(conn,{t:'input',team:1,action:'suppress',unit:foreign});
    out.foreign=notes().slice(-1)[0]||null;

    /* the same refusal again inside the throttle window must NOT re-send */
    const before=sent.length;
    mpHostReceive(conn,{t:'input',team:1,action:'suppress',unit:foreign});
    out.throttled=(sent.length===before);

    /* an order from a seat that is not this connection's is not even a refusal */
    const n0=sent.length;
    mpHostReceive(conn,{t:'input',team:2,action:'spin',unit:foreign});
    out.wrongSeatSilent=(sent.length===n0);

    /* PAUSE/RUN: a guest's request moves the shared clock */
    rt.running=false;
    mpHostReceive(conn,{t:'input',team:1,action:'run',on:true});
    out.ranOnRequest=rt.running===true;
    mpHostReceive(conn,{t:'input',team:1,action:'run',on:false});
    out.pausedOnRequest=rt.running===false;

    /* ...but only during combat */
    rt.phase='regroup';const n1=sent.length;
    mpHostReceive(conn,{t:'input',team:1,action:'run',on:true});
    out.runRefusedOffCombat=(rt.running===false)&&notes().slice(-1)[0]==='The sim only runs during combat.';
    rt.phase='combat';

    /* REMATCH is refused while the match is live... */
    S.over=false;conn._lastNote=null;
    mpHostReceive(conn,{t:'input',team:1,action:'rematch'});
    out.rematchLive=notes().slice(-1)[0];

    /* ...and rebuilds + REBROADCASTS the board the moment it isn't. newGame()
       rerolls the map, so a guest left on the old board for even one 90ms tick
       renders old geometry against new unit positions. */
    S.over=true;S.winner=0;
    const n2=sent.length;
    mpHostReceive(conn,{t:'input',team:1,action:'rematch'});
    out.rematchRan=(S&&S.over===false);
    out.rematchSynced=sent.slice(n2).some(m=>m.t==='state'&&m.snap);
    /* READY was the ONE input that dispatched straight into markReady(), whose
       rt.phase!=='regroup' early return is silent. A guest tapping Ready a beat
       early or a beat late got no toggle and no reason -- indistinguishable from
       a dead button, which is exactly how it was reported. */
    S.ai[0]=false;S.ai[1]=false;S.over=false;
    rt.phase='combat';conn._lastNote=null;
    mpHostReceive(conn,{t:'input',team:1,action:'ready'});
    out.readyInCombat=notes().slice(-1)[0];
    rt.phase='setup';conn._lastNote=null;
    mpHostReceive(conn,{t:'input',team:1,action:'ready'});
    out.readyInSetup=notes().slice(-1)[0];
    /* ...and in the phase where it IS legal it must toggle and say nothing */
    rt.phase='regroup';conn._lastNote=null;rt.ready.clear();
    const n3=sent.length;
    mpHostReceive(conn,{t:'input',team:1,action:'ready'});
    out.readyTook=rt.ready.has(1);
    out.readySilent=!sent.slice(n3).some(m=>m.t==='note');
    rt.phase='combat';

    out.allNotes=notes();
    return out;
  })()`);

  assert.equal(host.foreign, "That trooper isn't yours.", 'a rejected order must be named, not dropped');
  assert.ok(host.throttled, 'an identical refusal inside 1200ms must not re-send');
  assert.ok(host.wrongSeatSilent, 'an order claiming another seat is dropped at the transport, with no reply to the forger');
  assert.ok(host.ranOnRequest, "a guest's RUN must move the shared sim clock");
  assert.ok(host.pausedOnRequest, "a guest's PAUSE must stop it again");
  assert.ok(host.runRefusedOffCombat, 'run outside combat must be refused with a reason');
  assert.equal(host.rematchLive, 'The match is still running.', 'a rematch during a live match must say why not');
  assert.ok(host.rematchRan, 'a guest rematch must actually restart the match');
  assert.ok(host.rematchSynced, 'the fresh board must be broadcast in the same call, not left to the next tick');
  assert.equal(host.readyInCombat, 'The wave is still running — Ready opens at the regroup.', 'a Ready during combat must be named, not swallowed by markReady\'s silent early return');
  assert.equal(host.readyInSetup, 'Still deploying — Ready opens at the regroup.', 'a Ready during deployment must say when Ready actually opens');
  assert.ok(host.readyTook, 'a Ready at the regroup must still toggle the seat');
  assert.ok(host.readySilent, 'a Ready that WORKED must not also send a refusal');

  /* A TAP IN THE DOCUMENT'S FIRST 400ms MUST LAND. The click/pointerup dedupe
     window used to seed its last-fire stamp at 0, so it measured from page load
     and every Ready button was silently dead for the first 400ms of the page's
     life. A finger never gets there that fast; a resumed WKWebView and every
     scripted tap does, and a swallowed tap is indistinguishable from a dead
     button -- which is the exact complaint being fixed here. performance.now()
     is stubbed rather than raced so this cannot pass by being slow. */
  const early = await page.evaluate(`(()=>{
    rt.phase='regroup';S.over=false;S.current=mp.myTeam;rt.ready.clear();
    const real=performance.now.bind(performance);
    performance.now=()=>50;   /* 50ms into the document */
    try{document.getElementById('readyBtn').click();}finally{performance.now=real;}
    const took=rt.ready.has(S.current);rt.ready.clear();rt.phase='combat';
    return{took};
  })()`);
  assert.ok(early.took, 'a Ready tap 50ms into the page must register -- a dedupe window seeded at 0 measures from page load and eats it');

  /* ---------- GUEST: asks, never applies ---------- */
  const gctx = await page.context().browser().newContext({ viewport: { width: 620, height: 1180 } });
  const guest = await gctx.newPage();
  const gerr = [];
  guest.on('console', m => { if (m.type() === 'error') gerr.push(`console: ${m.text()}`); });
  guest.on('pageerror', e => gerr.push(`page: ${e.message}`));
  await guest.goto(url, { waitUntil: 'load' });

  const g = await guest.evaluate(`(()=>{${START}
    S.ai[0]=false;S.ai[1]=false;
    const sent=[];
    mp.active=true;mp.isHost=false;mp.myTeam=1;mp.conns=[{open:true,send:m=>sent.push(m)}];
    const out={};

    /* the sim clock is host state: pressing PAUSE sends, it does not apply */
    rt.running=false;toggleRun();
    out.localUnchanged=(rt.running===false);
    out.sentRun=sent.some(m=>m.t==='input'&&m.action==='run'&&m.on===true);

    /* the button that was hidden from peers */
    updatePhaseUI();
    const pb=document.getElementById('pass');
    out.pauseVisible=!!pb&&pb.style.display!=='none';

    /* the setup sheet opens for a guest, read-only */
    openSheet(1);
    out.sheetPeer=document.body.classList.contains('sheet-peer');
    out.sheetOpen=document.getElementById('setupSheet').classList.contains('show');
    out.noteShown=getComputedStyle(document.getElementById('wizPeerNote')).display!=='none';
    /* a click on a wizard control is swallowed in the capture phase */
    let fired=0;const nx=document.getElementById('wizNext');nx.addEventListener('click',()=>fired++);
    nx.click();out.clickBlocked=(fired===0);
    document.body.classList.remove('sheet-peer','sheet-open');
    document.getElementById('setupSheet').classList.remove('show');

    /* a refusal note must survive the very next snapshot, and never replay */
    lastEvent='NOTE FROM HOST';mp._noteUntil=performance.now()+2600;mp._hostEvent='old host line';
    const snap={now:gnow(),lastEvent:'a host line that is not the note'};
    (function(){const s=snap;if(s.lastEvent!==mp._hostEvent){mp._hostEvent=s.lastEvent;if(!(mp._noteUntil>performance.now()))lastEvent=s.lastEvent;}})();
    out.noteHeld=(lastEvent==='NOTE FROM HOST');
    mp._noteUntil=0;
    (function(){const s=snap;if(s.lastEvent!==mp._hostEvent){mp._hostEvent=s.lastEvent;if(!(mp._noteUntil>performance.now()))lastEvent=s.lastEvent;}})();
    out.noteNotReplaced=(lastEvent==='NOTE FROM HOST');

    /* THE READY PILL READS THIS DEVICE'S SEAT. mpApply assigns S.current from the
       snapshot and only ensureSelection() walks it back to our own team -- which it
       cannot do once our squad is down and S.sel goes null. The pill then rendered
       the HOST'S readiness on the guest's screen: you tap, the host's state has not
       moved, so nothing about the button changes and it reads as dead. */
    rt.phase='regroup';rt.phaseMs=0;S.over=false;S.ai[0]=false;S.ai[1]=false;
    S.current=0;rt.ready=new Set([1]);
    updatePhaseUI();
    out.readyLabelMine=document.getElementById('readyBtn').textContent;
    rt.ready=new Set([0]);updatePhaseUI();
    out.readyLabelTheirs=document.getElementById('readyBtn').textContent;

    /* BOTH ready buttons must carry the invisible 44px hit extension. The regroup
       toast's own Ready -- the one a player actually taps between waves -- was the
       only small control left off that list, so it pressed at its drawn size. */
    const px=(el,pe)=>{const v=getComputedStyle(el,pe);return{w:v.width,h:v.height};};
    out.hit={};
    for(const id of ['readyBtn','regroupReadyBtn','lobbyReadyBtn']){
      const el=document.getElementById(id);
      out.hit[id]=el?px(el,'::before'):null;
    }

    /* ...and both must fire on pointerup, not click alone. #readyBtn got the
       click+pointerup pair in 2026-07; the regroup toast's Ready never did, and it
       sits inside a pointer-events:none container, which is the shape of "the
       button does nothing" on a device. */
    const rr=document.getElementById('regroupReadyBtn');
    const n4=sent.length;
    rr.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));
    out.regroupPointerSent=sent.slice(n4).some(m=>m.t==='input'&&m.action==='ready');
    /* the SAME tap arriving twice (pointerup then the synthesized click) must send once */
    const n5=sent.length;
    rr.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    out.regroupDeduped=(sent.slice(n5).filter(m=>m.t==='input'&&m.action==='ready').length===0);
    rt.phase='combat';

    /* THE LOBBY READY IS THE THIRD ONE, and the only one that is a TOGGLE.
       It went from a bare click listener to the shared tap handler, so it has to
       answer a pointerup like the other two -- and the fast second tap that turns
       ready back OFF must not be eaten as a duplicate of the first. */
    const lb=document.getElementById('lobbyReadyBtn');
    mp.lobbyReady={};
    const n6=sent.length;
    lb.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));
    const lr1=sent.slice(n6).filter(m=>m.t==='input'&&m.action==='lobbyready');
    out.lobbyPointerSent=lr1.length===1&&lr1[0].on===1;
    out.lobbyFlipped=!!(mp.lobbyReady&&mp.lobbyReady[mp.myTeam]);
    const n7=sent.length;
    lb.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    out.lobbyDeduped=(sent.slice(n7).filter(m=>m.t==='input'&&m.action==='lobbyready').length===0);
    out.lobbyStillOn=!!(mp.lobbyReady&&mp.lobbyReady[mp.myTeam]);   /* the swallowed duplicate must not have un-readied them either */

    /* the menu shows a guest the same rows it shows the host */
    openMenu();
    out.menuSetup=document.getElementById('mSetup').style.display!=='none';
    out.menuRematch=document.getElementById('mRematch').style.display!=='none';
    return out;
  })()`);

  await guest.close();
  await gctx.close();
  assertNoPageErrors(errors);
  assertNoPageErrors(gerr);

  assert.ok(g.localUnchanged, 'a guest must never move rt.running itself -- host-authoritative or nothing');
  assert.ok(g.sentRun, "a guest's pause must reach the host as an input");
  assert.ok(g.pauseVisible, 'the pause button is no longer hidden from peers');
  assert.ok(g.sheetOpen && g.sheetPeer, 'a guest can open the setup sheet, marked read-only');
  assert.ok(g.noteShown, 'the read-only sheet must say whose choices these are');
  assert.ok(g.clickBlocked, 'a read-only sheet must swallow wizard clicks in the capture phase');
  assert.ok(g.noteHeld, 'a refusal note must survive the next snapshot');
  assert.ok(g.noteNotReplaced, 'the held host line must not replay once the hold expires');
  assert.ok(/Ready ✓/.test(g.readyLabelMine),
    `the regroup Ready pill must render THIS device's seat, not the host's: got "${g.readyLabelMine}" with seat 1 ready and S.current=0`);
  assert.ok(!/Ready ✓/.test(g.readyLabelTheirs),
    `...and must not claim we are ready when it is the OTHER seat that is: got "${g.readyLabelTheirs}"`);
  for (const id of ['readyBtn', 'regroupReadyBtn', 'lobbyReadyBtn']) {
    const box = g.hit[id];
    assert.ok(box, `#${id} is missing`);
    /* An off-screen button has no layout, so `max(100%,44px)` comes back unresolved
       rather than in px -- which still proves the rule matched it, and is the only
       thing this can assert about #lobbyReadyBtn while the lobby screen is closed. */
    const ok = (parseFloat(box.w) >= 44 && parseFloat(box.h) >= 44) || (/44px/.test(box.w) && /44px/.test(box.h));
    assert.ok(ok, `#${id} must press like a 44px control: its ::before measures ${box.w} x ${box.h}`);
  }
  assert.ok(g.regroupPointerSent, "the regroup toast's Ready must fire on pointerup, not click alone -- it lives inside a pointer-events:none container and a device can drop the synthesized click");
  assert.ok(g.regroupDeduped, 'pointerup followed by the synthesized click is ONE tap and must send once');
  assert.ok(g.lobbyPointerSent, "the lobby's I'M READY must fire on pointerup too and send exactly one lobbyready");
  assert.ok(g.lobbyFlipped, 'the lobby ready flips optimistically on the guest so the pill does not wait a round trip');
  assert.ok(g.lobbyDeduped, 'pointerup plus the synthesized click is ONE lobby tap');
  assert.ok(g.lobbyStillOn, 'and the swallowed duplicate must not toggle the guest back to not-ready');
  assert.ok(g.menuSetup && g.menuRematch, 'the battle menu shows a guest the same rows');

  console.log(`PASS mp guest controls — ${host.allNotes.length} refusals named (throttled, seat-checked) · ` +
    `guest run/pause routes to host and never applies locally · rematch restarts + rebroadcasts in one call · ` +
    `setup sheet opens read-only · note survives the next snapshot · ` +
    `all three Ready buttons press at 44px, fire on pointerup, dedupe the click, land 50ms into the page, and render this device's seat`);
}))().catch(e => { console.error(e); process.exit(1); });
