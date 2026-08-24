const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const storageModule = require('../../www/js/storage.js');

class FakeStorage {
  constructor(values) {
    this.values = new Map(Object.entries(values || {}));
    this.getError = null;
    this.setError = null;
    this.removeError = null;
    this.writes = [];
  }

  getItem(key) {
    if (this.getError) throw this.getError;
    return this.values.has(key) ? this.values.get(key) : null;
  }

  setItem(key, value) {
    if (this.setError) throw this.setError;
    this.writes.push([key, value]);
    this.values.set(key, value);
  }

  removeItem(key) {
    if (this.removeError) throw this.removeError;
    this.values.delete(key);
  }
}

test('CommonJS and browser classic-script surfaces expose the same storage API', () => {
  assert.strictEqual(globalThis.HSLStorage, storageModule);
  assert.deepEqual(Object.keys(storageModule).sort(), ['create']);
  const source = fs.readFileSync(path.resolve(__dirname, '../../www/js/storage.js'), 'utf8');
  const browser = {};
  vm.runInNewContext(source, { globalThis: browser });
  assert.deepEqual(Object.keys(browser.HSLStorage).sort(), ['create']);
  assert.equal(typeof browser.HSLStorage.create(new FakeStorage()).readJSON, 'function');
});

test('readJSON returns isolated fallback clones for missing, corrupt, and unavailable storage', () => {
  const fallback = { tune: { speed: 1 }, units: ['scout'] };
  const missing = storageModule.create(new FakeStorage()).readJSON('tune', fallback);
  missing.tune.speed = 8;
  missing.units.push('tank');
  assert.deepEqual(fallback, { tune: { speed: 1 }, units: ['scout'] });

  const corrupt = storageModule.create(new FakeStorage({ tune: '{bad' })).readJSON('tune', fallback);
  assert.deepEqual(corrupt, fallback);

  const throwing = new FakeStorage();
  throwing.getError = new Error('security');
  assert.deepEqual(storageModule.create(throwing).readJSON('tune', fallback), fallback);
  assert.deepEqual(storageModule.create(null).readJSON('tune', fallback), fallback);
});

test('readJSON recursively merges object defaults without mutating inputs and preserves unknown keys', () => {
  const fallback = { display: { sound: true, volume: 0.7 }, squads: ['alpha'] };
  const stored = { display: { volume: 0.2 }, future: { enabled: true } };
  const backing = new FakeStorage({ settings: JSON.stringify(stored) });
  const adapter = storageModule.create(backing);
  const result = adapter.readJSON('settings', fallback, { mergeDefaults: true });
  assert.deepEqual(result, {
    display: { sound: true, volume: 0.2 },
    squads: ['alpha'],
    future: { enabled: true },
  });
  result.display.sound = false;
  result.future.enabled = false;
  assert.deepEqual(fallback, { display: { sound: true, volume: 0.7 }, squads: ['alpha'] });
  assert.deepEqual(stored, { display: { volume: 0.2 }, future: { enabled: true } });
  assert.deepEqual(adapter.readJSON('settings', fallback, { mergeDefaults: true }), {
    display: { sound: true, volume: 0.2 },
    squads: ['alpha'],
    future: { enabled: true },
  });
  assert.deepEqual(backing.writes, []);
});

test('readJSON treats non-object JSON as missing when merging object defaults', () => {
  const fallback = { enabled: true, nested: { pace: 2 } };
  for (const raw of ['null', '[]', '7', '"scalar"']) {
    const result = storageModule.create(new FakeStorage({ settings: raw })).readJSON('settings', fallback, { mergeDefaults: true });
    assert.deepEqual(result, fallback, `unexpected merge result for ${raw}`);
    result.nested.pace = 99;
    assert.deepEqual(fallback, { enabled: true, nested: { pace: 2 } });
  }
});

test('readJSON supports a custom default merger without persistence', () => {
  const backing = new FakeStorage({ settings: JSON.stringify({ kept: 4 }) });
  const result = storageModule.create(backing).readJSON('settings', { added: 1 }, {
    mergeDefaults(stored, defaults) {
      return { ...defaults, ...stored, merged: true };
    },
  });
  assert.deepEqual(result, { added: 1, kept: 4, merged: true });
  assert.deepEqual(backing.writes, []);
});

