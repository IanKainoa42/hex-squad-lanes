#!/usr/bin/env node
/* 10v10 (2026-08-27, Ian: "for a free 1v1 10 vs 10 mode needs to happen").

   The failure this exists to catch is silent: placement picks the nearest UNUSED
   cell inside the deployment zone, and a radius-1 corner holds seven. Field ten
   without growing the zone and the eighth trooper gets handed hex -1 -- a unit
   standing nowhere, with no error anywhere. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors }) => {
  const deploy = await page.evaluate(() => {
    TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;   // standing rule: silence any scripted run
    settings.format = '1v1'; settings.squad = 'ten'; settings.objective = 'tdm';
    settings.mode = 'teleport'; settings.walls = 'plenty';
    settings.seats = [false, true, true, true, true, true];
    mp.active = false; mp.isHost = false; mp.myTeam = 0;
    newGame(); cullLobbyDummies(); setScreen('battle');
    const hexes = units.map(u => u.hex);
    return {
      total: units.length,
      perTeam: [0, 1].map(t => units.filter(u => u.team === t).length),
      badHex: units.filter(u => u.hex == null || u.hex < 0 || !cells[u.hex]).length,
      dupes: hexes.filter((h, i) => hexes.indexOf(h) !== i).length,
      allInZone: units.every(u => deploymentZoneHas(u.team, u.hex)),
      onWall: units.filter(u => cells[u.hex] && cells[u.hex].wall).length,
      zoneRadius: deploymentZones[0].radius,
      zoneCells: deploymentZones[0].cells.length,
      classes: [...new Set(units.map(u => u.type))].sort()
    };
  });
  assert.equal(deploy.total, 20, 'ten a side is twenty bodies -- exactly the battlefield cap, not over it');
  assert.deepEqual(deploy.perTeam, [10, 10]);
  assert.equal(deploy.badHex, 0, 'every trooper must stand on a real hex -- hex -1 is what an overfull zone produces, silently');
  assert.equal(deploy.dupes, 0, 'no two troopers may share a hex');
  assert.equal(deploy.allInZone, true, 'the whole platoon deploys inside its own corner');
  assert.equal(deploy.onWall, 0, 'nobody spawns inside a barricade');
  assert.equal(deploy.zoneRadius, 2, 'a platoon-sized squad switches the corner to radius 2');
  assert.equal(deploy.zoneCells, 19, 'radius 2 is 19 cells -- room for ten with the arrangement intact');
  assert.ok(deploy.classes.length >= 4, 'the platoon is a mixed force, not one class ten times');

  // --- free, and only in a duel ---
  const gate = await page.evaluate(() => {
    const out = { free: !proLocked('squad', 'ten'), sizes: {} };
    settings.format = '1v1'; settings.players = 2;
    out.cap2 = maxSquadSize(2); out.lockedDuel = squadCapLocked('ten');
    settings.format = '3-ffa'; settings.players = 3;
    out.cap3 = maxSquadSize(3); out.lockedFfa = squadCapLocked('ten');
    settings.players = 4; out.cap4 = maxSquadSize(4);
    settings.players = 5; out.cap5 = maxSquadSize(5);
    settings.players = 6; out.cap6 = maxSquadSize(6);
    settings.format = '6-2v2v2'; out.cap2v2v2 = maxSquadSize(6);
    settings.format = '1v1'; settings.players = 2; settings.squad = 'ten';
    out.inPicker = CONTROL_GROUPS.find(g => g.key === 'squad').options.some(o => o[0] === 'ten');
    return out;
  });
  assert.equal(gate.free, true, 'Ian asked for it FREE -- it must stay out of PRO_GATES.squad');
  assert.equal(gate.inPicker, true, 'and it has to be pickable in the setup sheet');
  assert.equal(gate.lockedDuel, false, 'ten is legal in a duel');
  assert.equal(gate.lockedFfa, true, 'and locked everywhere else -- three squads of ten is 30 bodies');
  assert.equal(gate.cap2, 10, 'the duel ceiling moved to ten');
  assert.deepEqual([gate.cap3, gate.cap4, gate.cap5, gate.cap6, gate.cap2v2v2], [6, 5, 4, 3, 2],
    'every other format keeps the number it had before the ceiling moved');

  // --- and it plays: a live match with twenty bodies runs and resolves damage ---
  await page.evaluate(() => {
    settings.squad = 'ten'; settings.seats = [true, true, true, true, true, true];
    newGame(); cullLobbyDummies(); setScreen('battle'); startPreparedBattle(); rt.running = true;
  });
  await page.waitForFunction('units.filter(u=>!u.alive).length > 0 || (S && S.over)', null, { timeout: 30000 })
    .catch(() => { throw new Error('a 10v10 match produced no casualties at all -- the squads never engaged.'); });
  const live = await page.evaluate(() => {
    const t = []; for (let k = 0; k < 30; k++) { const a = performance.now(); draw(); t.push(performance.now() - a); }
    t.sort((x, y) => x - y);
    return { phase: rt.phase, alive: units.filter(u => u.alive).length, drawMed: +t[15].toFixed(2) };
  });
  assert.ok(live.alive < 20, 'twenty went in, fewer are standing');
  assert.ok(live.drawMed < 12, `draw() at twenty bodies must stay inside a frame here: ${live.drawMed}ms (desktop figure -- device is the real test)`);

  assertNoPageErrors(errors);
  console.log(`ok  10v10 platoon — 20 deployed clean in a radius-2 corner · free · duel-only · fights (draw ${live.drawMed}ms)`);
}))().catch(error => { console.error(error); process.exit(1); });
