#!/usr/bin/env node
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

function assert(value, message) {
  if (!value) throw new Error(message);
}

function same(actual, expected, message) {
  const got = JSON.stringify(actual);
  const want = JSON.stringify(expected);
  if (got !== want) throw new Error(`${message}: expected ${want}, got ${got}`);
}

(async () => withGamePage({ viewport: { width: 1280, height: 800 } }, async ({ page, errors, url }) => {
  await page.addInitScript(() => {
    let assigned;
    Object.defineProperty(globalThis, 'HSLStorage', {
      configurable: true,
      get() { return assigned; },
      set(api) {
        assigned = {
          ...api,
          create(storage) {
            const adapter = api.create(storage);
            globalThis.__hslStoreCalls = [];
            return new Proxy(adapter, {
              get(target, property) {
                const value = target[property];
                if (typeof value !== 'function') return value;
                return (...args) => {
                  const snapshot = args.map(argument => {
                    try { return JSON.parse(JSON.stringify(argument)); } catch (_) { return argument; }
                  });
                  globalThis.__hslStoreCalls.push([String(property), ...snapshot]);
                  return value(...args);
                };
              }
            });
          }
        };
      }
    });
  });

  const seeded = {
    hsl_statpat: JSON.stringify({ rifle: { hp: 9 } }),
    hsl_devsquads: JSON.stringify({ 0: ['rifle'] }),
    hsl_usettings_v1: JSON.stringify({ autoReady: true, ordersSec: 11, ignored: 'future' }),
    hsl_dockSide: 'left',
    hsl_diff: 'veteran',
    hsl_mycolor: '2',
    hsl_custom: JSON.stringify(['sniper', 'rifle', 'rifle', 'shield', 'burst', 'shotgun']),
    hsl_muted: '1',
    hsl_pro: '1',
    hsl_bodypat: JSON.stringify({ 'rifle|s': { '0': 2 } }),
    hsl_keys: JSON.stringify({ fire: 'KeyF', futureBinding: 'KeyQ' }),
    hsl_lastsong: 'march-family',
    hsl_tip: '7',
    hsl_exp: JSON.stringify({ shapeSheet: true, triShapes: false, liveArmor: false, futureExperiment: 'keep' }),
    hsl_tune: JSON.stringify({
      futureTune: 42,
      tbBite: 0.1,
      tbDeep: 0.2,
      tbSlotMs: 33,
      regroupPace: 1,
      wallDark: 0,
      recoilShots: 4,
      recoilCoolS: 2,
      cohesionMove: 0.99,
      braceFire: 0.99,
      ringPlateHp: 999,
      lensK: 1.2,
      lensFlat: 0.33
    }),
    hsl_guidance_v1: JSON.stringify({ dismissed: true, moved: true, aimed: false }),
    hsl_zomboids_tutorial_v1: '1',
    hsl_record_v1: JSON.stringify({ games: 8, w: 3, l: 'bad', kills: 21, bestWave: 5, future: 99 }),
    hsl_onboarding_v1: '1',
    hsl_cid: 'stable-client-id',
    hsl_room_v1: JSON.stringify({ code: 'ABCD', host: true, t: Date.now() }),
    hsl_callsign: 'HAWK',
    hsl_shardpat: 'retired-a',
    hsl_shardpat_v: 'retired-b',
    unrelated_key: 'leave-me-alone'
  };

  await page.evaluate(values => {
    localStorage.clear();
    for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value);
  }, seeded);
  await page.reload({ waitUntil: 'load' });

  const loaded = await page.evaluate(() => ({
    storageApi: typeof globalThis.HSLStorage === 'object',
    adapterApi: typeof store === 'object' && Object.keys(store).sort(),
    statpat: STATPAT,
    devSquads: DEV_SQUADS,
    uset: USET,
    dockSide: settings.dockSide,
    difficulty: settings.difficulty,
    myColor: settings.myColor,
    customSquad: settings.customSquad,
    muted: AUDIO_MUTED,
    pro: PRO,
    bodypat: BODYPAT,
    keymapFire: KEYMAP.fire,
    keymapFuture: KEYMAP.futureBinding,
    tip: _tipN,
    retiredShard: localStorage.getItem('hsl_shardpat'),
    retiredShardVersion: localStorage.getItem('hsl_shardpat_v'),
    unrelated: localStorage.getItem('unrelated_key'),
    guideState: guideState,
    tutorialSeen: tutorialSeen(),
    record: record,
    onboardingSeen: onboardingSeen(),
    clientId: myClientId(),
    room: mpSavedRoom(),
    callsign: myCallsign,
    exp: EXP,
    tune: TUNE,
    persistedKeys: Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index)).filter(Boolean).sort(),
    storeCalls: globalThis.__hslStoreCalls.slice()
  }));

  assertNoPageErrors(errors);
  assert(loaded.storageApi, 'storage adapter classic script was not loaded before the game');
  same(loaded.adapterApi, ['readJSON', 'readNumber', 'readString', 'remove', 'writeJSON', 'writeNumber', 'writeString'], 'unexpected bound storage adapter API');
  same(loaded.statpat, { rifle: { hp: 9 } }, 'STATPAT did not load from its existing JSON key');
  same(loaded.devSquads, { 0: ['rifle'] }, 'DEV_SQUADS did not load from its existing JSON key');
  same(loaded.uset, { autoReady: true, ordersSec: 11 }, 'USET must copy only known defaults');
  assert(loaded.dockSide === 'left', 'dock-side preference did not survive reload');
  assert(loaded.difficulty === 'veteran', 'difficulty preference did not survive reload');
  assert(loaded.myColor === 2, 'validated numeric color did not survive reload');
  same(loaded.customSquad, ['sniper', 'rifle', 'rifle', 'shield', 'burst', 'shotgun'], 'custom squad shape changed');
  assert(loaded.muted === true, 'mute sentinel must retain exact 1 semantics');
  assert(loaded.pro === true, 'Pro sentinel must retain exact 1 semantics');
  same(loaded.bodypat, { 'rifle|s': { 0: 2 } }, 'body patterns did not retain arbitrary keys');
  assert(loaded.keymapFire === 'KeyF' && loaded.keymapFuture === 'KeyQ', 'key map shallow-merge semantics changed');
  assert(loaded.tip === 8, 'tip cursor did not retain decimal-number semantics through the initial home-tip advance');
  assert(loaded.retiredShard === null && loaded.retiredShardVersion === null, 'retired shard keys were not evicted');
  assert(loaded.unrelated === 'leave-me-alone', 'migration clobbered an unrelated key');
  same(loaded.guideState, { dismissed: false, moved: true, aimed: false }, 'persisted guide dismissal was not neutralized');
  assert(loaded.tutorialSeen === true && loaded.onboardingSeen === true, 'tutorial/onboarding sentinels changed');
  same(loaded.record, { games: 8, w: 3, l: 0, kills: 21, lost: 0, bestWave: 5, streak: 0, bestStreak: 0 }, 'record finite-field filtering changed');
  assert(loaded.clientId === 'stable-client-id', 'stable client id did not survive reload');
  assert(loaded.room && loaded.room.code === 'ABCD' && loaded.room.host === true, 'valid saved room did not survive reload');
  assert(loaded.callsign === 'HAWK', 'allowed callsign did not survive reload');
  for (const key of ['hsl_guidance_v1', 'hsl_zomboids_tutorial_v1', 'hsl_record_v1', 'hsl_onboarding_v1', 'hsl_cid', 'hsl_room_v1', 'hsl_callsign']) {
    assert(loaded.storeCalls.some(call => call[1] === key), `${key} initialization bypassed the bound storage adapter`);
  }
  assert(loaded.storeCalls.some(call => call[1] === 'hsl_exp'), 'hsl_exp initialization bypassed the bound storage adapter');
  assert(loaded.storeCalls.some(call => call[1] === 'hsl_tune'), 'hsl_tune initialization bypassed the bound storage adapter');
  assert(loaded.exp.shapeSheet === true && loaded.exp.futureExperiment === 'keep', 'EXP stored fields did not survive the defaults merge');
  for (const key of ['triShapes', 'varSize', 'wedgeCover', 'shieldWall', 'freeAim', 'hingeArmor', 'shardArmor', 'liveArmor']) {
    assert(loaded.exp[key] === true, `${key} was not forced by EXP_BAKED after the stored merge`);
  }
  assert(loaded.exp._lar1 === 1, 'EXP _lar1 migration did not run after baked flags');
  const physicalKeys = Object.keys(seeded).filter(key => key.startsWith('hsl_') && key !== 'hsl_shardpat' && key !== 'hsl_shardpat_v').sort();
  same(loaded.persistedKeys.filter(key => key.startsWith('hsl_')), physicalKeys, 'migration added an alias key or removed an existing physical key');
  const expWrites = loaded.storeCalls.filter(call => call[0] === 'writeJSON' && call[1] === 'hsl_exp').map(call => call[2]);
  assert(expWrites.length === 1, `EXP bootstrap must write only _lar1 once, wrote ${expWrites.length} times`);
  assert(expWrites[0]._lar1 === 1 && expWrites[0].liveArmor === true && expWrites[0].triShapes === true, 'EXP bootstrap write happened before baked flags and _lar1');

  const retiredTuneKeys = ['tbBite', 'tbDeep', 'tbSlotMs', 'regroupPace', 'wallDark', 'recoilShots', 'recoilCoolS'];
  for (const key of retiredTuneKeys) assert(!(key in loaded.tune), `retired TUNE key ${key} survived bootstrap`);
  assert(loaded.tune.futureTune === 42, 'unknown TUNE value was clobbered');
  const tuneWrites = loaded.storeCalls.filter(call => call[0] === 'writeJSON' && call[1] === 'hsl_tune').map(call => call[2]);
  assert(tuneWrites.length === 7, `TUNE bootstrap must preserve seven distinct migration writes, wrote ${tuneWrites.length}`);
  const sentinelOrder = ['_cm2', '_bf3', '_grad5', '_ian1', '_lens1', '_lens2'];
  assert(sentinelOrder.every(key => !(key in tuneWrites[0])), 'retired-key write was reordered after a sentinel');
  sentinelOrder.forEach((key, index) => {
    const write = tuneWrites[index + 1];
    assert(write[key] === 1, `${key} was not introduced in migration position ${index + 2}`);
    for (const later of sentinelOrder.slice(index + 1)) assert(!(later in write), `${later} ran before ${key}`);
  });
  assert(tuneWrites[1].cohesionMove === loaded.tune.cohesionMove, '_cm2 did not reset cohesionMove to the current default');
  assert(tuneWrites[2].braceFire === loaded.tune.braceFire, '_bf3 did not reset braceFire to the current default');
  assert(tuneWrites[6].lensK === loaded.tune.lensK, '_lens2 did not run last and reset current lensK');
  assert(tuneWrites.every(write => write.futureTune === 42), 'a TUNE migration clobbered an unknown saved value');

  await page.reload({ waitUntil: 'load' });
  const repeat = await page.evaluate(() => ({
    exp: EXP,
    tune: TUNE,
    writes: globalThis.__hslStoreCalls.filter(call => call[0] === 'writeJSON' && (call[1] === 'hsl_exp' || call[1] === 'hsl_tune'))
  }));
  assert(repeat.writes.length === 0, 'completed EXP/TUNE migrations repeated on reload');
  assert(repeat.exp.futureExperiment === 'keep' && repeat.tune.futureTune === 42, 'reload clobbered unknown persisted EXP/TUNE values');
  const explicitDialWrites = await page.evaluate(() => {
    EXP = { shapeSheet: true, futureExperiment: 'raw' }; saveExp();
    TUNE = { lensK: 0.25, futureTune: 'raw' }; saveTune();
    return { exp: localStorage.getItem('hsl_exp'), tune: localStorage.getItem('hsl_tune') };
  });
  assert(explicitDialWrites.exp === '{"shapeSheet":true,"futureExperiment":"raw"}', 'saveExp changed its full-object JSON bytes');
  assert(explicitDialWrites.tune === '{"lensK":0.25,"futureTune":"raw"}', 'saveTune changed its full-object JSON bytes');

  const group2Saved = await page.evaluate(() => {
    guideState = { dismissed: false, moved: true, aimed: true }; saveGuide();
    saveTutorialSeen();
    record = { games: 9, w: 4, l: 5, kills: 31, lost: 14, bestWave: 7, streak: 2, bestStreak: 4 }; saveRecord();
    saveOnboardingSeen();
    store.remove('hsl_cid');
    const generatedClientId = myClientId();
    const stableClientId = myClientId();
    mp.active = true; mp.isHost = true; mp.hostOpen = true; mp.roomCode = 'efgh';
    mpSaveRoom();
    const roomBeforeInternalLeave = localStorage.getItem(MP_ROOM_KEY);
    mpLeave(true);
    const roomAfterInternalLeave = localStorage.getItem(MP_ROOM_KEY);
    myCallsign = 'HAWK'; cycleCallsign();
    return {
      guidance: localStorage.getItem('hsl_guidance_v1'),
      tutorial: localStorage.getItem(TUTORIAL_KEY),
      record: localStorage.getItem(REC_KEY),
      onboarding: localStorage.getItem(ONBOARDING_KEY),
      generatedClientId,
      stableClientId,
      storedClientId: localStorage.getItem('hsl_cid'),
      roomBeforeInternalLeave,
      roomAfterInternalLeave,
      callsign: localStorage.getItem('hsl_callsign'),
      unrelated: localStorage.getItem('unrelated_key')
    };
  });
  assert(group2Saved.guidance === '{"dismissed":false,"moved":true,"aimed":true}', 'guide-state write bytes changed');
  assert(group2Saved.tutorial === '1' && group2Saved.onboarding === '1', 'tutorial/onboarding write sentinels changed');
  assert(group2Saved.record === '{"games":9,"w":4,"l":5,"kills":31,"lost":14,"bestWave":7,"streak":2,"bestStreak":4}', 'record write bytes changed');
  assert(group2Saved.generatedClientId && group2Saved.generatedClientId === group2Saved.stableClientId && group2Saved.storedClientId === group2Saved.generatedClientId, 'generated client id was not stable and persisted');
  const savedRoom = JSON.parse(group2Saved.roomBeforeInternalLeave);
  assert(savedRoom.code === 'EFGH' && savedRoom.host === true && Number.isFinite(savedRoom.t), 'room write shape changed');
  assert(group2Saved.roomAfterInternalLeave === group2Saved.roomBeforeInternalLeave, 'internal multiplayer leave erased the sticky room');
  assert(group2Saved.callsign === 'GHOST', 'callsign cycle did not persist the exact allowed value');
  assert(group2Saved.unrelated === 'leave-me-alone', 'group 2 writes clobbered an unrelated key');

  const explicitForget = await page.evaluate(() => { mpForgetRoom(); return localStorage.getItem(MP_ROOM_KEY); });
  assert(explicitForget === null, 'explicit room forget did not remove the sticky room');

  const saved = await page.evaluate(() => {
    STATPAT = { rifle: { hp: 12 } }; saveStatPat();
    DEV_SQUADS = { 1: ['shield'] }; saveDevSquads();
    USET = { autoReady: false, ordersSec: 19 }; saveUset();
    settings.dockSide = 'right'; setDockSide('right');
    settings.difficulty = 'recruit'; saveDifficulty();
    settings.myColor = 4; saveMyColor();
    settings.customSquad = ['burst', 'burst', 'rifle', 'shield', 'sniper', 'shotgun']; saveCustomSquad();
    AUDIO_MUTED = false; saveMuted();
    setPro(false);
    BODYPAT = { 'burst|c': { '3': 1 } }; saveBodyPat();
    KEYMAP = { ...KEYMAP_DEFAULTS, fire: 'Space' }; saveKeys();
    _tipN = 3; nextTip();
    return Object.fromEntries([
      'hsl_statpat', 'hsl_devsquads', 'hsl_usettings_v1', 'hsl_dockSide', 'hsl_diff',
      'hsl_mycolor', 'hsl_custom', 'hsl_muted', 'hsl_pro', 'hsl_bodypat', 'hsl_keys', 'hsl_tip',
      'unrelated_key'
    ].map(key => [key, localStorage.getItem(key)]));
  });

  assert(saved.hsl_statpat === '{"rifle":{"hp":12}}', 'STATPAT write bytes changed');
  assert(saved.hsl_devsquads === '{"1":["shield"]}', 'DEV_SQUADS write bytes changed');
  assert(saved.hsl_usettings_v1 === '{"autoReady":false,"ordersSec":19}', 'USET write bytes changed');
  assert(saved.hsl_dockSide === 'right' && saved.hsl_diff === 'recruit', 'string preference writes changed');
  assert(saved.hsl_mycolor === '4', 'numeric color write bytes changed');
  assert(saved.hsl_custom === '["burst","burst","rifle","shield","sniper","shotgun"]', 'custom squad write bytes changed');
  assert(saved.hsl_muted === '0' && saved.hsl_pro === '0', 'boolean sentinel write bytes changed');
  assert(saved.hsl_bodypat === '{"burst|c":{"3":1}}', 'body pattern write bytes changed');
  assert(JSON.parse(saved.hsl_keys).fire === 'Space', 'key map write did not persist current mapping');
  assert(saved.hsl_tip === '4', 'tip write decimal bytes changed');
  assert(saved.unrelated_key === 'leave-me-alone', 'writes clobbered an unrelated key');

  await page.evaluate(() => {
    localStorage.setItem('hsl_devsquads', '[]');
    localStorage.setItem('hsl_dockSide', 'middle');
    localStorage.setItem('hsl_diff', 'impossible');
    localStorage.setItem('hsl_mycolor', '2.5');
    localStorage.setItem('hsl_custom', '["zomboid","rifle","rifle","shield","burst","shotgun"]');
    localStorage.setItem('hsl_tip', 'broken');
    localStorage.setItem('hsl_exp', '{bad');
    localStorage.setItem('hsl_tune', '{bad');
    localStorage.setItem('hsl_guidance_v1', '{bad');
    localStorage.setItem('hsl_zomboids_tutorial_v1', 'not-one');
    localStorage.setItem('hsl_record_v1', '{"games":"bad","w":2,"future":44}');
    localStorage.setItem('hsl_onboarding_v1', 'not-one');
    localStorage.removeItem('hsl_cid');
    localStorage.setItem('hsl_room_v1', JSON.stringify({ code: 'OLD1', host: false, t: Date.now() - MP_ROOM_TTL - 1 }));
    localStorage.setItem('hsl_callsign', 'FREE TEXT');
  });
  await page.reload({ waitUntil: 'load' });
  const rejected = await page.evaluate(() => ({
    devSquads: DEV_SQUADS,
    dockSide: settings.dockSide,
    difficulty: settings.difficulty,
    myColor: settings.myColor,
    customSquad: settings.customSquad,
    tip: _tipN,
    unrelated: localStorage.getItem('unrelated_key'),
    guideState,
    tutorialSeen: tutorialSeen(),
    record,
    onboardingSeen: onboardingSeen(),
    generatedClientId: myClientId(),
    savedRoom: mpSavedRoom(),
    callsign: myCallsign,
    exp: EXP,
    tune: TUNE
  }));
  same(rejected.devSquads, {}, 'array payload must not replace DEV_SQUADS');
  assert(rejected.dockSide === 'right', 'invalid dock side must use shipped default');
  assert(rejected.difficulty === 'regular', 'invalid difficulty must use shipped default');
  assert(rejected.myColor === 0, 'non-integer color must use shipped default');
  same(rejected.customSquad, ['sniper', 'rifle', 'rifle', 'shield', 'burst', 'shotgun'], 'invalid custom squad must use shipped default');
  assert(rejected.tip === 1, 'malformed tip cursor must fall back to zero before the initial home-tip advance');
  assert(rejected.unrelated === 'leave-me-alone', 'invalid values caused unrelated clobbering');
  same(rejected.guideState, { dismissed: false, moved: false, aimed: false }, 'malformed guidance did not use cloned defaults');
  assert(rejected.tutorialSeen === false && rejected.onboardingSeen === false, 'malformed tutorial/onboarding sentinels were accepted');
  same(rejected.record, { games: 0, w: 2, l: 0, kills: 0, lost: 0, bestWave: 0, streak: 0, bestStreak: 0 }, 'record filtering did not retain only valid known finite fields');
  assert(typeof rejected.generatedClientId === 'string' && rejected.generatedClientId.length > 0, 'missing client id did not get a best-effort replacement');
  assert(rejected.savedRoom === null, 'expired room survived its TTL');
  assert(rejected.callsign === '', 'off-list callsign was accepted');
  assert(rejected.exp._lar1 === 1 && rejected.exp.liveArmor === true && rejected.exp.triShapes === true, 'malformed EXP did not recover through defaults, baked flags, and _lar1');
  for (const key of ['_cm2', '_bf3', '_grad5', '_ian1', '_lens1', '_lens2']) assert(rejected.tune[key] === 1, `malformed TUNE did not recover through ${key}`);

  const rawShare = await page.evaluate(() => {
    const NativeDate = Date;
    globalThis.Date = class extends NativeDate {
      constructor(...args) { super(...(args.length ? args : ['2026-08-24T12:34:56.000Z'])); }
      static now() { return NativeDate.parse('2026-08-24T12:34:56.000Z'); }
    };
    localStorage.clear();
    localStorage.setItem('hsl_raw_json', ' { "x" : 1 } ');
    localStorage.setItem('hsl_raw_number', '01');
    localStorage.setItem('not_hsl', 'excluded');
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value(payload) { globalThis.__sharedText = payload.text; return Promise.resolve(); }
    });
    shareShapes();
    return { text: globalThis.__sharedText, bid: BUILD_ID };
  });
  assert(rawShare.text === `HSL SHAPES EXPORT\n{"bid":${rawShare.bid},"t":"2026-08-24T12:34:56.000Z","store":{"hsl_raw_json":" { \\"x\\" : 1 } ","hsl_raw_number":"01"}}`, 'shareShapes no longer exports exact raw hsl_* bytes');

  await page.addInitScript(() => {
    if (!location.search.includes('throwStorage=1')) return;
    for (const method of ['getItem', 'setItem', 'removeItem']) {
      Object.defineProperty(Storage.prototype, method, {
        configurable: true,
        value() { throw new Error('storage unavailable'); }
      });
    }
  });
  await page.goto(`${url}?throwStorage=1`, { waitUntil: 'load' });
  const unavailable = await page.evaluate(() => ({
    uset: USET,
    dockSide: settings.dockSide,
    muted: AUDIO_MUTED,
    pro: PRO,
    bodypat: BODYPAT,
    tip: _tipN,
    guideState,
    tutorialSeen: tutorialSeen(),
    record,
    onboardingSeen: onboardingSeen(),
    clientId: myClientId(),
    savedRoom: mpSavedRoom(),
    callsign: myCallsign,
    exp: EXP,
    tune: TUNE
  }));
  same(unavailable.uset, { autoReady: false, ordersSec: 20 }, 'unavailable storage must clone USET defaults');
  assert(unavailable.dockSide === 'right' && unavailable.muted === false && unavailable.pro === false, 'unavailable storage did not fall back safely');
  same(unavailable.bodypat, {}, 'unavailable storage must fall back to empty body patterns');
  assert(unavailable.tip === 1, 'unavailable storage must fall back to the first tip and advance it in memory');
  same(unavailable.guideState, { dismissed: false, moved: false, aimed: false }, 'unavailable storage must fall back to guidance defaults');
  assert(unavailable.tutorialSeen === false && unavailable.onboardingSeen === false, 'unavailable storage must not mark onboarding complete');
  same(unavailable.record, { games: 0, w: 0, l: 0, kills: 0, lost: 0, bestWave: 0, streak: 0, bestStreak: 0 }, 'unavailable storage must fall back to record defaults');
  assert(typeof unavailable.clientId === 'string' && unavailable.clientId.length > 0, 'unavailable storage must still return a best-effort session client id');
  assert(unavailable.savedRoom === null && unavailable.callsign === '', 'unavailable storage did not safely drop saved multiplayer identity');
  assert(unavailable.exp._lar1 === 1 && unavailable.exp.liveArmor === true, 'unavailable storage did not recover EXP migrations in memory');
  for (const key of ['_cm2', '_bf3', '_grad5', '_ian1', '_lens1', '_lens2']) assert(unavailable.tune[key] === 1, `unavailable storage did not recover ${key} in memory`);

  assertNoPageErrors(errors);
  console.log('PASS storage adapter persistence integration');
}))().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