test('custom default merging can retain finite fields from a partially nonfinite JSON object', () => {
  const raw = '{"games":8,"w":1e400,"kills":21}';
  const backing = new FakeStorage({ record: raw });
  const result = storageModule.create(backing).readJSON('record', { games: 0, w: 0, kills: 0 }, {
    mergeDefaults(stored, defaults) {
      for (const key of Object.keys(defaults)) {
        if (typeof stored[key] === 'number' && Number.isFinite(stored[key])) defaults[key] = stored[key];
      }
      return defaults;
    },
  });
  assert.deepEqual(result, { games: 8, w: 0, kills: 21 });
  assert.equal(backing.values.get('record'), raw);
  assert.deepEqual(backing.writes, []);
});

test('readJSON returns fallback when validation rejects or pipeline callbacks throw', () => {
  const fallback = { valid: true };
  const backing = new FakeStorage({ item: JSON.stringify({ valid: false }) });
  const adapter = storageModule.create(backing);
  assert.deepEqual(adapter.readJSON('item', fallback, { validate: (value) => value.valid }), fallback);
  assert.deepEqual(adapter.readJSON('item', fallback, { mergeDefaults: () => { throw new Error('bad merge'); } }), fallback);
  assert.deepEqual(adapter.readJSON('item', fallback, { migrate: () => { throw new Error('bad migration'); } }), fallback);
  assert.deepEqual(backing.writes, []);
});

test('readJSON migrates a changed valid legacy value and persists only after validation', () => {
  const backing = new FakeStorage({ tune: JSON.stringify({ schema: 1, pace: 4 }) });
  const adapter = storageModule.create(backing);
  const result = adapter.readJSON('tune', { schema: 2, speed: 1 }, {
    migrate: (legacy) => ({ schema: 2, speed: legacy.pace }),
    validate: (value) => value.schema === 2 && Number.isFinite(value.speed),
  });
  assert.deepEqual(result, { schema: 2, speed: 4 });
  assert.equal(backing.values.get('tune'), JSON.stringify({ schema: 2, speed: 4 }));
  assert.deepEqual(backing.writes, [['tune', JSON.stringify({ schema: 2, speed: 4 })]]);
});

test('readJSON lets a migration sanitize parsed nonfinite values before final validation', () => {
  const backing = new FakeStorage({ tune: '{"schema":1,"speed":1e400}' });
  const result = storageModule.create(backing).readJSON('tune', { schema: 2, speed: 1 }, {
    migrate(legacy) {
      return { schema: 2, speed: Number.isFinite(legacy.speed) ? legacy.speed : 1 };
    },
  });
  assert.deepEqual(result, { schema: 2, speed: 1 });
  assert.equal(backing.values.get('tune'), '{"schema":2,"speed":1}');
  assert.deepEqual(backing.writes, [['tune', '{"schema":2,"speed":1}']]);
});

test('readJSON falls back without writing when a migration returns unsafe JSON', () => {
  for (const migrate of [
    () => ({ schema: 2, speed: Infinity }),
    () => { const cyclic = {}; cyclic.self = cyclic; return cyclic; },
  ]) {
    const raw = '{"schema":1,"speed":4}';
    const backing = new FakeStorage({ tune: raw });
    const result = storageModule.create(backing).readJSON('tune', { schema: 2, speed: 1 }, { migrate });
    assert.deepEqual(result, { schema: 2, speed: 1 });
    assert.equal(backing.values.get('tune'), raw);
    assert.deepEqual(backing.writes, []);
  }
});

test('readJSON leaves storage untouched on failed migration and returns fallback', () => {
  const legacy = JSON.stringify({ schema: 1 });
  const backing = new FakeStorage({ tune: legacy });
  const result = storageModule.create(backing).readJSON('tune', { schema: 2 }, {
    migrate: () => ({ schema: 2, invalid: true }),
    validate: (value) => value.invalid !== true,
  });
  assert.deepEqual(result, { schema: 2 });
  assert.equal(backing.values.get('tune'), legacy);
  assert.deepEqual(backing.writes, []);
});

