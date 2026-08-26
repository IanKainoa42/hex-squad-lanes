#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

function assert(value, message) {
  if (!value) throw new Error(message);
}

function same(actual, expected, message) {
  const got = JSON.stringify(actual);
  const want = JSON.stringify(expected);
  if (got !== want) throw new Error(`${message}: expected ${want}, got ${got}`);
}

const RETIRED_TUNE_KEYS = ['tbBite', 'tbDeep', 'tbSlotMs', 'regroupPace', 'wallDark', 'recoilShots', 'recoilCoolS'];
const GRADUATED_TUNE_KEYS = ['regroupGraceS', 'regroupMaxDist', 'tbRaidRespawn', 'visionGraceS', 'musicVol', 'sfxVol', 'voiceVol', 'ringSpin', 'ringPlateHp', 'ringSway', 'ringSwayS', 'ringRipple', 'ringSpring', 'ringDamp', 'ringInertia', 'ringPlateEase', 'ringSnapMs', 'tbMarchMul', 'tbSimMs', 'tbSimSettle', 'tbCineMs', 'tbWarpLock', 'ringStall', 'hingeLean', 'hitAlpha', 'reactorR', 'reactorAlpha', 'boltGlowW', 'boltGlowA', 'wallFlashA', 'bgDark', 'aiIdleMaxS', 'moveBlockGraceMs', 'tbMarchMax', 'warpFree', 'warpBase', 'warpLin', 'warpQuad', 'raidTokenOut', 'tbSettleMs', 'bulletThick', 'zoomMax', 'moveMul', 'aiCmdMs', 'braceFire', 'aimSpreadDeg', 'cohesionMove', 'cohesionRange', 'steadyS', 'roundMul', 'suddenS', 'regroupIdleS', 'tbWarpFree', 'tbWarpStep', 'nzZone', 'nzKick', 'nzStunMs'];
const IAN_TUNE_KEYS = ['advBrace', 'boltBiteBump', 'standoffMul', 'boundFrac', 'boundRange', 'bodyShardHp', 'zHordeArc', 'zStraggler', 'fringeFade', 'warpGlideMul', 'burstGapMs', 'trackRampMul', 'spinMs', 'spinCoolS', 'spinBite', 'spinAllyBite', 'coneMul', 'coneFocusMul', 'targetDelayMul', 'rrRoundS', 'joltMs', 'aimTightMul', 'aimLooseMul', 'ringPlateHp', 'coverHoldS', 'flockSpace'];
const LENS_TUNE_KEYS = ['lensK', 'lensFlat', 'lensRings', 'zoomCalm', 'zoomTight', 'zoomTightPad', 'zoomTightSlack', 'noiseMoveR', 'noiseShotR', 'noiseErrHex'];
const LENS2_TUNE_KEYS = ['lensK'];
const legacyTuneValues = Object.fromEntries(
  [...new Set([...GRADUATED_TUNE_KEYS, ...IAN_TUNE_KEYS, ...LENS_TUNE_KEYS])].map((key, index) => [key, -1000 - index])
);
const seededTune = {
  futureTune: 42,
  ...legacyTuneValues,
  ...Object.fromEntries(RETIRED_TUNE_KEYS.map((key, index) => [key, -2000 - index])),
};

const gameSource = fs.readFileSync(path.join(__dirname, '..', 'app', 'www', 'index.html'), 'utf8');
function sourceList(pattern, label) {
  const match = gameSource.match(pattern);
  assert(match, `could not find ${label} source list`);
  return Array.from(match[1].matchAll(/'([^']+)'/g), item => item[1]);
}
same(
  sourceList(/for\(const key of \[(.*?)\]\)if\(Object\.prototype\.hasOwnProperty\.call\(TUNE,key\)\)/, 'retired TUNE'),
  RETIRED_TUNE_KEYS,
  'retired TUNE source membership or order changed'
);
same(
  sourceList(/if\(!TUNE\._ian1\)\{for\(const _ik of \[(.*?)\]\)TUNE\[_ik\]=TUNE_DEFAULTS\[_ik\]/, '_ian1'),
  IAN_TUNE_KEYS,
  '_ian1 source membership or order changed'
);
function assertLens2SourceLink(source) {
  const block = source.match(/if\(!TUNE\._lens2\)\{([^}]+)\}/);
  assert(block, 'could not find _lens2 migration block');
  assert(block[1].includes('for(const _lk of TUNE_LENS2_RESET)'), '_lens2 must iterate TUNE_LENS2_RESET');
  assert(!block[1].includes('TUNE_LENS_RESET'), '_lens2 must not iterate the broader _lens1 reset list');
}
assertLens2SourceLink(gameSource);
let broaderLens2Rejected = false;
try {
  assertLens2SourceLink(gameSource.replace(
    'for(const _lk of TUNE_LENS2_RESET)',
    'for(const _lk of TUNE_LENS_RESET)'
  ));
} catch (_) {
  broaderLens2Rejected = true;
}
assert(broaderLens2Rejected, '_lens2 linkage census did not reject the broader lens reset list');

