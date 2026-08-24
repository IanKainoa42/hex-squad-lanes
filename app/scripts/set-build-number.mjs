import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  artifactPlan,
  buildInfoPath,
  capturePath,
  parseBuildInfo,
  repositoryRoot,
  restorePath,
  writeArtifactPlan,
} from './artifact-utils.mjs';
import { assertRelease } from './check-release.mjs';

const root = repositoryRoot();
const args = process.argv.slice(2);
if (args.length !== 1) throw new Error('Provide exactly one build number.');
const [requested] = args;
if (!/^\d+$/.test(requested || '') || Number(requested) <= 0 || !Number.isSafeInteger(Number(requested))) {
  throw new Error('Build number must be one positive integer.');
}
const nextBuild = Number(requested);
const infoPath = buildInfoPath(root);
const originalBuildInfo = await fs.readFile(infoPath, 'utf8');
const currentBuild = parseBuildInfo(originalBuildInfo);
if (nextBuild <= currentBuild) {
  throw new Error(`Build number must be greater than current build ${currentBuild}.`);
}

const initialPlan = await artifactPlan(root);
const projectPath = path.join(root, 'app', 'ios', 'App', 'App.xcodeproj', 'project.pbxproj');
const configurePath = path.join(root, 'app', 'scripts', 'configure-ios-project.mjs');
const generatedProjectExists = await fs.access(projectPath).then(() => true, () => false);
if (generatedProjectExists) {
  await fs.access(configurePath);
  execFileSync(process.execPath, ['--check', configurePath], { stdio: 'pipe' });
}

const snapshots = new Map();
for (const destination of initialPlan.expected.keys()) snapshots.set(destination, await capturePath(destination));
snapshots.set(initialPlan.destinationJs, await capturePath(initialPlan.destinationJs));
if (generatedProjectExists) {
  const nativeFiles = [
    projectPath,
    path.join(root, 'app', 'ios', 'App', 'App.xcodeproj', 'xcshareddata', 'xcschemes', 'Hex Squad Tactics.xcscheme'),
    path.join(root, 'app', 'ios', 'App', 'App', 'Info.plist'),
    path.join(root, 'app', 'ios', 'App', 'fastlane', 'Fastfile'),
    path.join(root, 'app', 'ios', 'App', 'fastlane', 'Appfile'),
    path.join(root, 'app', 'ios', 'App', 'fastlane', 'release_support.rb'),
  ];
  for (const nativeFile of nativeFiles) snapshots.set(nativeFile, await capturePath(nativeFile));
}

try {
  await fs.writeFile(infoPath, `globalThis.HSL_BUILD_NUMBER = ${nextBuild};\n`);
  await writeArtifactPlan(await artifactPlan(root));
  if (generatedProjectExists) {
    execFileSync(process.execPath, [configurePath], { stdio: 'inherit', env: { ...process.env, HSL_ROOT: root } });
    // The generated public/ payload is a COPY of app/www made by `cap sync`, and
    // assertRelease compares the two. Nothing above refreshes it -- configure
    // only rewrites the native version fields -- so the copy still carried the
    // OLD build number and the check failed on every run where the generated
    // project existed, rolling the bump back. Refresh it before asserting.
    const publicDir = path.join(root, 'app', 'ios', 'App', 'App', 'public');
    if (await fs.access(publicDir).then(() => true, () => false)) {
      const canonicalInfo = path.join(root, 'app', 'www', 'build-info.js');
      const publicInfo = path.join(publicDir, 'build-info.js');
      snapshots.set(publicInfo, snapshots.get(publicInfo) ?? await capturePath(publicInfo));
      await fs.copyFile(canonicalInfo, publicInfo);
    }
    await assertRelease(root);
  }
} catch (error) {
  await fs.writeFile(infoPath, originalBuildInfo);
  for (const [destination, snapshot] of snapshots) await restorePath(destination, snapshot);
  throw error;
}

console.log(`Set build number to ${nextBuild}.`);
