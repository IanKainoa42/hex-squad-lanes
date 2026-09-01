#!/usr/bin/env node
/* Regression for EXP.classMove (2026-08-26): real-time borrows turn-based's
   chess-piece movement lattice.

   Three things are worth a test rather than an eyeball. (1) The flag OFF must
   leave real-time exactly as it was -- this is the whole safety property of
   shipping it behind a toggle, and it is the one a later edit is most likely to
   break silently. (2) Each class must actually paint ITS pattern, not merely
   "some smaller set" -- a rook that has quietly degraded into a 4-step BFS
   still looks constrained on a screenshot. (3) A shotgun's knight jump must
   survive performWarp, whose per-step adjacency loop rejected it by
   construction before this change; that one is a hard geometric assertion
   (the trooper lands non-adjacent) and cannot be faked by a passing render. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors }) => {
  const boot = classMove => page.evaluate(cm => {
    TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;   // standing rule: silence any scripted run
    EXP.classMove = cm;
    settings.format = '1v1'; settings.squad = 'custom';
    settings.customSquad = ['sniper', 'rifle', 'shotgun', 'shield', 'burst', 'rifle'];
    settings.objective = 'tdm'; settings.mode = 'teleport'; settings.walls = 'sparse';
    settings.seats = [false, true, true, true, true, true];
    mp.active = false; mp.isHost = false; mp.myTeam = 0;
    newGame(); cullLobbyDummies(); setScreen('battle');
    /* THE SIM STAYS STOPPED. One tick of updateSim runs tryNotice and lays down
       contact memory that outlives clearing every unit's `seen` set -- three
       enemies came back unitKnownToTeam:true on a board where nothing had
       moved, rtInContact fired, and every class measured 2 instead of its
       pattern. A reach map needs no running sim; refreshReach is synchronous. */
    rt.phase = 'combat'; rt.running = false;
    return { board: settings.board, hexes: cells.length };
  }, classMove);

  /* Reach for one of my troopers of a given class, measured the way the player
     sees it: select the trooper, let refreshReach paint, read reachMap. Enemies
     are parked far away first -- rtInContact collapses every class to the
     shuffle ring by design, and that rule would otherwise mask the patterns. */
  const reachFor = type => page.evaluate(t => {
    const mine = units.findIndex(u => u.alive && u.team === 0 && u.type === t);
    if (mine < 0) return { error: 'no ' + t + ' on team 0' };
    /* PARK the rest of the board, never KILL it. Wiping the opposition ends the
       match: the win check fires from updateSim between two page.evaluate calls
       and S.over then freezes every later refreshReach, so the FIRST class
       measured passes and every one after it silently reads an empty map. Hold
       the sim still and move bodies out of the way instead -- far enough that
       rtInContact cannot fire and collapse the pattern to the shuffle ring. */
    rt.running = false; S.over = false; busy = false;
    /* AND WIPE CONTACT KNOWLEDGE. Parking bodies on the rim is not enough: a
       sniper reaches 13 hexes on a board only 16 across, so rtInContact still
       fired and collapsed every class to the shuffle ring -- which is correct
       game behaviour and exactly what makes it a bad fixture for measuring the
       patterns. The clamp gets its own assertion further down instead. */
    for (const z of units) z.seen = new Set();
    _knowMemo.t = 0; _knowMemo.map.clear();   /* unitKnownToTeam memoizes for 150ms, so wiping `seen` alone left three enemies reading known:true and rtInContact clamped every class to 2 */
    const centre = hexAt(0,0);
    /* CLEAR THE BOARD ENTIRELY. Parking bodies on the rim put friendlies and
       enemies within 3 hexes of each other, which is its own unitKnownToTeam
       path -- the enemy went "known" again and the sniper's 13-hex cone caught
       it, collapsing the rook to a shuffle, intermittently and in whichever
       class happened to be measured first. Emptying the board is safe only
       because the sim is stopped: the win check lives in updateSim and nothing
       is driving it. The contact clamp gets its own fixture below. */
    for (let j = 0; j < units.length; j++) if (j !== mine) units[j].alive = false;
    const u = units[mine];
    u.moveCooldown = 0; u.hex = centre; u.order = []; u.suppressing = false; u.pinnedMs = 0;
    __hslClearBoard();   /* a clean floor: walls are tested separately by the knight case. Field-by-field and
                            _wallGen-bumping -- `c.wall=false` alone leaves the rim shards, the core and a stale
                            memo generation behind, and settings.walls='none' does not clear anything at all
                            (the generator only reads it to pick a density). */
    occTouch(); S.sel = mine; refreshReach();
    const start = u.hex;
    /* TWO SURFACES, MEASURED SEPARATELY AND ON PURPOSE. pathReach is the
       lattice -- the thing the mover and the AI both consult. reachMap is the
       PAINT, and in teleport mode with the flag off it is deliberately empty
       (you free-drag anywhere and learn the price afterwards). Reading only the
       paint is what made the first draft of this test assert 0 === 3. */
    const lat = pathReach(mine);
    return {
      i: mine, start,
      max: Math.max(0, ...[...lat.keys()].map(h => hexDistance(start, h))),
      count: lat.size,
      painted: reachMap.size,
    };
  }, type);

  // --- 1. FLAG OFF: real-time is untouched, every class reaches the same omni set ---
  const off = await boot(false);
  assert.equal(off.board, 8, 'DEFAULT_BOARD should now be 8 (9 hexes a side)');
  assert.equal(off.hexes, 217, `radius-8 board should build 217 hexes, got ${off.hexes}`);

  /* A FRESH BOARD PER CLASS. reachFor empties the board to isolate the pattern,
     so the class measured after it would find no trooper of its own type. */
  const offReach = {};
  for (const t of ['sniper', 'shotgun', 'shield', 'burst']) { await boot(false); offReach[t] = await reachFor(t); }
  for (const t of Object.keys(offReach)) {
    assert.ok(!offReach[t].error, offReach[t].error);
    assert.equal(offReach[t].max, 3, `flag OFF: ${t} should keep the plain 3-hex omni reach, got ${offReach[t].max}`);
  }
  const offCounts = new Set(Object.values(offReach).map(r => r.count));
  assert.equal(offCounts.size, 1, `flag OFF: every class must reach an identical set, got sizes ${[...offCounts].join('/')}`);
  for (const t of Object.keys(offReach)) {
    assert.equal(offReach[t].painted, 0, `flag OFF: teleport must keep painting no green map (${t} painted ${offReach[t].painted})`);
  }

  // --- 2. FLAG ON: each class paints its own piece ---
  const on = {};
  for (const t of ['sniper', 'shotgun', 'shield', 'burst']) { await boot(true); on[t] = await reachFor(t); }

  /* Rook: everything beyond the shuffle ring sits on one of the 6 straight
     axes. Asserting the GEOMETRY, not just a smaller count -- a degraded BFS
     would pass a count check and fail this one. */
  await boot(true); await reachFor('sniper');
  const rookOff = await page.evaluate(s => {
    const bad = [];
    for (const [h] of reachMap) {
      if (hexDistance(s, h) <= 1) continue;
      let axis = false;
      for (let d = 0; d < 6; d++) for (let k = 1; k <= 8; k++) if (hexShift(s, d, k) === h) axis = true;
      if (!axis) bad.push(h);
    }
    return bad;
  }, on.sniper.start);
  assert.equal(on.sniper.max, 4, `sniper rook should slide 4, got ${on.sniper.max}`);
  assert.deepEqual(rookOff, [], `sniper reached ${rookOff.length} hexes off its 6 axes — the rook has degraded into a BFS`);

  for (const t of ['sniper', 'shotgun', 'shield', 'burst']) {
    assert.ok(on[t].painted > 0, `flag ON: ${t} must paint a green reach map — a lattice you cannot see is a refusal generator`);
    assert.equal(on[t].painted, on[t].count, `flag ON: ${t} paints ${on[t].painted} hexes but the mover allows ${on[t].count} — the map and the lattice disagree`);
  }
  assert.equal(on.shield.max, 2, `shield king should stride 2, got ${on.shield.max}`);
  assert.ok(on.shield.count < offReach.shield.count, 'shield should reach strictly less ground than plain omni-3');
  assert.ok(on.sniper.count < offReach.sniper.count, 'sniper should reach strictly less ground than plain omni-3');

  // every class keeps its 1-hex shuffle in all six directions
  for (const t of ['sniper', 'shotgun', 'shield', 'burst']) {
    await boot(true); await reachFor(t);
    const ring = await page.evaluate(s => (adj[s] || []).filter(k => reachMap.has(k)).length, on[t].start);
    assert.equal(ring, 6, `${t} must keep all 6 shuffle steps on an open floor, got ${ring}`);
  }

  // --- 3. the knight jump clears a wall AND survives performWarp ---
  await boot(true);
  const jump = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0 && u.type === 'shotgun');
    rt.running = false; S.over = false; busy = false;
    /* AND WIPE CONTACT KNOWLEDGE. Parking bodies on the rim is not enough: a
       sniper reaches 13 hexes on a board only 16 across, so rtInContact still
       fired and collapsed every class to the shuffle ring -- which is correct
       game behaviour and exactly what makes it a bad fixture for measuring the
       patterns. The clamp gets its own assertion further down instead. */
    for (const z of units) z.seen = new Set();
    _knowMemo.t = 0; _knowMemo.map.clear();   /* unitKnownToTeam memoizes for 150ms, so wiping `seen` alone left three enemies reading known:true and rtInContact clamped every class to 2 */
    const centre = hexAt(0,0);
    /* CLEAR THE BOARD ENTIRELY. Parking bodies on the rim put friendlies and
       enemies within 3 hexes of each other, which is its own unitKnownToTeam
       path -- the enemy went "known" again and the sniper's 13-hex cone caught
       it, collapsing the rook to a shuffle, intermittently and in whichever
       class happened to be measured first. Emptying the board is safe only
       because the sim is stopped: the win check lives in updateSim and nothing
       is driving it. The contact clamp gets its own fixture below. */
    for (let j = 0; j < units.length; j++) if (j !== mine) units[j].alive = false;
    const u = units[mine];
    u.moveCooldown = 0; u.hex = centre; u.order = []; u.suppressing = false; u.pinnedMs = 0;
    __hslClearBoard();
    const start = u.hex;
    // wall off every neighbour: nothing can be reached on foot, only jumped
    for (const k of adj[start]) { cells[k].wall = true; cells[k].hard = true; }
    occTouch(); _wallGen++; S.sel = mine; refreshReach();
    const dests = [...reachMap.keys()];
    const far = dests.find(h => hexDistance(start, h) > 1);
    if (far == null) return { start, dests: dests.length, far: null };
    const path = reachMap.get(far).slice();
    const ok = performWarp(mine, path, true);
    return { start, dests: dests.length, far, pathLen: path.length,
             adjacent: (adj[start] || []).includes(far), dist: hexDistance(start, far),
             ok, landed: units[mine].hex, warpDistance: units[mine].warpDistance };
  });
  assert.ok(jump.far != null, 'shotgun boxed in by walls should still have a knight jump available');
  assert.equal(jump.adjacent, false, 'the knight destination must not be adjacent — that is the whole point');
  assert.equal(jump.pathLen, 2, `a knight jump is one leg, got a ${jump.pathLen}-element route`);
  assert.equal(jump.ok, true, 'performWarp rejected the knight jump — the per-step adjacency loop is still gating it');
  assert.equal(jump.landed, jump.far, 'the trooper did not land on its knight destination');
  assert.equal(jump.warpDistance, jump.dist,
    `knight jump priced itself as ${jump.warpDistance} hexes but crossed ${jump.dist} — steps is reading route length, not displacement`);

  // --- 4. contact collapses the pattern to the shuffle ring ---
  /* The clamp cannot live in rtMoveRange: pathReach ignores its maxSteps on the
     class-movement branch, so a sniper in a firefight would otherwise keep the
     full 4-hex slide. Put one enemy in its cone and the rook must go. */
  await boot(true);
  const clamp = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0 && u.type === 'sniper');
    const foe = units.findIndex(u => u.alive && u.team !== 0);
    rt.running = false; S.over = false; busy = false;
    for (let j = 0; j < units.length; j++) if (j !== mine && j !== foe) units[j].alive = false;
    const centre = hexAt(0,0);
    __hslClearBoard();
    const u = units[mine], e = units[foe];
    u.moveCooldown = 0; u.hex = centre; u.order = []; u.suppressing = false; u.pinnedMs = 0;
    e.hex = hexShift(centre, 0, 2);                       // two hexes down axis 0, well inside sniper reach
    /* AIM THE WAY THE GAME AIMS. DIRS index, aimAngle index and faceAngle are
       three different spaces -- u.facing=0 with aimAngle(0) does NOT point down
       DIRS[0], so coverageInfo saw nothing and rtInContact stayed false. This is
       the same two-step the suppression intercept uses: pick the facing from the
       board, then take the angle from the real pixel centres. */
    u.facing = dirToward(u.hex, e.hex); u.faceAngle = aimAngle(u.facing);
    const _a = centers[u.hex], _b = centers[e.hex];
    if (_a && _b) { u.aimA = Math.atan2(_b.y - _a.y, _b.x - _a.x); u.faceAngle = u.aimA; }
    setUnitFocus(u, e.hex);
    for (const z of units) z.seen = new Set();
    units[mine].seen = new Set([foe]);                    // spotted, so unitKnownToTeam is true
    _knowMemo.t = 0; _knowMemo.map.clear();
    rt.visionGraceMs = 0; u.spawnProtMs = 0; e.spawnProtMs = 0; u.spawnSafe = false; e.spawnSafe = false;
    occTouch(); S.sel = mine; refreshReach();
    const lat = pathReach(mine);
    return { contact: rtInContact(mine),
             max: Math.max(0, ...[...lat.keys()].map(h => hexDistance(centre, h))),
             size: lat.size };
  });
  assert.equal(clamp.contact, true, 'fixture is wrong: the sniper should be in contact with an enemy 2 hexes down its own facing');
  assert.equal(clamp.max, 1, `a sniper in contact must collapse to the 1-hex shuffle, still reaching ${clamp.max}`);
  assert.ok(clamp.size <= 6, `contact reach should be the 6-ring at most, got ${clamp.size}`);

  // --- 5. turn-based is untouched by the classReach refactor ---
  /* The shield branch was rewritten from a hand-rolled two-level nested loop
     into a KING-step BFS so the dial could drive it. The reachable SET is
     identical, but the old loop's stored path for an adjacent hex depended on
     iteration order and could come back as a 3-element dogleg. Asserting the
     shape rather than trusting the reasoning: tbValidNetworkMovePath demands an
     exact array match against tbClassReach, so path shape is load-bearing. */
  const tb5 = await page.evaluate(() => {
    TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;
    settings.format = '1v1'; settings.squad = 'custom';
    settings.customSquad = ['sniper', 'rifle', 'shotgun', 'shield', 'burst', 'rifle'];
    settings.objective = 'tdm'; settings.mode = 'turns'; settings.walls = 'none';
    settings.seats = [false, true, true, true, true, true];
    mp.active = false; mp.isHost = false; mp.myTeam = 0;
    newGame(); cullLobbyDummies(); tbStart(); setScreen('battle');
    /* CLEAR THE BOARD BEFORE ANYTHING IS MEASURED, not just before the shield block.
       Both classes below are measured from hexAt(0,0) on what the assertions call "an
       empty open floor", and newGame() rolls a fresh map every run: measured over 200
       rolls, 5% of them wall all six neighbours of the centre, which empties
       tbClassReach and fired the bishop assertion for reasons that had nothing to do
       with the code under test. */
    __hslClearBoard();
    const measure = type => {
      const k = units.findIndex(u => u.team === 0 && u.type === type);
      if (k < 0) return null;
      const saveAlive = units.map(u => u.alive);
      units.forEach((u, j) => { u.alive = (j === k); });
      units[k].hex = hexAt(0,0); occTouch();
      const r = tbClassReach(k);
      const out = { longest: Math.max(0, ...[...r.values()].map(pth => pth.length)), cap: tbMoveRange(units[k]), size: r.size };
      units.forEach((u, j) => { u.alive = saveAlive[j]; });
      return out;
    };
    const burst = measure('burst');   /* the bishop is the one class whose stored path comes from shortestSubPath rather than its own step count, so it is the only place a raised dial can push a route past tbValidNetworkMovePath's cap */
    const wallsLeft = cells.filter(c => c && c.wall).length;
    const mine = units.findIndex(u => u.alive && u.team === 0 && u.type === 'shield');
    for (let j = 0; j < units.length; j++) if (j !== mine) units[j].alive = false;
    const centre = hexAt(0,0);
    units[mine].hex = centre; occTouch();
    const reach = tbClassReach(mine);
    const adjacent = (adj[centre] || []);
    return {
      centre,
      set: [...reach.keys()].map(h => hexDistance(centre, h)).sort(),
      adjDirect: adjacent.filter(k => reach.has(k) && reach.get(k).length === 2).length,
      adjTotal: adjacent.filter(k => reach.has(k)).length,
      firstHexAlwaysStart: [...reach.values()].every(pth => pth[0] === centre),
      longest: Math.max(...[...reach.values()].map(pth => pth.length)),
      moveRangeCap: tbMoveRange(units[mine]),
      burst, wallsLeft, clsBishop: TUNE.clsBishop,
    };
  });
  assert.equal(tb5.adjTotal, 6, `TB shield on an open floor should reach all 6 neighbours, got ${tb5.adjTotal}`);
  assert.equal(tb5.adjDirect, 6, `TB shield should store a DIRECT 2-element path to each neighbour, got ${tb5.adjDirect} of 6`);
  assert.equal(tb5.firstHexAlwaysStart, true, 'every stored TB path must begin on the trooper\'s own hex');
  assert.equal(Math.max(...tb5.set), 2, `TB shield king must still stride exactly 2, got ${Math.max(...tb5.set)}`);
  assert.equal(tb5.set.length, 18, `TB shield should reach 18 hexes within 2 on an open floor, got ${tb5.set.length}`);
  assert.ok(tb5.longest - 1 <= tb5.moveRangeCap,
    `a stored TB shield path of ${tb5.longest - 1} steps exceeds tbMoveRange's ${tb5.moveRangeCap} cap — tbValidNetworkMovePath would reject the game's own route`);
  assert.equal(tb5.wallsLeft, 0, 'fixture is wrong: the board was not cleared before the classes were measured');
  /* Pinned to the lattice the dial describes rather than `> 0`: six diagonals walked
     clsBishop steps each, plus the six king-step neighbours tbClassReach adds. `> 0`
     passes on a board that has walled five of the six diagonals away, which is exactly
     how a bad roll used to slip through as a pass on the other 95% of runs. */
  assert.ok(tb5.burst, 'no burst trooper in the fixture squad');
  assert.equal(tb5.burst.size, 6 * tb5.clsBishop + 6,
    `TB bishop on an open floor should reach ${6 * tb5.clsBishop + 6} hexes (6 diagonals x ${tb5.clsBishop} + 6 neighbours), got ${tb5.burst.size}`);
  assert.ok(tb5.burst.longest - 1 <= tb5.burst.cap,
    `a stored TB bishop path of ${tb5.burst.longest - 1} steps exceeds tbMoveRange's ${tb5.burst.cap} cap — the bishop routes through shortestSubPath, so a raised clsBishop can outrun the network validator`);

  // --- 6. THE SHIPPED DEFAULT IS ON, and stays on across a whole match ---
  /* Every section above SETS EXP.classMove, so none of them can catch the flag
     arriving in the WRONG state -- a default that never flipped, a missing
     migration sentinel, or a bake gone the other way would sail through all
     five. This one boots a page the way an App Store download boots: nothing in
     hsl_exp, no assignment, no toggle. It asserts BEHAVIOUR as well as the flag,
     because `classMove:true` next to a lattice that never runs is exactly the
     silent no-op the _cls1 sentinel exists to prevent -- a sniper on an open
     floor must reach the rook's 4, not the plain omni 3. And it plays one match
     out to S.over before re-reading, since "after a game" is the half a
     boot-time flag check cannot answer. */
  await page.addInitScript(() => {
    let clock = 0;
    globalThis.__advanceHslPerformanceNow = value => { clock += value; };
    Object.defineProperty(performance, 'now', { value: () => clock });
    let seed = 7;
    Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  });
  await page.reload({ waitUntil: 'load' });
  const shipped = await page.evaluate(() => {
    TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;
    const start = () => {
      settings.format = '1v1'; settings.squad = 'custom';
      settings.customSquad = ['sniper', 'rifle', 'shotgun', 'shield', 'burst', 'rifle'];
      settings.objective = 'tdm'; settings.mode = 'teleport'; settings.walls = 'sparse';
      settings.seats = [false, true, true, true, true, true];
      mp.active = false; mp.isHost = false; mp.myTeam = 0;
      newGame(); cullLobbyDummies(); setScreen('battle');
    };
    const sniperReach = () => {
      const mine = units.findIndex(u => u.alive && u.team === 0 && u.type === 'sniper');
      if (mine < 0) return null;
      const alive = units.map(u => u.alive);
      units.forEach((u, j) => { u.alive = (j === mine); });
      units[mine].hex = hexAt(0, 0); units[mine].order = []; units[mine].moveCooldown = 0;
      __hslClearBoard();
      for (const z of units) z.seen = new Set();
      _knowMemo.t = 0; _knowMemo.map.clear(); occTouch();
      const lat = pathReach(mine), from = units[mine].hex;
      const max = Math.max(0, ...[...lat.keys()].map(h => hexDistance(from, h)));
      units.forEach((u, j) => { u.alive = alive[j]; }); occTouch();
      return max;
    };
    const out = { defaultFlag: EXP_DEFAULTS.classMove, baked: EXP_BAKED.includes('classMove'), boot: EXP.classMove };
    start();
    rt.phase = 'setup'; out.setup = classMoveOn();
    rt.phase = 'combat'; rt.running = true; rt.countdownMs = 0;
    out.combat = classMoveOn(); out.combatReach = sniperReach();
    const target = TUNE.wreckTarget; TUNE.wreckTarget = 2;
    start(); S.ai = Array(S.players).fill(true); startWave();
    rt.running = true; rt.countdownMs = 0;
    out.ticks = 0;
    for (; out.ticks < 40000 && !S.over; out.ticks++) { __advanceHslPerformanceNow(50); GT += 50; updateSim(50); }
    out.matchOver = S.over; out.afterGame = classMoveOn();
    TUNE.wreckTarget = target;
    start(); rt.phase = 'combat'; rt.running = true; rt.countdownMs = 0;
    out.nextGame = classMoveOn(); out.nextGameReach = sniperReach();
    /* MULTIPLAYER RUNS THE LATTICE TOO (2026-08-28). classMoveOn used to carry a
       flat `!mp.active`, so every online match silently fell back to the plain
       omni ring -- and because invite links point at WEB_PLAY_URL?room=CODE and
       Catalyst multiplayer hands off to the same page, the web build was where
       players met that fallback most. Assert BEHAVIOUR, not just the predicate:
       a sniper must still reach the rook's 4 with mp.active set, or the gate has
       simply moved somewhere further down. */
    mp.active = true;
    out.mpOn = classMoveOn(); out.mpReach = sniperReach();
    mp.active = false;
    const raw = JSON.parse(localStorage.getItem('hsl_exp') || '{}');
    out.stored = raw.classMove; out.migrated = raw._cls1;
    return out;
  });
  assert.equal(shipped.defaultFlag, true, 'EXP_DEFAULTS.classMove must ship true — class movement graduated 2026-08-26');
  assert.equal(shipped.baked, true, 'classMove must be in EXP_BAKED — it graduated 2026-08-28, and the bake is what makes it safe online: a flag every device forces true cannot differ between host and guest');
  assert.equal(shipped.boot, true, 'a fresh install booted without class movement');
  assert.equal(shipped.stored, true, 'the bootstrap wrote classMove:false into hsl_exp on a fresh install');
  assert.equal(shipped.migrated, 1, 'the _cls1 one-time migration never ran — a stored classMove:false from b312 would beat the new default and the flip ships as a silent no-op');
  assert.equal(shipped.setup, false, 'class movement must stay off during setup regardless of the flag');
  assert.equal(shipped.combat, true, 'a fresh install did not use class movement in combat');
  assert.equal(shipped.combatReach, 4, `default build: sniper reached ${shipped.combatReach}, expected the rook's 4 — the flag is on but the lattice is not running`);
  assert.equal(shipped.matchOver, true, `fixture is wrong: the default-build match never finished (${shipped.ticks} ticks)`);
  assert.equal(shipped.afterGame, true, 'class movement switched itself off over the course of a match');
  assert.equal(shipped.nextGame, true, 'class movement was off for the match after a completed game');
  assert.equal(shipped.mpOn, true, 'class movement is still gated off in multiplayer — the !mp.active term was removed 2026-08-28 when the flag was baked');
  assert.equal(shipped.mpReach, 4, `multiplayer: sniper reached ${shipped.mpReach}, expected the rook's 4 — the predicate says on but the lattice is not running online`);

  /* --- 7. A STALE SAVED `false` MUST LOSE TO THE BAKE ---
     This is the whole point of EXP_BAKED and the one thing the section above
     cannot see: it boots a clean install, where the default and the _cls1
     sentinel would both have produced `true` anyway. The population that
     actually matters is the device that opened the Experiments panel and turned
     class movement OFF while it was still a toggle. That device carries
     classMove:false AND _cls1:1, so the one-time migration is spent and will
     not rescue it -- only the bake will. Seed exactly that state and reload. */
  await page.addInitScript(() => {
    localStorage.setItem('hsl_exp', JSON.stringify({
      glRender: true, shapeSheet: false, slingshotAim: false, shardArmor: true,
      triShapes: true, varSize: true, wedgeCover: true, shieldWall: true,
      freeAim: true, liveArmor: true, hingeArmor: true, perfHud: false,
      classMove: false, _gl1: 1, _cls1: 1, _lar1: 1
    }));
  });
  await page.reload({ waitUntil: 'load' });
  const stale = await page.evaluate(() => {
    TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;
    settings.format = '1v1'; settings.squad = 'custom';
    settings.customSquad = ['sniper', 'rifle', 'shotgun', 'shield', 'burst', 'rifle'];
    settings.objective = 'tdm'; settings.mode = 'teleport'; settings.walls = 'sparse';
    settings.seats = [false, true, true, true, true, true];
    mp.active = false; newGame(); cullLobbyDummies(); setScreen('battle');
    rt.phase = 'combat'; rt.running = false;
    return {
      flag: EXP.classMove,
      on: classMoveOn(),
      panelRow: EXP_META.some(r => r[0] === 'classMove'),
      rewritten: (JSON.parse(localStorage.getItem('hsl_exp') || '{}')).classMove
    };
  });
  assert.equal(stale.flag, true, 'a device that had toggled class movement OFF came back with it still off — EXP_BAKED is not forcing the flag');
  assert.equal(stale.on, true, 'the baked flag is true but classMoveOn still refuses on a previously-opted-out device');
  assert.equal(stale.panelRow, false, 'classMove still has an Experiments row — a baked flag with a live toggle is a switch that lies');
  assert.equal(shipped.nextGameReach, 4, `after a game: sniper reached ${shipped.nextGameReach}, so the lattice stopped applying`);

  assertNoPageErrors(errors);
  console.log(`PASS class movement — board ${off.board} (${off.hexes} hexes) · rook ${on.sniper.max} · king ${on.shield.max} · knight jump ${jump.dist} hexes over a sealed ring · shipped default ON (rook ${shipped.combatReach}) before, during and after a ${shipped.ticks}-tick match`);
}))().catch(err => { console.error(err); process.exit(1); });
