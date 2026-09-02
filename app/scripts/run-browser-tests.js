const { spawnSync } = require('node:child_process');
const path = require('node:path');

const mode = process.argv[2] || 'smoke';
const tests = [
  'test-manual-aim-notice.js',
  'test-teleport-arrival.js',
  'test-turn-simultaneous.js',
  'test-zomboids-free.js',
  'test-storage-integration.js',
  'test-shape-sheet-ports.js',
  'test-tb-stun-turnlock.js',
  'test-muzzle-port-wall.js',
  'test-tb-fire-mode.js',
  'test-tb-sight-ring.js',
  'test-rt-sight-ring.js',
  'test-tb-settle.js',
  'test-chat-viewports.js',
  'test-class-movement.js',
  'test-training-lessons.js',
  'test-mp-guest-parity.js',
  'test-mp-guest-controls.js',
  'test-mp-aim-prediction.js',
  'test-mp-guest-identity.js',
  'test-mp-snapshot-size.js'
];

if (mode === 'full') tests.unshift('test-objective-ledger-integration.js', 'test-ring-collapse.js');
if (mode !== 'smoke' && mode !== 'full') throw new Error(`Unknown browser test mode: ${mode}`);

const root = path.resolve(__dirname, '..', '..');
for (const test of tests) {
  const result = spawnSync(process.execPath, [path.join(root, 'tools', test)], {
    cwd: root,
    stdio: 'inherit'
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
