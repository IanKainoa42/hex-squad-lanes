import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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

async function filesUnder(directory, relative = '') {
  if (!await exists(directory)) return [];
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const entryRelative = path.join(relative, entry.name);
    if (entry.isDirectory()) files.push(...await filesUnder(path.join(directory, entry.name), entryRelative));
    else if (entry.isFile()) files.push(entryRelative);
  }
  return files;
}

async function checkPayload(payloadDir, canonicalDir, label, errors) {
  for (const relativePath of ['index.html', 'build-info.js', 'peerjs.min.js']) {
    if (!await sameFile(path.join(payloadDir, relativePath), path.join(canonicalDir, relativePath))) {
      errors.push(`${label} differs for ${relativePath}.`);
    }
  }
  const expectedJs = await filesUnder(path.join(canonicalDir, 'js'));
  const actualJs = await filesUnder(path.join(payloadDir, 'js'));
  for (const relativePath of new Set([...expectedJs, ...actualJs])) {
    if (!await sameFile(path.join(payloadDir, 'js', relativePath), path.join(canonicalDir, 'js', relativePath))) {
      errors.push(`${label} differs for js/${relativePath}.`);
    }
  }
}

export async function releaseErrors(root = repositoryRoot()) {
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

  const projectPath = path.join(root, 'app', 'ios', 'App', 'App.xcodeproj', 'project.pbxproj');
  if (build && await exists(projectPath)) {
    const project = await fs.readFile(projectPath, 'utf8');
    const versions = [...project.matchAll(/CURRENT_PROJECT_VERSION\s*=\s*([^;]+);/g)].map((match) => match[1].trim());
    if (!versions.length || versions.some((version) => version !== String(build))) {
      errors.push('Generated Xcode project build number does not match build-info.js.');
    }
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
    let payloadDir = null;
    for (const candidate of payloadDirs) if (await exists(candidate)) { payloadDir = candidate; break; }
    if (!payloadDir) errors.push(`Archive payload is missing: ${payloadDirs.join(' or ')}`);
    else await checkPayload(payloadDir, path.join(root, 'app', 'www'), 'Archive payload', errors);
  }
  return errors;
}

export async function assertRelease(root = repositoryRoot()) {
  const errors = await releaseErrors(root);
  if (errors.length) throw new Error(`Release check failed:\n${errors.map((message) => `- ${message}`).join('\n')}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await assertRelease();
  console.log('Release artifacts are consistent.');
}
