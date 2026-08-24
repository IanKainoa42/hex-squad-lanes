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
    unrelated: localStorage.getItem('unrelated_key')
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
  });
  await page.reload({ waitUntil: 'load' });
  const rejected = await page.evaluate(() => ({
    devSquads: DEV_SQUADS,
    dockSide: settings.dockSide,
    difficulty: settings.difficulty,
    myColor: settings.myColor,
    customSquad: settings.customSquad,
    tip: _tipN,
    unrelated: localStorage.getItem('unrelated_key')
  }));
  same(rejected.devSquads, {}, 'array payload must not replace DEV_SQUADS');
  assert(rejected.dockSide === 'right', 'invalid dock side must use shipped default');
  assert(rejected.difficulty === 'regular', 'invalid difficulty must use shipped default');
  assert(rejected.myColor === 0, 'non-integer color must use shipped default');
  same(rejected.customSquad, ['sniper', 'rifle', 'rifle', 'shield', 'burst', 'shotgun'], 'invalid custom squad must use shipped default');
  assert(rejected.tip === 1, 'malformed tip cursor must fall back to zero before the initial home-tip advance');
  assert(rejected.unrelated === 'leave-me-alone', 'invalid values caused unrelated clobbering');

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
    tip: _tipN
  }));
  same(unavailable.uset, { autoReady: false, ordersSec: 20 }, 'unavailable storage must clone USET defaults');
  assert(unavailable.dockSide === 'right' && unavailable.muted === false && unavailable.pro === false, 'unavailable storage did not fall back safely');
  same(unavailable.bodypat, {}, 'unavailable storage must fall back to empty body patterns');
  assert(unavailable.tip === 1, 'unavailable storage must fall back to the first tip and advance it in memory');

  assertNoPageErrors(errors);
  console.log('PASS storage adapter simple-preference integration');
}))().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
