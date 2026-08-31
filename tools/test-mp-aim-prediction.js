#!/usr/bin/env node
/* Regression for the MP guest AIM gap (2026-08-30).

   Three separate defects, one gesture. A guest points a trooper and:

     1. The host threw the angle away on arrival. mpHostReceive's 'focus'
        branch called setFocusHex(unit,hex,'user',dir) -- and setFocusHex has
        never touched aimA. Only the LOCAL orderLook path set it. So the host
        rebuilt a joiner's aim from a focus hex plus a 12-step dir: a host
        player aimed freely, a guest effectively aimed in twelve steps. The
        continuous angle now rides the wire, exactly as tbshoot's already did.

     2. aimA never came back. aimAngleOf returns aimA -- instantly, no ease --
        for a hand-aimed trooper, and lineFireSpec fires down that same value.
        aimA was not in mpSnap and mpApply rebuilds every unit object, so every
        client rendered the EASED facing while the host fired the HAND angle.
        The beam and the bullet were two different lines on every screen but
        the host's, which is the one thing the laser/bullet rule forbids.

     3. Nothing answered the tap until the round trip finished. Aim is now
        predicted locally -- and the prediction lives OUTSIDE units[], because
        mpApply rebuilds them ~11x/sec and a joiner must never mutate shared
        state. The discriminator this test exists for: after mpApply runs,
        no predicted value may be sitting on a unit. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

const SILENCE = `TUNE.musicVol=0;TUNE.sfxVol=0;TUNE.voiceVol=0;`;   /* standing rule: silence any scripted run */

/* Deliberately NOT a hex bearing and NOT one of the twelve facets: if the host
   re-derives the aim from the focus hex, this number cannot survive the trip. */
const ANG = 0.4137;
const NEAR = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

const START = `${SILENCE}
  settings.format='3v3';settings.squad='balanced';settings.objective='tdm';settings.mode='march';settings.walls='sparse';
  settings.seats=[true,true,true,true,true,true];
  newGame();cullLobbyDummies();setScreen('battle');rt.phase='combat';rt.running=false;rt.countdownMs=0;`;

