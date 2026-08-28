#!/usr/bin/env node
/* Turn-based AI quality + manual fire (2026-08-27).

   Ian: "turn based ai teams suck, the difficulty level is way different than
   when they are on real time" and "im still not able to fire when i want, and
   for those situations id like to manually slingshot and activate it with long
   press menu".

   These are MECHANISM assertions, deliberately not an A/B on match outcomes:
   newGame rerolls the map every trial and nothing in this game is seeded, so a
   win-rate over a handful of chess matches measures the map, not the bot (see
   .learnings, newgame-rerolls-the-map-per-trial). Each check below pins one
   decision the AI now makes differently, on a board this file builds itself. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors }) => {
  const boot = (objective = 'tdm', difficulty = 'regular') => page.evaluate(([obj, diff]) => {
    TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;   // standing rule: silence any scripted run
    settings.format = '1v1'; settings.squad = 'trio'; settings.objective = obj;
    settings.mode = 'turns'; settings.walls = 'sparse'; settings.difficulty = diff;
    settings.seats = [false, true, true, true, true, true];   // seat 0 is mine, seat 1 is the AI
    mp.active = false; mp.isHost = false; mp.myTeam = 0;
    newGame(); cullLobbyDummies(); tbStart(); setScreen('battle');
    return { seat: tb.seat, aiSeat: S.ai[1] === true };
  }, [objective, difficulty]);

  const opening = await boot();
  assert.equal(opening.aiSeat, true, 'seat 1 must be the AI for these fixtures');

  // --- 1. the AI stands where its weapon actually peaks, read off the live curve ---
  const peaks = await page.evaluate(() => {
    const out = {};
    for (const t of ['sniper', 'rifle', 'shotgun', 'shield', 'burst']) {
      const tbl = AIM_PRECISION[t]; let bi = 0;
      for (let k = 1; k < tbl.length; k++) if (tbl[k] > tbl[bi]) bi = k;
      out[t] = { ai: tbAiPeakRange(t), tableArgmax: bi + 1 };
    }
    return out;
  });
  for (const [type, row] of Object.entries(peaks)) {
    assert.equal(row.ai, row.tableArgmax, `${type}: the AI's standoff range must be AIM_PRECISION's own peak, not a hand-written constant`);
  }
  assert.equal(peaks.rifle.ai, 5, 'rifle peaks at 5 (Ian 2026-08-18) -- the old table said 3');
  assert.equal(peaks.sniper.ai, 8, 'sniper peaks at 8 (95 is a plateau over 8 and 9; the first wins) -- the old table said 5');

  // --- 2. target choice: finish the broken trooper, do not chip the fresh nearer one ---
  const focus = await page.evaluate(() => {
    const shooter = units.findIndex(u => u.alive && u.team === 1);
    const foes = units.map((u, i) => (u.alive && u.team === 0) ? i : -1).filter(i => i >= 0);
    const near = foes[0], far = foes[1];
    const s = units[shooter];
    const at = (d) => { let best = -1; for (let h = 0; h < cells.length; h++) if (!cells[h].wall && !unitAt(h) && hexDistance(s.hex, h) === d) { best = h; break; } return best; };
    units[near].hex = at(2); units[far].hex = at(4); occTouch();
    const ring = units[far].ring;                       // strip the FAR one down to bare core
    if (ring && ring.hp) for (let k = 0; k < ring.hp.length; k++) ring.hp[k] = 0;
    units[far].hp = 1;
    const vet = TB_AI_SKILL.veteran, rec = TB_AI_SKILL.recruit;
    return {
      vetNear: tbAiShotValue(shooter, near, vet), vetFar: tbAiShotValue(shooter, far, vet),
      recNear: tbAiShotValue(shooter, near, rec), recFar: tbAiShotValue(shooter, far, rec),
      integrityNear: tbAiIntegrity(units[near]), integrityFar: tbAiIntegrity(units[far])
    };
  });
  assert.ok(focus.integrityFar < focus.integrityNear, 'fixture: the far trooper must actually be the broken one');
  assert.ok(focus.vetFar > focus.vetNear, 'veteran must spend the turn finishing the stripped trooper, not chipping a fresh one');
  assert.ok(focus.recNear > focus.recFar, 'recruit must still be the old nearest-lane bot -- that is what makes it the easy tier');

  // --- 3. movement: a hex a known enemy already covers costs something ---
  const threat = await page.evaluate(() => {
    const me = units.findIndex(u => u.alive && u.team === 0);
    const foe = units.findIndex(u => u.alive && u.team === 1);
    const known = [{ hex: units[me].hex, team: units[me].team, type: units[me].type }];
    const rng = WEAP[units[me].type].range;
    let inLane = -1, outOfReach = -1;
    for (let h = 0; h < cells.length && (inLane < 0 || outOfReach < 0); h++) {
      if (cells[h].wall || unitAt(h)) continue;
      const d = hexDistance(units[me].hex, h);
      if (inLane < 0 && d <= 2 && visibleFraction(units[me].hex, h, me) > 0) inLane = h;
      if (outOfReach < 0 && d > rng) outOfReach = h;
    }
    return {
      inLane: tbAiExposure(inLane, known, foe),
      outOfReach: tbAiExposure(outOfReach, known, foe)
    };
  });
  assert.ok(threat.inLane >= 1, 'a hex two steps from a known enemy with a clear line must read as exposed');
  assert.equal(threat.outOfReach, 0, 'a hex past that enemy\'s weapon range must read as safe');

  // --- 4. the AI plays the objective: it wants the flag, and it runs one home ---
  const ctf = await boot('ctf').then(() => page.evaluate(() => {
    const ai = units.findIndex(u => u.alive && u.team === 1);
    const foe = units.findIndex(u => u.alive && u.team === 0);
    /* Park a KNOWN enemy behind the AI, away from the flag. Without one, `known` is empty,
       the threat term never fires and this would only ever prove the errand works in a
       vacuum -- which is exactly the state a fresh corner-deploy board is in. Behind rather
       than across the approach so the two terms can be checked composing, not fighting. */
    {
      const d = dirBetween(flag.hex, units[ai].hex);
      let h = units[ai].hex;
      for (let k = 0; k < 3; k++) { const n = hexShift(h, d); if (n >= 0 && cells[n] && !cells[n].wall && !unitAt(n)) h = n; }
      units[foe].hex = h; occTouch();
      units[foe].tbSeen = { [allyOf(1)]: h };   // a last-seen ghost: honest intel, no sixth sense
    }
    tbUpdateIntel();
    const loose = tbAiObjective(ai);
    const before = hexDistance(units[ai].hex, flag.hex);
    const bm = tbAIBestMove(ai);
    const towardFlag = hexDistance(bm.hex, flag.hex);
    const known = [{ hex: units[foe].hex, team: units[foe].team, type: units[foe].type }];
    const exposedAtPick = tbAiExposure(bm.hex, known, ai);
    flag.carrier = ai;                                   // now give him the flag
    const goal = ctfGoalHex(units[ai].team, units[ai].hex);
    const carry = tbAiObjective(ai);
    const bm2 = tbAIBestMove(ai);
    const out = { looseHex: loose && loose.hex, flagHex: flag.hex, before, towardFlag, exposedAtPick, carryHex: carry && carry.hex, goal, homeBefore: hexDistance(units[ai].hex, goal), homeAfter: hexDistance(bm2.hex, goal) };
    flag.carrier = null;
    return out;
  }));
  assert.equal(ctf.looseHex, ctf.flagHex, 'with the flag loose, the AI\'s errand is the flag hex');
  assert.ok(ctf.towardFlag < ctf.before, 'a move that does not CLOSE on a loose flag is the old bot -- `<=` would also pass for standing still, which is what tbAIBestMove returns when nothing scores');
  assert.ok(Number.isInteger(ctf.exposedAtPick), 'the exposure of the chosen hex must be computable -- the threat term has to be live for this check to mean anything');
  assert.equal(ctf.carryHex, ctf.goal, 'carrying, the errand becomes the enemy base');
  assert.ok(ctf.homeAfter < ctf.homeBefore, 'a carrier must actually run the flag in');

  // --- 5. difficulty is reachable in turn-based at all ---
  const picker = await page.evaluate(() => {
    const row = CONTROL_GROUPS.find(g => g.key === 'difficulty');
    settings.mode = 'turns';
    return { shown: !row.when || !!row.when(), options: row.options.map(o => o[0]) };
  });
  assert.ok(picker.shown, 'the AI skill row must be visible in turn-based -- it was hidden, and every match played one fixed script');
  assert.deepEqual(picker.options, ['recruit', 'regular', 'veteran']);

  // --- 6. manual fire: the ring carries it, and it is a real turn action ---
  await boot();
  const ring = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0);
    const acts = ringActionsFor(mine).map(a => a.k);
    const fire = ringActionsFor(mine).find(a => a.k === 'fire');
    fire.run();
    const armed = !!units[mine].slingArm;
    const label = ringActionsFor(mine).find(a => a.k === 'fire').lbl;
    fire.run();
    return { acts, armed, label, disarmed: !units[mine].slingArm, slot: RING_SLOTS.fire.join(',') };
  });
  assert.ok(ring.acts.includes('fire'), 'the turn-based ring must carry FIRE');
  assert.equal(ring.armed, true, 'the cell arms the slingshot on that trooper');
  assert.equal(ring.label, 'PULL', 'an armed cell has to say what the next gesture is');
  assert.equal(ring.disarmed, true, 'pressing it again must disarm -- a mode you cannot leave is the old EXP flag');
  assert.equal(ring.slot, '0,-1', 'FIRE sits in the top cell (HOLD\'s, which turn-based never uses)');

  const legality = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0);
    const theirs = units.findIndex(u => u.alive && u.team === 1);
    return {
      offSeat: tbExecuteSlingshot(theirs, 0),           // not the active seat
      armedOffSeat: tbArmSling(theirs)
    };
  });
  assert.equal(legality.offSeat, false, 'a manual shot from an off-seat trooper must be refused like every other turn action');
  assert.equal(legality.armedOffSeat, false, 'and so must arming one');

  const fired = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0);
    const before = shotFx.length, turn = tb.turn;
    const ok = tbExecuteSlingshot(mine, units[mine].faceAngle || 0);
    return { ok, added: shotFx.length - before, busy: tb.busy, turn };
  });
  assert.equal(fired.ok, true, 'a manual shot down the lane fires with no target at all -- the whole point');
  assert.ok(fired.added > 0, 'and it puts a real round on the board');
  assert.equal(fired.busy, true, 'it arms the busy latch like every other action, so the turn hands off');
  await page.waitForFunction(`tb && tb.turn > ${fired.turn}`, null, { timeout: 6000 })
    .catch(() => { throw new Error('a manual shot never handed the turn on.'); });

  // --- 7. the rubber band draws, and the laser stands down while it does ---
  const band = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0);
    const u = units[mine];
    _draggingSlingshot = true;
    _slingshotStart = { x: 0, y: 0, hex: u.hex, ui: mine, px: 40, py: 0 };
    const pulling = slingPulling(u), otherPulling = slingPulling(units.find((v, i) => v.alive && i !== mine));
    let threw = null; try { drawSlingBand(); } catch (e) { threw = String(e && e.message || e); }
    _draggingSlingshot = false; _slingshotStart = null;
    return { pulling, otherPulling, threw, quietAfter: slingPulling(u) };
  });
  assert.equal(band.pulling, true, 'the trooper being pulled must report as pulling -- that is what silences its laser');
  const blind = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0);
    const before = slingLaserOff(units[mine]);
    units[mine].slingArm = true;
    const armed = slingLaserOff(units[mine]);
    units[mine].slingArm = false;
    return { before, armed };
  });
  assert.equal(blind.before, false, 'an idle trooper keeps its laser and its lane');
  assert.equal(blind.armed, true, 'ARMED means blind: the laser, the lane cone and the peek edges all key off this one answer (Ian: "the red laser disappears but the blue laser remains")');
  assert.equal(band.otherPulling, false, 'and no other trooper may lose its laser for it');
  assert.equal(band.threw, null, `drawSlingBand threw: ${band.threw}`);
  assert.equal(band.quietAfter, false, 'releasing the pull puts the laser back');

  // --- 8. an AI-vs-AI chess match still runs itself, at every tier ---
  for (const diff of ['recruit', 'veteran']) {
    await page.evaluate((d) => {
      TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;
      settings.difficulty = d; settings.seats = [true, true, true, true, true, true];
      newGame(); cullLobbyDummies(); tbStart(); setScreen('battle');
    }, diff);
    const start = await page.evaluate(() => tb.turn);
    await page.waitForFunction(`S && (S.over || tb.turn > ${start + 11})`, null, { timeout: 45000 })
      .catch(() => { throw new Error(`${diff}: an AI-vs-AI turn-based match stalled instead of playing itself.`); });
  }

  // --- 9. armed keeps a ONE-HEX stub of laser, so the muzzle is still readable ---
  const stub = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0);
    const u = units[mine];
    S.sel = mine;
    /* A CLEAR LANE, ON PURPOSE. The laser is cut by the first wall it meets, and newGame
       rerolls the map every run -- so measuring its LENGTH against a random board measures
       the board. Clear three hexes around the trooper and the number means what it says. */
    for (let h = 0; h < cells.length; h++) if (cells[h].wall && hexDistance(u.hex, h) <= 3) { cells[h].wall = false; cells[h].hard = false; }
    _wallGen = (typeof _wallGen === 'number' ? _wallGen + 1 : 1);
    const c0 = centers[u.hex];
    orderLook(mine, { x: c0.x + Math.cos(-0.6) * 200, y: c0.y + Math.sin(-0.6) * 200 });
    /* measure the DRAWN laser rather than a pixel: wrap the path calls for one
       drawOrderAndFocus and keep the longest segment that starts at the muzzle. */
    let dots = 0;
    const reach = () => {
      const mo = muzzleOff(u), c = unitRenderPos(u), ox = c.x + (mo ? mo.x : 0), oy = c.y + (mo ? mo.y : 0);
      const mt = ctx.moveTo.bind(ctx), lt = ctx.lineTo.bind(ctx), ar = ctx.arc.bind(ctx);
      let at = null, best = 0;
      dots = 0; ctx.arc = (x, y, r, ...rest) => { if (r < HEXR * .2) dots++; return ar(x, y, r, ...rest); };
      ctx.moveTo = (x, y) => { at = { x, y }; mt(x, y); };
      ctx.lineTo = (x, y) => { if (at && Math.hypot(at.x - ox, at.y - oy) < 2) best = Math.max(best, Math.hypot(x - ox, y - oy)); lt(x, y); };
      try { drawOrderAndFocus(u, true); } finally { ctx.moveTo = mt; ctx.lineTo = lt; ctx.arc = ar; }
      return best;
    };
    u.slingArm = false; const open = reach();
    u.slingArm = true; const armed = reach();
    u.slingArm = false;
    return { open: +open.toFixed(1), armed: +armed.toFixed(1), hex: +(HEXR * 1.55).toFixed(1), dots };
  });
  assert.ok(stub.armed > 0, 'an armed trooper must still draw SOME laser -- the stub is how the muzzle flip stays readable');
  assert.ok(Math.abs(stub.armed - stub.hex) < 2, `the armed laser is one hex long: ${stub.armed} against ${stub.hex}`);
  assert.ok(stub.open > stub.hex * 2, `and an un-armed trooper still gets the full thread: ${stub.open}`);
  assert.equal(stub.dots, 0, 'the laser ends where it ends -- no bead on the end of it (Ian 2026-08-28: "lose the circle at the end of the laser")');

  // --- 10. the muzzle port holds its last clear facet instead of flipping into the wall ---
  const port = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0), u = units[mine];
    const nb = (adj[u.hex] || []).find(h => h >= 0 && !unitAt(h));
    cells[nb].wall = true; cells[nb].hard = false; cells[nb].wtype = 0; cells[nb].dmg = 0;
    _wallGen = (typeof _wallGen === 'number' ? _wallGen + 1 : 1);
    const off = bodyPortConfig(u.type).blackFacet, base = hexAngle(u.hex, nb);
    delete u._portHold;
    let rawBlocked = 0, heldBlocked = 0;
    for (let k = -9; k <= 9; k++) {                       // a 7.5-degree sweep straight across the wall's bearing
      const a = base + k * (Math.PI / 24), f = facingFacet(a);
      if (facetWallBlocked(u.hex, f + portSlideWant(u, off, a))) rawBlocked++;
      if (facetWallBlocked(u.hex, f + portWantHeld(u, off, a))) heldBlocked++;
    }
    return { rawBlocked, heldBlocked, steps: 19 };
  });
  assert.ok(port.rawBlocked > 0, 'fixture: the raw slide must actually put the barrel in the wall, or this proves nothing');
  assert.equal(port.heldBlocked, 0,
    `sweeping across a wall must never leave the port in it -- raw ${port.rawBlocked}/${port.steps} blocked, held ${port.heldBlocked} (Ian: "it currently flips as soon as it reaches the wall, only to be shooting into the other side of the wall")`);

  assertNoPageErrors(errors);
  console.log('ok  turn-based AI (peaks, focus fire, threat, objective, tiers) + ring manual fire and its band');
}))().catch(error => { console.error(error); process.exit(1); });
