#!/usr/bin/env node
/* Ian, 2026-08-25: "I feel like the black muzzle is the only one that's
   respected, not the gray ... if you fire, no matter what, it should fire
   wherever the laser is pointing, even if it's going to hit a wall ... if
   you're touching a wall, those muzzles should slide in until you reach a
   certain point."

   Two separate claims, checked separately:
     A. a CENTRED port (f2:0, which is where four of five baked classes park
        their gray one) slides off a wall it is pressed against, exactly like
        the offset black port already did.
     B. a shot at a seen, in-range enemy is legal even when the ray ends in a
        barricade -- the geometry advises, it no longer vetoes. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors }) => {
  const out = await page.evaluate(() => {
    TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;
    settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
    settings.mode = 'turns'; settings.walls = 'sparse';
    settings.seats = [false, true, true, true, true, true];
    mp.active = false; mp.isHost = false; mp.myTeam = 0;
    newGame(); cullLobbyDummies(); tbStart(); setScreen('battle');

    const shooter = units.findIndex(u => u.alive && u.team === 0);
    const s = units[shooter];
    const hex = s.hex;
    // put a wall on one neighbour and aim straight at it
    const wallHex = (adj[hex] || []).find(h => h >= 0 && !unitAt(h));
    for (const h of adj[hex] || []) if (cells[h]) cells[h].wall = (h === wallHex);
    const c0 = centers[hex], cw = centers[wallHex];
    const aim = Math.atan2(cw.y - c0.y, cw.x - c0.x);
    s.aimA = aim; s.faceAngle = aim; s.focusSource = 'user';
    s.facing = aimDirFromVector(Math.cos(aim), Math.sin(aim));

    const cfg = bodyPortConfig(s.type);
    const f = facingFacet(aim);
    const noseBlocked = facetWallBlocked(hex, f);
    const centredPort = { type: s.type, blackFacet: cfg.blackFacet, grayFacet: cfg.grayFacet };

    // A. the CENTRED port: force offset 0 so the assertion is about the geometry,
    //    not about which drawing happens to be baked in today.
    const centredWant = portSlideWant(s, 0, aim);
    const centredSeat = ((f + centredWant) % 12 + 12) % 12;
    const centredClear = !facetWallBlocked(hex, centredSeat);

    // the black (offset) port must be untouched by this change
    const blackWant = portSlideWant(s, cfg.blackFacet, aim);

    // B. an enemy behind that wall, seen and in range, is still a legal shot
    const foe = units.findIndex(u => u.alive && u.team === 1);
    const beyondCands = (adj[wallHex] || []).filter(h => h >= 0 && h !== hex && !unitAt(h) && cells[h] && !cells[h].wall);
    const beyond = beyondCands.slice().sort((a, b) => {
      const ca = centers[a], cb = centers[b];
      return Math.abs(Math.atan2(ca.y - c0.y, ca.x - c0.x) - aim) - Math.abs(Math.atan2(cb.y - c0.y, cb.x - c0.x) - aim);
    })[0];
    units[foe].hex = beyond; occTouch();
    tbThreatDirty = true; tbUpdateIntel();
    const grp = allyOf(s.team);
    if (tbIntel && tbIntel.vis && tbIntel.vis.get(grp)) tbIntel.vis.get(grp).add(units[foe].hex);   // hold the sighting steady; this test is about the RAY, not about fog
    const outcome = tbOutcome(shooter, foe, null);
    const legal = tbCanExecuteShoot(shooter, foe);
    const why = tbNoShotWhy(shooter, foe);

    return {
      noseBlocked, centredPort, centredWant, centredClear, blackWant,
      dist: hexDistance(s.hex, units[foe].hex), range: WEAP[s.type].range,
      outcome: outcome && outcome.label, legal, why
    };
  });

  assert.equal(out.noseBlocked, true, 'fixture: the trooper must actually be facing a wall');
  assert.notEqual(out.centredWant, 0, 'a centred port pressed against a wall must slide off it');
  assert.equal(out.centredClear, true, 'the slid seat must be a facet no wall is touching');
  assert.ok(Math.abs(out.centredWant) <= 2, 'the slide is bounded -- "until you reach a certain point"');
  assert.ok(out.dist <= out.range, 'fixture: the enemy must be inside weapon range');
  assert.equal(out.outcome, 'WALL', 'fixture: the ray at that enemy must genuinely end in the barricade');
  assert.equal(out.legal, true, 'a shot into a wall is the player\'s call now, not a refusal');

  assertNoPageErrors(errors);
  console.log(`ok  muzzle ports: centred port slides ${out.centredWant} facets clear (black ${out.blackWant}); WALL lanes are firable`);
}))().catch(error => { console.error(error); process.exit(1); });