test('readJSON returns a valid migrated value when quota prevents its persistence', () => {
  const backing = new FakeStorage({ tune: JSON.stringify({ schema: 1 }) });
  backing.setError = new Error('quota');
  const result = storageModule.create(backing).readJSON('tune', { schema: 2 }, {
    migrate: () => ({ schema: 2 }),
    validate: (value) => value.schema === 2,
  });
  assert.deepEqual(result, { schema: 2 });
  assert.equal(backing.values.get('tune'), JSON.stringify({ schema: 1 }));
});

test('JSON writes reject invalid values and storage errors without throwing', () => {
  const backing = new FakeStorage();
  const adapter = storageModule.create(backing);
  const cyclic = {};
  cyclic.self = cyclic;
  assert.equal(adapter.writeJSON('value', { nested: [1, 2] }), true);
  assert.equal(backing.values.get('value'), '{"nested":[1,2]}');
  assert.equal(adapter.writeJSON('cycle', cyclic), false);
  assert.equal(adapter.writeJSON('missing', undefined), false);
  backing.setError = new Error('quota');
  assert.equal(adapter.writeJSON('value', { nested: true }), false);
});

test('writeJSON contains serialization-time exceptions', () => {
  const value = {};
  Object.defineProperty(value, 'broken', {
    enumerable: true,
    get() { throw new Error('getter failed'); },
  });
  assert.equal(storageModule.create(new FakeStorage()).writeJSON('value', value), false);
});

test('all adapter methods contain storage capability-access exceptions', () => {
  const inaccessible = new Proxy({}, {
    get() { throw new Error('storage capability denied'); },
  });
  const adapter = storageModule.create(inaccessible);
  const fallback = { nested: { enabled: true } };
  const json = adapter.readJSON('settings', fallback);
  assert.deepEqual(json, fallback);
  assert.notStrictEqual(json, fallback);
  assert.notStrictEqual(json.nested, fallback.nested);
  json.nested.enabled = false;
  assert.deepEqual(fallback, { nested: { enabled: true } });
  assert.equal(adapter.readString('title', 'fallback'), 'fallback');
  assert.equal(adapter.readNumber('count', 7), 7);
  assert.equal(adapter.writeJSON('settings', { enabled: true }), false);
  assert.equal(adapter.writeString('title', 'Lanes'), false);
  assert.equal(adapter.writeNumber('count', 3), false);
  assert.equal(adapter.remove('settings'), false);
});

test('typed string and number methods preserve their types and validation rules', () => {
  const backing = new FakeStorage({ title: 'Lanes', count: '12', badNumber: '12ms' });
  const adapter = storageModule.create(backing);
  assert.equal(adapter.readString('title', 'fallback', (value) => value.length > 3), 'Lanes');
  assert.equal(adapter.readString('title', 'fallback', () => false), 'fallback');
  assert.equal(adapter.readNumber('count', 0, (value) => value > 10), 12);
  assert.equal(adapter.readNumber('badNumber', 3), 3);
  assert.equal(adapter.writeString('title', 'Updated'), true);
  assert.equal(adapter.writeString('title', 7), false);
  assert.equal(adapter.writeNumber('count', 3.5), true);
  assert.equal(adapter.writeNumber('count', Infinity), false);
  assert.equal(backing.values.get('title'), 'Updated');
  assert.equal(backing.values.get('count'), '3.5');
});

test('remove and every public method reject invalid keys without throwing', () => {
  const backing = new FakeStorage({ item: 'value' });
  const adapter = storageModule.create(backing);
  for (const key of [null, undefined, 7, '']) {
    assert.deepEqual(adapter.readJSON(key, { fallback: true }), { fallback: true });
    assert.equal(adapter.readString(key, 'fallback'), 'fallback');
    assert.equal(adapter.readNumber(key, 5), 5);
    assert.equal(adapter.writeJSON(key, { value: true }), false);
    assert.equal(adapter.writeString(key, 'value'), false);
    assert.equal(adapter.writeNumber(key, 1), false);
    assert.equal(adapter.remove(key), false);
  }
  assert.equal(adapter.remove('item'), true);
  assert.equal(backing.values.has('item'), false);
  backing.removeError = new Error('security');
  assert.equal(adapter.remove('missing'), false);
});