(async () => withGamePage({ viewport: { width: 1280, height: 800 } }, async ({ page, errors, url }) => {
  await page.addInitScript(() => {
    globalThis.__hslStoreCalls = [];
    globalThis.__hslStoreCreateCount = 0;
    globalThis.__hslNamedMergeReads = [];
    let assigned;
    Object.defineProperty(globalThis, 'HSLStorage', {
      configurable: true,
      get() { return assigned; },
      set(api) {
        assigned = {
          ...api,
          create(storage) {
            const adapter = api.create(storage);
            globalThis.__hslStoreCreateCount += 1;
            return new Proxy(adapter, {
              get(target, property) {
                const value = target[property];
                if (typeof value !== 'function') return value;
                return (...args) => {
                  if (property === 'readJSON' && typeof args[2]?.mergeDefaults === 'function') {
                    globalThis.__hslNamedMergeReads.push([args[0], args[2].mergeDefaults.name]);
                  }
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
    hsl_tune: JSON.stringify(seededTune),
    hsl_guidance_v1: JSON.stringify({ dismissed: true, moved: true, aimed: false }),
    hsl_zomboids_tutorial_v1: '1',
    hsl_record_v1: '{"games":8,"w":1e400,"kills":21}',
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
    tuneDefaults: TUNE_DEFAULTS,
    tuneLists: { graduated: TUNE_GRADUATED, lens: TUNE_LENS_RESET, lens2: TUNE_LENS2_RESET },
    adapterCreateCount: globalThis.__hslStoreCreateCount,
    namedMergeReads: globalThis.__hslNamedMergeReads.slice(),
    persistedKeys: Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index)).filter(Boolean).sort(),
    storeCalls: globalThis.__hslStoreCalls.slice()
  }));

  assertNoPageErrors(errors);
  assert(loaded.storageApi, 'storage adapter classic script was not loaded before the game');
  assert(loaded.adapterCreateCount === 1, `page must bind exactly one storage adapter, bound ${loaded.adapterCreateCount}`);
  const legacyMergeProbe = await page.evaluate(() => ({
    valid: mergeLegacyStoredObject(
      { nested: { saved: true }, future: { kept: true } },
      { nested: { default: true }, base: 1 }
    ),
    nullValue: mergeLegacyStoredObject(null, { nested: { default: true }, base: 1 }),
    arrayValue: mergeLegacyStoredObject([{ ignored: true }], { nested: { default: true }, base: 1 }),
    scalarValue: mergeLegacyStoredObject('ignored', { nested: { default: true }, base: 1 }),
  }));
  same(legacyMergeProbe.valid, { nested: { saved: true }, base: 1, future: { kept: true } }, 'legacy object merge must be shallow and preserve unknown fields');
  same(legacyMergeProbe.nullValue, { nested: { default: true }, base: 1 }, 'legacy null merge must ignore the stored value');
  same(legacyMergeProbe.arrayValue, { nested: { default: true }, base: 1 }, 'legacy array merge must ignore the stored value');
  same(legacyMergeProbe.scalarValue, { nested: { default: true }, base: 1 }, 'legacy scalar merge must ignore the stored value');
  same(
    loaded.namedMergeReads.filter(([, name]) => name === 'mergeLegacyStoredObject').map(([key]) => key),
    ['hsl_exp', 'hsl_tune', 'hsl_guidance_v1'],
    'legacy shallow merger must be used only by EXP, TUNE, and guidance reads'
  );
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
  same(loaded.record, { games: 8, w: 0, l: 0, kills: 21, lost: 0, bestWave: 0, streak: 0, bestStreak: 0 }, 'record must retain finite counters while skipping only a nonfinite field');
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
  assert(loaded.exp._gl1 === 1, 'EXP _gl1 migration did not run after baked flags');
  assert(loaded.exp._cls1 === 1 && loaded.exp.classMove === true, 'EXP _cls1 migration did not run — a stored classMove:false from b312 beats the new default, so the graduation ships as a silent no-op');
  assert(loaded.exp.glRender === true, 'stored glRender:false was not migrated on -- a saved value beats a new default, so flipping EXP_DEFAULTS alone is a no-op for every existing player');
  const physicalKeys = Object.keys(seeded).filter(key => key.startsWith('hsl_') && key !== 'hsl_shardpat' && key !== 'hsl_shardpat_v').sort();
  same(loaded.persistedKeys.filter(key => key.startsWith('hsl_')), physicalKeys, 'migration added an alias key or removed an existing physical key');
  const expWrites = loaded.storeCalls.filter(call => call[0] === 'writeJSON' && call[1] === 'hsl_exp').map(call => call[2]);
  assert(expWrites.length === 1, `EXP bootstrap must coalesce every migration into ONE write, wrote ${expWrites.length} times`);
  assert(expWrites[0]._lar1 === 1 && expWrites[0]._gl1 === 1 && expWrites[0]._cls1 === 1 && expWrites[0].liveArmor === true && expWrites[0].glRender === true && expWrites[0].classMove === true && expWrites[0].triShapes === true, 'EXP bootstrap write happened before baked flags or before a migration');

  same(loaded.tuneLists.graduated, GRADUATED_TUNE_KEYS, 'TUNE_GRADUATED membership or order changed');
  same(loaded.tuneLists.lens, LENS_TUNE_KEYS, '_lens1 reset membership or order changed');
  same(loaded.tuneLists.lens2, LENS2_TUNE_KEYS, '_lens2 must reset only lensK');
  for (const key of RETIRED_TUNE_KEYS) assert(!(key in loaded.tune), `retired TUNE key ${key} survived bootstrap`);
  assert(loaded.tune.futureTune === 42, 'unknown TUNE value was clobbered');
  const tuneWrites = loaded.storeCalls.filter(call => call[0] === 'writeJSON' && call[1] === 'hsl_tune').map(call => call[2]);
  assert(tuneWrites.length === 10, `TUNE bootstrap must preserve ten distinct migration writes, wrote ${tuneWrites.length}`);
  const expectedTune = { ...loaded.tuneDefaults, ...seededTune };
  for (const key of RETIRED_TUNE_KEYS) delete expectedTune[key];
  same(tuneWrites[0], expectedTune, 'retired-key stage changed an unintended key or missed a retired key');
  expectedTune.cohesionMove = loaded.tuneDefaults.cohesionMove;
  expectedTune._cm2 = 1;
  same(tuneWrites[1], expectedTune, '_cm2 stage must reset exactly cohesionMove and add its sentinel');
  expectedTune.braceFire = loaded.tuneDefaults.braceFire;
  expectedTune._bf3 = 1;
  same(tuneWrites[2], expectedTune, '_bf3 stage must reset exactly braceFire and add its sentinel');
  for (const key of GRADUATED_TUNE_KEYS) expectedTune[key] = loaded.tuneDefaults[key];
  expectedTune._grad5 = 1;
  same(tuneWrites[3], expectedTune, '_grad5 stage did not reset its complete exact key set');
  for (const key of IAN_TUNE_KEYS) expectedTune[key] = loaded.tuneDefaults[key];
  expectedTune._ian1 = 1;
  same(tuneWrites[4], expectedTune, '_ian1 stage did not reset its complete exact key set');
  for (const key of LENS_TUNE_KEYS) expectedTune[key] = loaded.tuneDefaults[key];
  expectedTune._lens1 = 1;
  same(tuneWrites[5], expectedTune, '_lens1 stage did not reset its complete exact key set');
  for (const key of LENS2_TUNE_KEYS) expectedTune[key] = loaded.tuneDefaults[key];
  expectedTune._lens2 = 1;
  same(tuneWrites[6], expectedTune, '_lens2 must touch only lensK plus its sentinel');
  expectedTune.lensK = 0.35;
  expectedTune.lensCorner = loaded.tuneDefaults.lensCorner;
  expectedTune._lens3 = 1;
  same(tuneWrites[7], expectedTune, '_lens3 must turn the rebuilt rounded-rect lens on at 0.35 plus reset lensCorner');
  expectedTune.tbRaidRespawn = loaded.tuneDefaults.tbRaidRespawn;
  expectedTune._raid5 = 1;
  same(tuneWrites[8], expectedTune, '_raid5 must reset exactly the raid respawn dial plus its sentinel');
  expectedTune.ringCollapseS = loaded.tuneDefaults.ringCollapseS;
  expectedTune._ring60 = 1;
  same(tuneWrites[9], expectedTune, '_ring60 must be last and reset exactly the ring collapse dial plus its sentinel');
  same(loaded.tune, expectedTune, 'runtime TUNE does not equal the final persisted migration snapshot');

  await page.reload({ waitUntil: 'load' });
  const repeat = await page.evaluate(() => ({
    exp: EXP,
    tune: TUNE,
    adapterCreateCount: globalThis.__hslStoreCreateCount,
    writes: globalThis.__hslStoreCalls.filter(call => call[0] === 'writeJSON' && (call[1] === 'hsl_exp' || call[1] === 'hsl_tune'))
  }));
  assert(repeat.adapterCreateCount === 1, `reload must bind exactly one storage adapter, bound ${repeat.adapterCreateCount}`);
  assert(repeat.writes.length === 0, 'completed EXP/TUNE migrations repeated on reload');
  assert(repeat.exp.futureExperiment === 'keep' && repeat.tune.futureTune === 42, 'reload clobbered unknown persisted EXP/TUNE values');

  for (const raw of ['null', '[]', '7', '"scalar"']) {
    await page.evaluate(({ raw }) => {
      localStorage.setItem('hsl_exp', raw);
      localStorage.setItem('hsl_tune', raw);
      localStorage.setItem('hsl_guidance_v1', raw);
      localStorage.setItem('unrelated_key', 'leave-me-alone');
    }, { raw });
    await page.reload({ waitUntil: 'load' });
    const recovered = await page.evaluate(() => ({
      exp: EXP,
      tune: TUNE,
      guide: guideState,
      unrelated: localStorage.getItem('unrelated_key'),
      adapterCreateCount: globalThis.__hslStoreCreateCount,
      writes: globalThis.__hslStoreCalls.filter(call => call[0] === 'writeJSON' && (call[1] === 'hsl_exp' || call[1] === 'hsl_tune')),
    }));
    assert(recovered.adapterCreateCount === 1, `${raw} recovery bound ${recovered.adapterCreateCount} adapters`);
    assert(recovered.exp && typeof recovered.exp === 'object' && !Array.isArray(recovered.exp), `${raw} EXP did not recover to a plain defaults object`);
    assert(recovered.tune && typeof recovered.tune === 'object' && !Array.isArray(recovered.tune), `${raw} TUNE did not recover to a plain defaults object`);
    assert(recovered.guide && typeof recovered.guide === 'object' && !Array.isArray(recovered.guide), `${raw} guidance did not recover to a plain defaults object`);
    same(recovered.guide, { dismissed: false, moved: false, aimed: false }, `${raw} guidance defaults changed`);
    assert(recovered.exp.shapeSheet === false && recovered.exp.liveArmor === true && recovered.exp._lar1 === 1, `${raw} EXP defaults/migrations did not complete`);
    for (const key of ['_cm2', '_bf3', '_grad5', '_ian1', '_lens1', '_lens2', '_lens3', '_raid5', '_ring60']) assert(recovered.tune[key] === 1, `${raw} TUNE did not persist ${key}`);
    assert(recovered.writes.filter(call => call[1] === 'hsl_exp').length === 1, `${raw} EXP must persist its migration exactly once`);
    assert(recovered.writes.filter(call => call[1] === 'hsl_tune').length === 9, `${raw} TUNE must persist its nine sentinel migrations exactly once`);
    assert(recovered.unrelated === 'leave-me-alone', `${raw} recovery clobbered an unrelated key`);
    assertNoPageErrors(errors);

    await page.reload({ waitUntil: 'load' });
    const secondReload = await page.evaluate(() => ({
      adapterCreateCount: globalThis.__hslStoreCreateCount,
      writes: globalThis.__hslStoreCalls.filter(call => call[0] === 'writeJSON' && (call[1] === 'hsl_exp' || call[1] === 'hsl_tune')),
    }));
    assert(secondReload.adapterCreateCount === 1, `${raw} second reload bound ${secondReload.adapterCreateCount} adapters`);
    assert(secondReload.writes.length === 0, `${raw} migrations repeated on the second reload`);
  }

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
  for (const key of ['_cm2', '_bf3', '_grad5', '_ian1', '_lens1', '_lens2', '_lens3']) assert(rejected.tune[key] === 1, `malformed TUNE did not recover through ${key}`);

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
  for (const key of ['_cm2', '_bf3', '_grad5', '_ian1', '_lens1', '_lens2', '_lens3']) assert(unavailable.tune[key] === 1, `unavailable storage did not recover ${key} in memory`);

  await page.addInitScript(() => {
    if (!location.search.includes('throwStorageGetter=1')) return;
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() { throw new DOMException('storage capability denied', 'SecurityError'); }
    });
  });
  await page.goto(`${url}?throwStorageGetter=1`, { waitUntil: 'load' });
  const getterUnavailable = await page.evaluate(() => {
    const writes = [
      store.writeString('hsl_probe', 'x'),
      store.writeNumber('hsl_probe_number', 3),
      store.writeJSON('hsl_probe_json', { ok: true }),
      store.remove('hsl_probe')
    ];
    let shareThrew = false;
    try { shareShapes(); } catch (_) { shareThrew = true; }
    return {
      uset: USET,
      dockSide: settings.dockSide,
      muted: AUDIO_MUTED,
      pro: PRO,
      bodypat: BODYPAT,
      guideState,
      tutorialSeen: tutorialSeen(),
      onboardingSeen: onboardingSeen(),
      record,
      clientId: myClientId(),
      savedRoom: mpSavedRoom(),
      callsign: myCallsign,
      exp: EXP,
      tune: TUNE,
      writes,
      shareThrew
    };
  });
  same(getterUnavailable.uset, { autoReady: false, ordersSec: 20 }, 'throwing localStorage getter must clone USET defaults');
  assert(getterUnavailable.dockSide === 'right' && getterUnavailable.muted === false && getterUnavailable.pro === false, 'throwing localStorage getter did not use preference defaults');
  same(getterUnavailable.bodypat, {}, 'throwing localStorage getter must use empty body patterns');
  same(getterUnavailable.guideState, { dismissed: false, moved: false, aimed: false }, 'throwing localStorage getter did not use guidance defaults');
  assert(getterUnavailable.tutorialSeen === false && getterUnavailable.onboardingSeen === false, 'throwing localStorage getter marked onboarding complete');
  same(getterUnavailable.record, { games: 0, w: 0, l: 0, kills: 0, lost: 0, bestWave: 0, streak: 0, bestStreak: 0 }, 'throwing localStorage getter did not use record defaults');
  assert(typeof getterUnavailable.clientId === 'string' && getterUnavailable.clientId.length > 0, 'throwing localStorage getter did not return an in-memory client id');
  assert(getterUnavailable.savedRoom === null && getterUnavailable.callsign === '', 'throwing localStorage getter leaked multiplayer identity');
  assert(getterUnavailable.exp._lar1 === 1 && getterUnavailable.exp.liveArmor === true, 'throwing localStorage getter did not recover EXP in memory');
  for (const key of ['_cm2', '_bf3', '_grad5', '_ian1', '_lens1', '_lens2', '_lens3']) assert(getterUnavailable.tune[key] === 1, `throwing localStorage getter did not recover ${key} in memory`);
  assert(getterUnavailable.writes.every(value => value === false), 'throwing localStorage getter writes/removes must return false');
  assert(getterUnavailable.shareThrew === false, 'shareShapes raw storage access escaped its own try/catch');

  assertNoPageErrors(errors);
  console.log('PASS storage adapter persistence integration');
}))().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
