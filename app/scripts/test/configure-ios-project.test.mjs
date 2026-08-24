import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { access, cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const scriptsDir = path.resolve(testDir, '..');

const PBXPROJ = `// !$*UTF8*$!
1234567890ABCDEF12345678 /* App.app */ = {isa = PBXFileReference; explicitFileType = wrapper.application; path = App.app; sourceTree = BUILT_PRODUCTS_DIR; };
ABCDEF1234567890ABCDEF12 /* App */ = {
\t\t\tisa = PBXNativeTarget;
\t\t\tbuildConfigurationList = AAAABBBBCCCCDDDDEEEEFFFF /* Build configuration list for PBXNativeTarget "App" */;
\t\t\tname = App;
\t\t\tpackageProductDependencies = (
\t\t\t);
\t\t\tproductName = App;
\t\t\tproductReference = 1234567890ABCDEF12345678 /* App.app */;
};
AAAABBBBCCCCDDDDEEEEFFFF /* Build configuration list for PBXNativeTarget "App" */ = {
\tisa = XCConfigurationList;
};
\t\t\t\tCURRENT_PROJECT_VERSION = 17;
\t\t\t\tPRODUCT_BUNDLE_IDENTIFIER = com.ianrichardson.hexsquadlanes;
\t\t\t\tCURRENT_PROJECT_VERSION = 29;
\t\t\t\tPRODUCT_BUNDLE_IDENTIFIER = com.ianrichardson.hexsquadlanes;
`;

const INFO_PLIST = `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0">
<dict>
\t<key>CFBundleDisplayName</key>
\t<string>App</string>
\t<key>CFBundleVersion</key>
\t<string>17</string>
</dict>
</plist>
`;

const TEMPLATES = {
  Fastfile: 'default_platform(:ios)\n# tracked Fastfile bytes\n',
  Appfile: 'app_identifier("com.ianrichardson.hexsquadlanes")\n',
  'release_support.rb': 'module ReleaseSupport\nend\n',
};

async function makeFixture({ buildInfo = 'globalThis.HSL_BUILD_NUMBER = 304;\n', project = PBXPROJ, plist = INFO_PLIST } = {}) {
  const root = await mkdtemp(path.join(tmpdir(), 'hsl-ios-config-'));
  const appDir = path.join(root, 'app');
  const generatedRoot = path.join(appDir, 'ios', 'App');
  await mkdir(path.join(appDir, 'scripts'), { recursive: true });
  await mkdir(path.join(appDir, 'www'), { recursive: true });
  await mkdir(path.join(appDir, 'fastlane'), { recursive: true });
  await mkdir(path.join(generatedRoot, 'App.xcodeproj'), { recursive: true });
  await mkdir(path.join(generatedRoot, 'App'), { recursive: true });
  await cp(path.join(scriptsDir, 'configure-ios-project.mjs'), path.join(appDir, 'scripts', 'configure-ios-project.mjs'));
  await cp(path.join(scriptsDir, 'artifact-utils.mjs'), path.join(appDir, 'scripts', 'artifact-utils.mjs'));
  await writeFile(path.join(appDir, 'www', 'build-info.js'), buildInfo);
  for (const [name, contents] of Object.entries(TEMPLATES)) {
    await writeFile(path.join(appDir, 'fastlane', name), contents);
  }
  await writeFile(path.join(appDir, 'fastlane', 'AuthKey.json'), '{"secret":true}\n');
  await writeFile(path.join(appDir, 'fastlane', 'AuthKey_TEST.p8'), 'PRIVATE KEY\n');
  await writeFile(path.join(generatedRoot, 'App.xcodeproj', 'project.pbxproj'), project);
  await writeFile(path.join(generatedRoot, 'App', 'Info.plist'), plist);
  return { root, appDir, generatedRoot };
}

function run(fixture) {
  try {
    return {
      status: 0,
      stdout: execFileSync(process.execPath, [path.join(fixture.appDir, 'scripts', 'configure-ios-project.mjs')], {
        encoding: 'utf8',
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

async function snapshotGenerated(fixture) {
  return {
    project: await readFile(path.join(fixture.generatedRoot, 'App.xcodeproj', 'project.pbxproj'), 'utf8'),
    plist: await readFile(path.join(fixture.generatedRoot, 'App', 'Info.plist'), 'utf8'),
  };
}

test('configuration reconstructs release identity and tracked templates idempotently', async (t) => {
  const fixture = await makeFixture();
  t.after(() => rm(fixture.root, { recursive: true, force: true }));

  const first = run(fixture);
  assert.equal(first.status, 0, first.stderr);
  const projectPath = path.join(fixture.generatedRoot, 'App.xcodeproj', 'project.pbxproj');
  const project = await readFile(projectPath, 'utf8');
  assert.match(project, /ABCDEF1234567890ABCDEF12 \/\* Hex Squad Tactics \*\//);
  assert.match(project, /name = "Hex Squad Tactics";/);
  assert.match(project, /productName = "Hex Squad Tactics";/);
  assert.match(project, /path = "Hex Squad Tactics\.app";/);
  assert.equal([...project.matchAll(/CURRENT_PROJECT_VERSION = 304;/g)].length, 2);
  assert.equal([...project.matchAll(/CURRENT_PROJECT_VERSION\s*=/g)].length, 2);
  assert.equal([...project.matchAll(/PRODUCT_BUNDLE_IDENTIFIER = com\.ianrichardson\.hexsquadlanes;/g)].length, 2);

  const plist = await readFile(path.join(fixture.generatedRoot, 'App', 'Info.plist'), 'utf8');
  assert.match(plist, /<key>CFBundleDisplayName<\/key>\s*<string>Hex Squad<\/string>/);
  assert.match(plist, /<key>CFBundleVersion<\/key>\s*<string>304<\/string>/);

  const scheme = await readFile(path.join(fixture.generatedRoot, 'App.xcodeproj', 'xcshareddata', 'xcschemes', 'Hex Squad Tactics.xcscheme'), 'utf8');
  assert.match(scheme, /BlueprintIdentifier = "ABCDEF1234567890ABCDEF12"/);
  assert.match(scheme, /BuildableName = "Hex Squad Tactics\.app"/);
  assert.match(scheme, /BlueprintName = "Hex Squad Tactics"/);

  const installedFastlane = path.join(fixture.generatedRoot, 'fastlane');
  for (const [name, expected] of Object.entries(TEMPLATES)) {
    assert.equal(await readFile(path.join(installedFastlane, name), 'utf8'), expected);
  }
  await assert.rejects(access(path.join(installedFastlane, 'AuthKey.json')));
  await assert.rejects(access(path.join(installedFastlane, 'AuthKey_TEST.p8')));

  const afterFirst = {
    project: await readFile(projectPath),
    plist: await readFile(path.join(fixture.generatedRoot, 'App', 'Info.plist')),
    scheme: await readFile(path.join(fixture.generatedRoot, 'App.xcodeproj', 'xcshareddata', 'xcschemes', 'Hex Squad Tactics.xcscheme')),
    templates: await Promise.all(Object.keys(TEMPLATES).map((name) => readFile(path.join(installedFastlane, name)))),
  };
  const second = run(fixture);
  assert.equal(second.status, 0, second.stderr);
  assert.deepEqual(await readFile(projectPath), afterFirst.project);
  assert.deepEqual(await readFile(path.join(fixture.generatedRoot, 'App', 'Info.plist')), afterFirst.plist);
  assert.deepEqual(await readFile(path.join(fixture.generatedRoot, 'App.xcodeproj', 'xcshareddata', 'xcschemes', 'Hex Squad Tactics.xcscheme')), afterFirst.scheme);
  assert.deepEqual(await Promise.all(Object.keys(TEMPLATES).map((name) => readFile(path.join(installedFastlane, name)))), afterFirst.templates);
});

test('configuration rejects missing and invalid canonical build data before generated writes', async (t) => {
  const invalidBuilds = [
    ['', /positive integer|build-info/i],
    ['globalThis.HSL_BUILD_NUMBER = nope;\n', /positive integer/i],
    ['globalThis.HSL_BUILD_NUMBER = 304.5;\n', /positive integer/i],
    ['globalThis.HSL_BUILD_NUMBER = 0;\n', /positive integer/i],
    ['globalThis.HSL_BUILD_NUMBER = -4;\n', /positive integer/i],
  ];
  for (const [buildInfo, message] of invalidBuilds) {
    const fixture = await makeFixture({ buildInfo });
    t.after(() => rm(fixture.root, { recursive: true, force: true }));
    const before = await snapshotGenerated(fixture);
    const result = run(fixture);
    assert.notEqual(result.status, 0, buildInfo);
    assert.match(result.stderr, message);
    assert.deepEqual(await snapshotGenerated(fixture), before);
  }
});

test('configuration validates every generated anchor before changing any generated file', async (t) => {
  const invalidFixtures = [
    { project: PBXPROJ.replace('isa = PBXNativeTarget;', 'isa = PBXAggregateTarget;'), message: /identify.*target/i },
    { project: PBXPROJ.replace('\t\t\t\tCURRENT_PROJECT_VERSION = 29;\n', ''), message: /exactly two CURRENT_PROJECT_VERSION/i },
    { project: PBXPROJ.replace('PRODUCT_BUNDLE_IDENTIFIER = com.ianrichardson.hexsquadlanes;', 'PRODUCT_BUNDLE_IDENTIFIER = wrong.example;'), message: /bundle identifier/i },
    { plist: INFO_PLIST.replace('<key>CFBundleDisplayName</key>', '<key>WrongDisplayName</key>'), message: /CFBundleDisplayName/i },
    { plist: INFO_PLIST.replace('<key>CFBundleVersion</key>', '<key>WrongVersion</key>'), message: /CFBundleVersion/i },
  ];
  for (const options of invalidFixtures) {
    const fixture = await makeFixture(options);
    t.after(() => rm(fixture.root, { recursive: true, force: true }));
    const before = await snapshotGenerated(fixture);
    const result = run(fixture);
    assert.notEqual(result.status, 0, result.stderr);
    assert.match(result.stderr, options.message);
    assert.deepEqual(await snapshotGenerated(fixture), before);
    await assert.rejects(access(path.join(fixture.generatedRoot, 'fastlane', 'Fastfile')));
  }
});

test('configuration requires all tracked release templates before generated writes', async (t) => {
  const fixture = await makeFixture();
  t.after(() => rm(fixture.root, { recursive: true, force: true }));
  await rm(path.join(fixture.appDir, 'fastlane', 'release_support.rb'));
  const before = await snapshotGenerated(fixture);

  const result = run(fixture);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /release_support\.rb/);
  assert.deepEqual(await snapshotGenerated(fixture), before);
  await assert.rejects(access(path.join(fixture.generatedRoot, 'fastlane', 'Fastfile')));
});