(async () => withGamePage({ viewport: { width: 1180, height: 760 } }, async ({ page, errors, url }) => {

  /* ---------- HOST: a stubbed seat-1 connection sends a free-aim focus ---------- */
  const host = await page.evaluate(`(()=>{${START}
    S.ai[0]=false;S.ai[1]=false;
    const conn={open:true,_team:1,send:()=>{}};
    mp.active=true;mp.isHost=true;mp.myTeam=0;mp.conns=[conn];mp.names={0:'HOST',1:'GUEST'};

    const ui=units.findIndex(u=>u&&u.alive&&u.team===1);
    const u=units[ui];u.flinchT=0;   /* flinchVeer must contribute nothing, or the comparisons below are measuring a drunken veer */
    const hx=(adj[u.hex]&&adj[u.hex][0]!=null)?adj[u.hex][0]:u.hex;

    mpHostReceive(conn,{t:'input',team:1,action:'focus',unit:ui,hex:hx,dir:u.facing,a:${ANG}});
    const applied=u.aimA, rendered=aimAngleOf(u), src=u.focusSource;

    /* the ray the host would actually FIRE down, jitter removed */
    const ti=units.findIndex(x=>x&&x.alive&&x.team!==1);
    const spec=lineFireSpec(ui,ti,{precision:1,chance:1},null,0,true);

    const snap=mpSnap();
    const bad=[];(function walk(v,p){
      if(v===undefined){bad.push(p+' = undefined');return;}
      if(typeof v==='number'&&!isFinite(v)){bad.push(p+' = '+v);return;}
      if(Array.isArray(v)){v.forEach((x,i)=>walk(x,p+'['+i+']'));return;}
      if(v&&typeof v==='object'){for(const k in v)walk(v[k],p+'.'+k);}
    })(snap,'snap');

    /* the same commit path on an authority: it writes locally, no order sent */
    const tbu=units[ui];const tbBefore=tbu.aimA;tbCommitSweptAim(ui,1.9021);
    const tbLocal=tbu.aimA;tbu.aimA=tbBefore;tbu.focusSource=src;

    return{ui,ti,hx,applied,rendered,src,bad,snap,
      wire:snap.units[ui].aa, fireAng:spec?spec.ang-spec.jitter:null, HEXR, tbLocal};
  })()`);

  assert.deepEqual(host.bad, [], 'mpSnap must carry no Infinity/undefined -- BinaryPack throws and MP dies silently');
  assert.ok(NEAR(host.applied, ANG), `the host must keep the guest's CONTINUOUS angle, got ${host.applied}`);
  assert.equal(host.src, 'user', "a guest's focus is a hand aim on the host, not an auto one");
  assert.ok(NEAR(host.rendered, ANG), `the host must RENDER that angle, got ${host.rendered}`);
  assert.ok(NEAR(host.fireAng, ANG, 1e-3), `the host must FIRE down that same line, got ${host.fireAng}`);
  assert.ok(NEAR(host.wire, ANG, 1e-3), `aimA must ride the snapshot, got ${host.wire}`);
  assert.ok(NEAR(host.tbLocal, 1.9021), `a HOST's swept aim commits locally, got ${host.tbLocal}`);

  /* ---------- GUEST: a different viewport, so nothing can ride on shared geometry ---------- */
  const gctx = await page.context().browser().newContext({ viewport: { width: 620, height: 1180 } });
  const guest = await gctx.newPage();
  const gerr = [];
  guest.on('console', m => { if (m.type() === 'error') gerr.push(`console: ${m.text()}`); });
  guest.on('pageerror', e => gerr.push(`page: ${e.message}`));
  await guest.goto(url, { waitUntil: 'load' });

  await guest.evaluate(`(()=>{${START}
    mp.active=true;mp.isHost=false;mp.myTeam=1;mp.conns=[];
    window.__sent=[];mpSendInput=m=>window.__sent.push(m);
  })()`);

  /* 1. The host's hand aim arrives and is what the guest draws AND would fire. */
  const shown = await guest.evaluate(([snap, ui, ti, ang]) => {
    mpApply(snap);
    const u = units[ui]; u.flinchT = 0;
    const target = u._aimT;
    /* the guest eases like the host does; run the ease to convergence rather than
       hard-setting, because a snap is exactly what the ease exists to prevent */
    for (let i = 0; i < 400 && Math.abs(u.aimA - target) > 1e-7; i++) u.aimA = rotateToward(u.aimA, target, 0.05);
    const spec = lineFireSpec(ui, ti, { precision: 1, chance: 1 }, null, 0, true);
    return { target, rendered: aimAngleOf(u), fire: spec ? spec.ang - spec.jitter : null, src: u.focusSource, HEXR };
  }, [host.snap, host.ui, host.ti, ANG]);

  assert.notEqual(shown.HEXR, host.HEXR, 'the two pages must lay the board out differently, or this proves nothing');
  assert.ok(NEAR(shown.target, ANG, 1e-3), `the guest must receive the hand aim as its target, got ${shown.target}`);
  assert.ok(NEAR(shown.rendered, ANG, 1e-3), `the guest must render the host's hand aim, got ${shown.rendered}`);
  assert.ok(NEAR(shown.fire, ANG, 1e-3), 'beam and bullet must be one line on the guest too');

  /* 2. The guest's OWN aim answers the tap immediately -- before any snapshot. */
  const pred = await guest.evaluate(([ui, ti]) => {
    const u = units[ui]; u.flinchT = 0;
    const A = 2.117;   /* a second odd angle, so a stale first prediction cannot pass this */
    const hx = (adj[u.hex] && adj[u.hex][0] != null) ? adj[u.hex][0] : u.hex;
    window.__sent.length = 0;
    orderFocus(ui, hx, u.facing, A);
    const spec = lineFireSpec(ui, ti, { precision: 1, chance: 1 }, null, 0, true);
    return {
      A, sent: window.__sent.slice(),
      rendered: aimAngleOf(u), fire: spec ? spec.ang - spec.jitter : null,
      onUnit: u.aimA, size: _aimPred.size
    };
  }, [host.ui, host.ti]);

  assert.equal(pred.sent.length, 1, 'the order still goes to the host -- prediction is a picture, not a permission');
  assert.equal(pred.sent[0].action, 'focus');
  assert.ok(NEAR(pred.sent[0].a, pred.A), 'the continuous angle must ride the order');
  assert.ok(NEAR(pred.rendered, pred.A), `a guest's aim must answer instantly, got ${pred.rendered}`);
  assert.ok(NEAR(pred.fire, pred.A, 1e-3), 'the predicted beam must be the line the guest is asking the host to fire');
  assert.equal(pred.size, 1, 'exactly one prediction pending');

  /* 3. THE DISCRIMINATOR: a snapshot that DISAGREES must leave nothing predicted
        on the unit, and the render must fall back to host truth once it expires. */
  const recon = await guest.evaluate(([snap, ui, A]) => {
    mpApply(snap);   /* still carries the FIRST angle, so it contradicts the prediction */
    const u = units[ui];
    const underneath = u.aimA, still = aimAngleOf(u), pendingAfterApply = _aimPred.size;
    for (const [i, p] of _aimPred) p.t -= (AIM_PRED_MS + 50);   /* backdate: the host never confirmed */
    const afterExpiry = aimAngleOf(units[ui]);
    return { underneath, still, pendingAfterApply, afterExpiry, sizeAfter: _aimPred.size, A };
  }, [host.snap, host.ui, pred.A]);

  assert.ok(!NEAR(recon.underneath, recon.A, 1e-3), 'NO predicted value may survive on a unit after mpApply');
  assert.ok(NEAR(recon.still, recon.A), 'an unconfirmed prediction keeps drawing until it expires');
  assert.equal(recon.pendingAfterApply, 1, 'a disagreeing snapshot must not confirm the prediction');
  assert.ok(NEAR(recon.afterExpiry, ANG, 1e-3), `an unconfirmed aim must snap back to host truth, got ${recon.afterExpiry}`);
  assert.equal(recon.sizeAfter, 0, 'an expired prediction is dropped, not held');

  /* 4. A snapshot that AGREES retires the prediction and hands the unit the host's number. */
  const conf = await guest.evaluate(([snap, ui]) => {
    const u = units[ui];
    const A = 2.117;
    const hx = (adj[u.hex] && adj[u.hex][0] != null) ? adj[u.hex][0] : u.hex;
    orderFocus(ui, hx, u.facing, A);
    const s2 = JSON.parse(JSON.stringify(snap));
    s2.units[ui].aa = A;   /* the host came back with what we predicted */
    mpApply(s2);
    return { size: _aimPred.size, onUnit: units[ui].aimA, rendered: aimAngleOf(units[ui]), A };
  }, [host.snap, host.ui]);

  assert.equal(conf.size, 0, 'a confirmed prediction is retired');
  assert.ok(NEAR(conf.onUnit, conf.A, 1e-3), "a confirmed aim is SET, not eased -- the trooper has been drawing it since the tap");
  assert.ok(NEAR(conf.rendered, conf.A, 1e-3), 'the render must not move when a prediction is confirmed');

  /* 5. A caller that hands NO angle must not invent one. lockCurrentAim (GUARD/
        SUPPRESS) passes only a hex and a dir, and the host's own path for it is
        setFocusHex, which never writes aimA. A fabricated bearing would make a
        guest's GUARD snap its aim to a hex centre that a host's GUARD leaves alone. */
  const bare = await guest.evaluate(([ui]) => {
    const u = units[ui];
    window.__sent.length = 0; _aimPred.clear();
    const hx = (adj[u.hex] && adj[u.hex][0] != null) ? adj[u.hex][0] : u.hex;
    orderFocus(ui, hx, u.facing);   /* three args, exactly like lockCurrentAim */
    return { sent: window.__sent.slice(), pending: _aimPred.size };
  }, [host.ui]);

  assert.equal(bare.sent.length, 1, 'the order still goes to the host');
  assert.equal('a' in bare.sent[0], false, 'no angle was handed in, so none may ride the wire');
  assert.equal(bare.pending, 0, 'nothing to predict means nothing pending');

  /* 6. A guest's TURN-BASED swept aim has to leave the device. Both swept branches
        used to write straight onto the unit -- authority on a host, a lie on a
        guest, since mpApply rebuilds units[] ~11x/sec and reverted it inside 90ms. */
  const tbg = await guest.evaluate(([ui]) => {
    const u = units[ui]; const A = 1.9021;
    const before = u.aimA, beforeSrc = u.focusSource;
    window.__sent.length = 0; _aimPred.clear();
    tbCommitSweptAim(ui, A);
    return { A, before, beforeSrc, after: u.aimA, afterSrc: u.focusSource,
             sent: window.__sent.slice(), pending: _aimPred.size, rendered: aimAngleOf(u) };
  }, [host.ui]);

  assert.equal(tbg.sent.length, 1, "a guest's TB sweep must be sent, not written");
  assert.equal(tbg.sent[0].action, 'focus');
  assert.ok(NEAR(tbg.sent[0].a, tbg.A), 'the swept angle rides the wire at full precision');
  assert.equal(tbg.after, tbg.before, 'a joiner never mutates units[] -- that is the one hard invariant');
  assert.equal(tbg.afterSrc, tbg.beforeSrc, 'nor its focusSource');
  assert.equal(tbg.pending, 1, 'the sweep is predicted, so the guest still sees it move');
  assert.ok(NEAR(tbg.rendered, tbg.A), `the swept aim must answer instantly, got ${tbg.rendered}`);

  /* 5. Leaving the room drops every prediction (mpHostCode routes promotion through mpLeave). */
  const left = await guest.evaluate(([ui]) => {
    const u = units[ui];
    orderFocus(ui, (adj[u.hex] && adj[u.hex][0] != null) ? adj[u.hex][0] : u.hex, u.facing, 1.234);
    const before = _aimPred.size;
    mpLeave(true, false);
    return { before, after: _aimPred.size };
  }, [host.ui]);
  assert.equal(left.before, 1);
  assert.equal(left.after, 0, 'a prediction is a claim about a host we no longer have');

  await guest.close(); await gctx.close();
  assertNoPageErrors(errors.concat(gerr));
  console.log('mp aim prediction OK — host keeps the free angle, aimA rides the wire, the guest predicts and reconciles');
}))().catch(e => { console.error(e); process.exit(1); });
