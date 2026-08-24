const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ledger = require('../../www/js/objective-ledger.js');

test('sideIds keeps the first encountered player for each FFA or 1v1 side', () => {
  assert.deepEqual(ledger.sideIds(3, (player) => player), [0, 1, 2]);
  assert.deepEqual(ledger.sideIds(2, (player) => player), [0, 1]);
});

test('sumForSide keeps FFA scores isolated, including negative deductions', () => {
  const scores = [5, -2, 7];
  assert.equal(ledger.sumForSide(scores, 0, 3, (player) => player), 5);
  assert.equal(ledger.sumForSide(scores, 1, 3, (player) => player), -2);
  assert.equal(ledger.sumForSide(scores, 2, 3, (player) => player), 7);
  assert.deepEqual(scores, [5, -2, 7]);
});

test('team score helpers total a 2v2 CTF capture split and enforce its target', () => {
  const allianceOf = (player) => (player < 2 ? 'blue' : 'orange');
  const captures = [4, 2, 1, 0];
  assert.equal(ledger.sumForTeam(captures, 0, 4, allianceOf), 6);
  assert.equal(ledger.sumForTeam(captures, 2, 4, allianceOf), 1);
  assert.equal(ledger.meetsTargetForTeam(captures, 0, 6, 4, allianceOf), true);
  assert.equal(ledger.meetsTargetForTeam(captures, 0, 7, 4, allianceOf), false);

  const oneShort = [4, 1, 0, 0];
  assert.equal(ledger.sumForTeam(oneShort, 0, 4, allianceOf), 5);
  assert.equal(ledger.meetsTargetForTeam(oneShort, 0, 6, 4, allianceOf), false);
});

test('team helpers resolve an arbitrary team identifier only through allianceOf', () => {
  const allianceOf = (player) => (player === 99 || player < 2 ? 'blue' : 'orange');
  assert.equal(ledger.sumForTeam([4, 2, 9, 9], 99, 4, allianceOf), 6);
  assert.deepEqual([...ledger.unionForTeam([['a'], ['b'], ['c'], ['d']], 99, 4, allianceOf)], ['a', 'b']);
});

test('team score helpers total a 2v2 Rover handoff split', () => {
  const allianceOf = (player) => (player < 2 ? 'north' : 'south');
  const rovers = [3, 3, 2, 1];
  assert.equal(ledger.sumForTeam(rovers, 1, 4, allianceOf), 6);
  assert.equal(ledger.sumForTeam(rovers, 3, 4, allianceOf), 3);
  assert.equal(ledger.meetsTargetForTeam(rovers, 1, 6, 4, allianceOf), true);
});

test('sideIds and sums isolate the three teams in 2v2v2', () => {
  const teams = ['violet', 'amber', 'teal', 'violet', 'amber', 'teal'];
  const allianceOf = (player) => teams[player];
  const points = [5, 4, 3, 2, 1, 6];
  assert.deepEqual(ledger.sideIds(6, allianceOf), ['violet', 'amber', 'teal']);
  assert.equal(ledger.sumForSide(points, 'violet', 6, allianceOf), 7);
  assert.equal(ledger.sumForTeam(points, 5, 6, allianceOf), 9);
});

test('unionForSide deduplicates Raid objectives without touching member collections', () => {
  const allianceOf = (player) => (player < 2 ? 'raiders' : 'guards');
  const firstRaid = ['relay', 'vault'];
  const secondRaid = new Set(['vault', 'core']);
  const collections = [firstRaid, secondRaid, ['patrol'], ['core']];
  const found = ledger.unionForSide(collections, 'raiders', 4, allianceOf);
  assert.deepEqual([...found], ['relay', 'vault', 'core']);
  assert.notStrictEqual(found, secondRaid);
  found.add('escape');
  assert.deepEqual(firstRaid, ['relay', 'vault']);
  assert.deepEqual([...secondRaid], ['vault', 'core']);
});

test('unionForTeam accepts absent and iterable collections for its alliance only', () => {
  const allianceOf = (player) => (player % 2 === 0 ? 'blue' : 'orange');
  const collectibles = [null, ['orange-token'], new Set(['blue-token']), (function* () { yield 'orange-token'; yield 'exit'; }())];
  assert.deepEqual([...ledger.unionForTeam(collectibles, 0, 4, allianceOf)], ['blue-token']);
  assert.deepEqual([...ledger.unionForTeam(collectibles, 1, 4, allianceOf)], ['orange-token', 'exit']);
});

test('score helpers treat missing and nonfinite entries as zero while retaining deductions', () => {
  const scores = [4, undefined, '7', NaN, Infinity, -Infinity, -3];
  const allianceOf = (player) => (player < 4 ? 'alpha' : 'beta');
  assert.equal(ledger.sumForSide(scores, 'alpha', 7, allianceOf), 4);
  assert.equal(ledger.sumForSide(scores, 'beta', 7, allianceOf), -3);
  assert.equal(ledger.sumForTeam(null, 0, 7, allianceOf), 0);
});

test('invalid ledger inputs throw and invalid targets cannot win', () => {
  const allianceOf = (player) => player;
  assert.throws(() => ledger.sideIds(-1, allianceOf), RangeError);
  assert.throws(() => ledger.sumForSide([], 0, 1.5, allianceOf), RangeError);
  assert.throws(() => ledger.unionForSide([], 0, 1, null), TypeError);
  assert.throws(() => ledger.meetsTargetForTeam([6], 0, NaN, -1, allianceOf), RangeError);
  assert.throws(() => ledger.meetsTargetForTeam([6], 0, NaN, 1, null), TypeError);
  for (const target of [undefined, '6', NaN, Infinity, -1]) {
    assert.equal(ledger.meetsTargetForTeam([6], 0, target, 1, allianceOf), false);
  }
});

test('CommonJS and browser classic-script surfaces expose the same ledger API', () => {
  assert.strictEqual(globalThis.HSLObjectiveLedger, ledger);
  const source = fs.readFileSync(path.resolve(__dirname, '../../www/js/objective-ledger.js'), 'utf8');
  const browser = {};
  vm.runInNewContext(source, { globalThis: browser });
  assert.deepEqual(Object.keys(browser.HSLObjectiveLedger).sort(), [
    'meetsTargetForTeam',
    'sideIds',
    'sumForSide',
    'sumForTeam',
    'unionForSide',
    'unionForTeam',
  ]);
  assert.equal(browser.HSLObjectiveLedger.sumForSide([2, 3], 0, 2, (player) => player), 2);
});
