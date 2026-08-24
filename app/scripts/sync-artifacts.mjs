import { artifactDrift, artifactPlan, repositoryRoot, writeArtifactPlan } from './artifact-utils.mjs';

const args = process.argv.slice(2);
const checkOnly = args.length === 1 && args[0] === '--check';
if (args.length > 0 && !checkOnly) {
  throw new Error('Usage: node sync-artifacts.mjs [--check]');
}

const plan = await artifactPlan(repositoryRoot());
if (checkOnly) {
  const drift = await artifactDrift(plan);
  if (drift.length) {
    throw new Error(`Artifact drift detected:\n${drift.map((filePath) => `- ${filePath}`).join('\n')}`);
  }
  console.log('Artifact mirrors are current.');
} else {
  await writeArtifactPlan(plan);
  console.log('Generated deploy artifacts.');
}
