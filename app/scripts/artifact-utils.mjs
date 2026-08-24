import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const PRO_ANCHOR = 'function isPro(){return PRO;}';
const PEER_SOURCE_MAP_COMMENT = /\n?\/\/# sourceMappingURL=peerjs\.min\.js\.map\s*$/;

export function repositoryRoot() {
  return path.resolve(process.env.HSL_ROOT || path.join(scriptDir, '..', '..'));
}

export function buildInfoPath(root = repositoryRoot()) {
  return path.join(root, 'app', 'www', 'build-info.js');
}

export function parseBuildInfo(text, label = 'build-info.js') {
  const match = text.match(/^\s*globalThis\.HSL_BUILD_NUMBER\s*=\s*(\d+)\s*;\s*$/);
  if (!match || Number(match[1]) <= 0 || !Number.isSafeInteger(Number(match[1]))) {
    throw new Error(`${label} must set globalThis.HSL_BUILD_NUMBER to one positive integer.`);
  }
  return Number(match[1]);
}

async function walkFiles(sourceDir, relative = '') {
  const entries = await fs.readdir(sourceDir, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const entryRelative = path.join(relative, entry.name);
    if (entry.isDirectory()) {
      files.push(...await walkFiles(path.join(sourceDir, entry.name), entryRelative));
    } else if (entry.isFile()) {
      files.push(entryRelative);
    }
  }
  return files;
}

async function readRequired(filePath) {
  try {
    return await fs.readFile(filePath);
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error(`Required artifact source is missing: ${filePath}`);
    throw error;
  }
}

export async function artifactPlan(root = repositoryRoot()) {
  const canonicalPath = path.join(root, 'app', 'www', 'index.html');
  const buildPath = buildInfoPath(root);
  const peerPath = path.join(root, 'app', 'node_modules', 'peerjs', 'dist', 'peerjs.min.js');
  const canonical = (await readRequired(canonicalPath)).toString('utf8');
  const buildInfo = (await readRequired(buildPath)).toString('utf8');
  parseBuildInfo(buildInfo);
  const occurrences = canonical.split(PRO_ANCHOR).length - 1;
  if (occurrences !== 1) {
    throw new Error(`Canonical HTML must contain exactly one Pro anchor; found ${occurrences}.`);
  }

  const expected = new Map([
    [path.join(root, 'index.html'), Buffer.from(canonical)],
    [path.join(root, 'cascade-lanes.html'), Buffer.from(canonical)],
    [path.join(root, 'lanes.html'), Buffer.from(canonical.replace(PRO_ANCHOR, 'function isPro(){return true;}'))],
    [path.join(root, 'build-info.js'), Buffer.from(buildInfo)],
  ]);
  const peer = await readRequired(peerPath);
  expected.set(path.join(root, 'app', 'www', 'peerjs.min.js'), Buffer.from(peer.toString('utf8').replace(PEER_SOURCE_MAP_COMMENT, '\n')));
  expected.set(path.join(root, 'peerjs.min.js'), Buffer.from(peer.toString('utf8').replace(PEER_SOURCE_MAP_COMMENT, '\n')));

  const sourceJs = path.join(root, 'app', 'www', 'js');
  try {
    for (const relativePath of await walkFiles(sourceJs)) {
      expected.set(path.join(root, 'js', relativePath), await fs.readFile(path.join(sourceJs, relativePath)));
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  return { expected, sourceJs, destinationJs: path.join(root, 'js') };
}

async function pathExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function filesUnder(directory) {
  if (!await pathExists(directory)) return [];
  return walkFiles(directory);
}

export async function artifactDrift(plan) {
  const drift = [];
  for (const [destination, expected] of plan.expected) {
    let actual;
    try {
      actual = await fs.readFile(destination);
    } catch (error) {
      if (error.code === 'ENOENT') {
        drift.push(destination);
        continue;
      }
      throw error;
    }
    if (!actual.equals(expected)) drift.push(destination);
  }
  const expectedJs = new Set([...plan.expected.keys()].filter((filePath) => filePath.startsWith(`${plan.destinationJs}${path.sep}`))
    .map((filePath) => path.relative(plan.destinationJs, filePath)));
  for (const relativePath of await filesUnder(plan.destinationJs)) {
    if (!expectedJs.has(relativePath)) drift.push(path.join(plan.destinationJs, relativePath));
  }
  return drift;
}

export async function writeArtifactPlan(plan) {
  await fs.rm(plan.destinationJs, { recursive: true, force: true });
  for (const [destination, content] of plan.expected) {
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, content);
  }
}

export async function capturePath(target) {
  try {
    const stats = await fs.lstat(target);
    if (stats.isDirectory()) {
      const entries = new Map();
      for (const relativePath of await walkFiles(target)) {
        entries.set(relativePath, await fs.readFile(path.join(target, relativePath)));
      }
      return { type: 'directory', entries };
    }
    return { type: 'file', content: await fs.readFile(target) };
  } catch (error) {
    if (error.code === 'ENOENT') return { type: 'missing' };
    throw error;
  }
}

export async function restorePath(target, snapshot) {
  await fs.rm(target, { recursive: true, force: true });
  if (snapshot.type === 'missing') return;
  if (snapshot.type === 'file') {
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, snapshot.content);
    return;
  }
  for (const [relativePath, content] of snapshot.entries) {
    const destination = path.join(target, relativePath);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, content);
  }
}
