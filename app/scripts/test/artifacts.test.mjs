import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(testDir, '..', '..');
const repoDir = path.resolve(appDir, '..');
const scriptsDir = path.join(appDir, 'scripts');

function run(script, root, args = [], environment = {}) {
  try {
    return {
      status: 0,
      stdout: execFileSync(process.execPath, [path.join(scriptsDir, script), ...args], {
        encoding: 'utf8',
        env: { ...process.env, HSL_ROOT: root, ...environment },
        stdio: ['ignore', 'pipe', 'pipe'],
      }),
      stderr: '',
    };
  } catch (error) {
    return {
      status: error.status ?? 1,
      stdout: error.stdout?.toString() ?? '',
      stderr: error.stderr?.toString() ?? '',
    };
  }
}

async function makeFixture({ html = null } = {}) {
  const root = await mkdtemp(path.join(tmpdir(), 'hsl-artifacts-'));
  const canonical = html ?? [
    '<!doctype html>',
    '<script src="build-info.js"></script>',
    '<script src="peerjs.min.js"></script>',
    '<script>',
    'const BUILD_ID=globalThis.HSL_BUILD_NUMBER;',
    'function isPro(){return PRO;}',
    '</script>',
  ].join('\n');
  await mkdir(path.join(root, 'app', 'www'), { recursive: true });
  await mkdir(path.join(root, 'app', 'node_modules', 'peerjs', 'dist'), { recursive: true });
  await mkdir(path.join(root, 'app', 'scripts'), { recursive: true });
  await writeFile(path.join(root, 'app', 'www', 'index.html'), canonical);
  await writeFile(path.join(root, 'app', 'www', 'build-info.js'), 'globalThis.HSL_BUILD_NUMBER = 299;\n');
  await writeFile(path.join(root, 'app', 'node_modules', 'peerjs', 'dist', 'peerjs.min.js'), '/* peerjs fixture */\n');
  await writeFile(path.join(root, 'app', 'package.json'), JSON.stringify({ dependencies: { peerjs: '1.5.4' } }));
  return root;
}

async function destroyFixture(root) {
  await rm(root, { recursive: true, force: true });
}

test('artifact check reports drift without rewriting the generated file', async (t) => {
  const root = await makeFixture();
  t.after(() => destroyFixture(root));
  await mkdir(path.join(root, 'app', 'www', 'js'), { recursive: true });
  await writeFile(path.join(root, 'app', 'www', 'js', 'current.js'), 'current\n');

  const sync = run('sync-artifacts.mjs', root);
  assert.equal(sync.status, 0, sync.stderr);
  assert.equal(await readFile(path.join(root, 'index.html'), 'utf8'), await readFile(path.join(root, 'app', 'www', 'index.html'), 'utf8'));
  assert.match(await readFile(path.join(root, 'lanes.html'), 'utf8'), /function isPro\(\)\{return true;\}/);

  const drift = '<!doctype html>drift\n';
  await writeFile(path.join(root, 'index.html'), drift);
  const check = run('sync-artifacts.mjs', root, ['--check']);
  assert.notEqual(check.status, 0);
  assert.equal(await readFile(path.join(root, 'index.html'), 'utf8'), drift);

  await writeFile(path.join(root, 'index.html'), await readFile(path.join(root, 'app', 'www', 'index.html'), 'utf8'));
  await mkdir(path.join(root, 'js'), { recursive: true });
  await writeFile(path.join(root, 'js', 'stale.js'), 'stale\n');
  assert.notEqual(run('sync-artifacts.mjs', root, ['--check']).status, 0);
  assert.equal(run('sync-artifacts.mjs', root).status, 0);
  await assert.rejects(readFile(path.join(root, 'js', 'stale.js'), 'utf8'));
  assert.equal(await readFile(path.join(root, 'js', 'current.js'), 'utf8'), 'current\n');
});

test('artifact sync rejects a canonical page without exactly one Pro anchor', async (t) => {
  const roots = await Promise.all([
    makeFixture({ html: '<script>function isPro(){return false;}</script>' }),
    makeFixture({ html: '<script>function isPro(){return PRO;}function isPro(){return PRO;}</script>' }),
  ]);
  t.after(() => Promise.all(roots.map(destroyFixture)));

  for (const root of roots) {
    const result = run('sync-artifacts.mjs', root);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /exactly one Pro anchor/i);
  }
});

test('build setter rejects invalid and non-increasing values before changing build-info', async (t) => {
  const root = await makeFixture();
  t.after(() => destroyFixture(root));
  const buildInfo = path.join(root, 'app', 'www', 'build-info.js');

  for (const value of ['0', '-1', '299', '298', '300.5', 'nope']) {
    const result = run('set-build-number.mjs', root, [value]);
    assert.notEqual(result.status, 0, value);
    assert.match(result.stderr, /positive integer|greater than current/i);
    assert.equal(await readFile(buildInfo, 'utf8'), 'globalThis.HSL_BUILD_NUMBER = 299;\n');
  }
});

test('build setter restores artifacts and build-info when a later generated-iOS step fails', async (t) => {
  const root = await makeFixture();
  t.after(() => destroyFixture(root));
  const projectDir = path.join(root, 'app', 'ios', 'App', 'App.xcodeproj');
  await mkdir(projectDir, { recursive: true });
  await writeFile(path.join(projectDir, 'project.pbxproj'), 'broken generated project\n');
  await writeFile(path.join(root, 'app', 'scripts', 'configure-ios-project.mjs'), 'throw new Error("generated iOS failure");\n');

  const result = run('set-build-number.mjs', root, ['300']);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /generated iOS failure/i);
  assert.equal(await readFile(path.join(root, 'app', 'www', 'build-info.js'), 'utf8'), 'globalThis.HSL_BUILD_NUMBER = 299;\n');
  await assert.rejects(readFile(path.join(root, 'index.html'), 'utf8'));
});

test('release check skips absent generated iOS payloads and validates present public payloads', async (t) => {
  const root = await makeFixture();
  t.after(() => destroyFixture(root));
  assert.equal(run('sync-artifacts.mjs', root).status, 0);
  assert.equal(run('check-release.mjs', root).status, 0);

  const publicDir = path.join(root, 'app', 'ios', 'App', 'App', 'public');
  await mkdir(publicDir, { recursive: true });
  await writeFile(path.join(publicDir, 'index.html'), 'stale payload\n');
  const result = run('check-release.mjs', root);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /generated public payload/i);
});

test('release check recognizes an App-named archive payload when supplied', async (t) => {
  const root = await makeFixture();
  t.after(() => destroyFixture(root));
  assert.equal(run('sync-artifacts.mjs', root).status, 0);
  const archive = path.join(root, 'archive');
  const payloadDir = path.join(archive, 'Products', 'Applications', 'App.app', 'public');
  await mkdir(payloadDir, { recursive: true });
  for (const relativePath of ['index.html', 'build-info.js', 'peerjs.min.js']) {
    await writeFile(path.join(payloadDir, relativePath), await readFile(path.join(root, 'app', 'www', relativePath)));
  }
  const result = run('check-release.mjs', root, [], { HSL_ARCHIVE_PATH: archive });
  assert.equal(result.status, 0, result.stderr);
});
