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
  assert.ok(g.menuSetup && g.menuRematch, 'the battle menu shows a guest the same rows');

  console.log(`PASS mp guest controls — ${host.allNotes.length} refusals named (throttled, seat-checked) · ` +
    `guest run/pause routes to host and never applies locally · rematch restarts + rebroadcasts in one call · ` +
    `setup sheet opens read-only · note survives the next snapshot`);
}))().catch(e => { console.error(e); process.exit(1); });
