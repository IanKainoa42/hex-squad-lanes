import fs from 'node:fs/promises';
import path from 'node:path';
import { artifactDrift, artifactPlan, buildInfoPath, parseBuildInfo, repositoryRoot } from './artifact-utils.mjs';

async function exists(filePath) {
  return fs.access(filePath).then(() => true, () => false);
}

async function sameFile(left, right) {
  try {
    return (await fs.readFile(left)).equals(await fs.readFile(right));
  } catch {
    return false;
  }
}

async function checkPayload(payloadDir, canonicalDir, label, errors) {
  for (const relativePath of ['index.html', 'build-info.js', 'peerjs.min.js']) {
    const actual = path.join(payloadDir, relativePath);
    const expected = path.join(canonicalDir, relativePath);
    if (!await sameFile(actual, expected)) errors.push(`${label} differs for ${relativePath}.`);
  }
}

const root = repositoryRoot();
const errors = [];
let build;
try {
  build = parseBuildInfo(await fs.readFile(buildInfoPath(root), 'utf8'));
} catch (error) {
  errors.push(error.message);
}

const canonicalHtmlPath = path.join(root, 'app', 'www', 'index.html');
const canonicalHtml = await fs.readFile(canonicalHtmlPath, 'utf8').catch((error) => {
  errors.push(`Unable to read canonical HTML: ${error.message}`);
  return '';
});
const buildScriptIndex = canonicalHtml.indexOf('<script src="build-info.js"></script>');
const gameScriptIndex = canonicalHtml.indexOf('<script>', buildScriptIndex + 1);
if (buildScriptIndex < 0 || gameScriptIndex < 0 || buildScriptIndex > gameScriptIndex) {
  errors.push('Canonical HTML must load build-info.js before the inline game.');
}
if (!/const BUILD_ID\s*=\s*globalThis\.HSL_BUILD_NUMBER\s*;/.test(canonicalHtml)) {
  errors.push('Canonical HTML must keep BUILD_ID numeric by reading globalThis.HSL_BUILD_NUMBER.');
}

try {
  const plan = await artifactPlan(root);
  const drift = await artifactDrift(plan);
  if (drift.length) errors.push(`Artifact drift detected: ${drift.join(', ')}`);
} catch (error) {
  errors.push(error.message);
}

const packageJsonPath = path.join(root, 'app', 'package.json');
const packageJson = await fs.readFile(packageJsonPath, 'utf8').then(JSON.parse).catch((error) => {
  errors.push(`Unable to read package.json: ${error.message}`);
  return {};
});
if (packageJson.dependencies?.peerjs !== '1.5.4') errors.push('peerjs must be pinned exactly to 1.5.4.');

const projectPath = path.join(root, 'app', 'ios', 'App', 'App.xcodeproj', 'project.pbxproj');
if (build && await exists(projectPath)) {
  const project = await fs.readFile(projectPath, 'utf8');
  if (!project.includes(`CURRENT_PROJECT_VERSION = ${build};`)) errors.push('Generated Xcode project build number does not match build-info.js.');
}
const infoPlistPath = path.join(root, 'app', 'ios', 'App', 'App', 'Info.plist');
if (build && await exists(infoPlistPath)) {
  const infoPlist = await fs.readFile(infoPlistPath, 'utf8');
  if (!new RegExp(`<key>CFBundleVersion</key>\\s*<string>${build}</string>`).test(infoPlist)) errors.push('Generated Info.plist build number does not match build-info.js.');
}
const publicDir = path.join(root, 'app', 'ios', 'App', 'App', 'public');
if (await exists(publicDir)) await checkPayload(publicDir, path.join(root, 'app', 'www'), 'Generated public payload', errors);

const archivePath = process.env.HSL_ARCHIVE_PATH;
if (archivePath) {
  const applicationsDir = path.join(path.resolve(archivePath), 'Products', 'Applications');
  const candidates = ['Hex Squad Tactics.app', 'App.app', 'Hex Squad Lanes.app'];
  const payloadDirs = candidates.map((name) => path.join(applicationsDir, name, 'public'));
  const payloadDir = await (async () => {
    for (const candidate of payloadDirs) if (await exists(candidate)) return candidate;
    return null;
  })();
  if (!payloadDir) errors.push(`Archive payload is missing: ${payloadDirs.join(' or ')}`);
  else await checkPayload(payloadDir, path.join(root, 'app', 'www'), 'Archive payload', errors);
}

if (errors.length) throw new Error(`Release check failed:\n${errors.map((message) => `- ${message}`).join('\n')}`);
console.log('Release artifacts are consistent.');
