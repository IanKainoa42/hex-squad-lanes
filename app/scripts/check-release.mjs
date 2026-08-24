import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { artifactDrift, artifactPlan, buildInfoPath, parseBuildInfo, repositoryRoot } from './artifact-utils.mjs';

const CAPACITOR_GENERATED_PUBLIC_EXTRAS = new Set([
  'cordova.js',
  'cordova_plugins.js',
]);

async function exists(filePath) {
  return fs.access(filePath).then(() => true, () => false);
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
  if (!await exists(payloadDir)) {
    errors.push(`${label} directory is missing: ${payloadDir}`);
    return;
  }

  const expectedFiles = await filesUnder(canonicalDir);
  const actualFiles = await filesUnder(payloadDir);
  const expectedSet = new Set(expectedFiles);
  const actualSet = new Set(actualFiles);

  for (const relativePath of expectedFiles) {
    if (!actualSet.has(relativePath)) {
      errors.push(`${label} is missing ${relativePath}.`);
      continue;
    }
    const expected = await fs.readFile(path.join(canonicalDir, relativePath));
    const actual = await fs.readFile(path.join(payloadDir, relativePath));
    if (!actual.equals(expected)) errors.push(`${label} differs for ${relativePath}.`);
  }

  for (const relativePath of actualFiles) {
    if (!expectedSet.has(relativePath) && !CAPACITOR_GENERATED_PUBLIC_EXTRAS.has(relativePath)) {
      errors.push(`${label} has unexpected file ${relativePath}.`);
    }
  }
}

export function parseReleaseOptions(args = process.argv.slice(2), env = process.env) {
  const options = {};
  if (env.HSL_ARCHIVE_PATH) options.archivePath = path.resolve(env.HSL_ARCHIVE_PATH);
  for (let index = 0; index < args.length; index += 1) {
    const option = args[index];
    if (option !== '--public-dir' && option !== '--archive-path') {
      throw new Error(`Unknown release-check option: ${option}`);
    }
    const value = args[index + 1];
    if (!value || value.startsWith('--')) throw new Error(`${option} requires a path.`);
    const key = option === '--public-dir' ? 'publicDir' : 'archivePath';
    if (options[key]) throw new Error(`${option} may be provided only once.`);
    options[key] = path.resolve(value);
    index += 1;
  }
  return options;
}

export async function releaseErrors(root = repositoryRoot(), options = {}) {
  const errors = [];
  let build;
  try {
    build = parseBuildInfo(await fs.readFile(buildInfoPath(root), 'utf8'));
  } catch (error) {
    errors.push(error.message);
  }

  const canonicalDir = path.join(root, 'app', 'www');
  const canonicalHtmlPath = path.join(canonicalDir, 'index.html');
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
    if (!new RegExp(`<key>CFBundleVersion</key>\\s*<string>${build}</string>`).test(infoPlist)) {
      errors.push('Generated Info.plist build number does not match build-info.js.');
    }
  }

  const defaultPublicDir = path.join(root, 'app', 'ios', 'App', 'App', 'public');
  const publicDir = options.publicDir || defaultPublicDir;
  if (options.publicDir || await exists(defaultPublicDir)) {
    await checkPayload(publicDir, canonicalDir, 'Generated public payload', errors);
  }

  if (options.archivePath) {
    const bundleDir = path.join(options.archivePath, 'Products', 'Applications', 'Hex Squad Tactics.app');
    if (!await exists(bundleDir)) {
      errors.push(`Archive bundle Hex Squad Tactics.app is missing: ${bundleDir}`);
    } else {
      await checkPayload(path.join(bundleDir, 'public'), canonicalDir, 'Archive payload', errors);
    }
  }
  return errors;
}

export async function assertRelease(root = repositoryRoot(), options = {}) {
  const errors = await releaseErrors(root, options);
  if (errors.length) throw new Error(`Release check failed:\n${errors.map((message) => `- ${message}`).join('\n')}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await assertRelease(repositoryRoot(), parseReleaseOptions());
  console.log('Release artifacts are consistent.');
}
