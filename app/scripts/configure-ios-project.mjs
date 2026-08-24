import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseBuildInfo } from './artifact-utils.mjs';

const scriptPath = fileURLToPath(import.meta.url);
const defaultAppDir = path.resolve(path.dirname(scriptPath), '..');
const targetName = 'Hex Squad Tactics';
const displayName = 'Hex Squad';
const bundleIdentifier = 'com.ianrichardson.hexsquadlanes';
const priorNames = ['App', 'Hex Squad Lanes'];
const releaseTemplateNames = ['Fastfile', 'Appfile', 'release_support.rb'];

async function readRequired(filePath, label) {
  try {
    return await fs.readFile(filePath);
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error(`Missing ${label}: ${filePath}`);
    throw error;
  }
}

function occurrences(text, pattern) {
  return [...text.matchAll(pattern)];
}

function configuredProject(source, build) {
  const targetMatches = occurrences(
    source,
    /([A-F0-9]+) \/\* (?:App|Hex Squad Lanes|Hex Squad Tactics) \*\/ = \{\n\s+isa = PBXNativeTarget;/g,
  );
  if (targetMatches.length !== 1) {
    throw new Error(`Could not identify exactly one Capacitor app target; found ${targetMatches.length}.`);
  }

  const buildMatches = occurrences(source, /CURRENT_PROJECT_VERSION\s*=\s*[^;]+;/g);
  if (buildMatches.length !== 2) {
    throw new Error(`Generated project must contain exactly two CURRENT_PROJECT_VERSION values; found ${buildMatches.length}.`);
  }

  const bundleMatches = occurrences(source, /PRODUCT_BUNDLE_IDENTIFIER\s*=\s*([^;]+);/g);
  if (bundleMatches.length !== 2 || bundleMatches.some((match) => match[1].trim() !== bundleIdentifier)) {
    throw new Error(`Generated project must contain exactly two ${bundleIdentifier} bundle identifier values.`);
  }

  const targetId = targetMatches[0][1];
  let project = source;
  for (const priorName of priorNames) {
    project = project.replaceAll(`${targetId} /* ${priorName} */`, `${targetId} /* ${targetName} */`);
    project = project.replaceAll(
      `Build configuration list for PBXNativeTarget "${priorName}"`,
      `Build configuration list for PBXNativeTarget "${targetName}"`,
    );
    project = project.replace(
      `\t\t\tname = ${priorName === 'App' ? priorName : `"${priorName}"`};\n\t\t\tpackageProductDependencies`,
      `\t\t\tname = "${targetName}";\n\t\t\tpackageProductDependencies`,
    );
    project = project.replace(
      `\t\t\tproductName = ${priorName === 'App' ? priorName : `"${priorName}"`};\n\t\t\tproductReference`,
      `\t\t\tproductName = "${targetName}";\n\t\t\tproductReference`,
    );
    project = project.replaceAll(`/* ${priorName}.app */`, `/* ${targetName}.app */`);
    project = project.replace(
      `path = ${priorName === 'App' ? `${priorName}.app` : `"${priorName}.app"`}; sourceTree = BUILT_PRODUCTS_DIR;`,
      `path = "${targetName}.app"; sourceTree = BUILT_PRODUCTS_DIR;`,
    );
  }
  project = project.replace(
    /CURRENT_PROJECT_VERSION\s*=\s*[^;]+;/g,
    `CURRENT_PROJECT_VERSION = ${build};`,
  );

  const required = [
    `${targetId} /* ${targetName} */ = {`,
    `name = "${targetName}";`,
    `productName = "${targetName}";`,
    `path = "${targetName}.app";`,
  ];
  for (const value of required) {
    if (!project.includes(value)) throw new Error(`Xcode reconstruction verification failed; missing: ${value}`);
  }
  const resultingBuilds = occurrences(project, /CURRENT_PROJECT_VERSION\s*=\s*([^;]+);/g);
  if (resultingBuilds.length !== 2 || resultingBuilds.some((match) => match[1].trim() !== String(build))) {
    throw new Error(`Xcode reconstruction did not produce exactly two build ${build} values.`);
  }
  return { project, targetId };
}

function configuredInfoPlist(source, build) {
  const displayMatches = occurrences(
    source,
    /<key>CFBundleDisplayName<\/key>\s*<string>[^<]*<\/string>/g,
  );
  if (displayMatches.length !== 1) {
    throw new Error(`Generated Info.plist must contain exactly one CFBundleDisplayName; found ${displayMatches.length}.`);
  }
  const buildMatches = occurrences(
    source,
    /<key>CFBundleVersion<\/key>\s*<string>[^<]*<\/string>/g,
  );
  if (buildMatches.length !== 1) {
    throw new Error(`Generated Info.plist must contain exactly one CFBundleVersion; found ${buildMatches.length}.`);
  }

  const plist = source
    .replace(
      /(<key>CFBundleDisplayName<\/key>\s*<string>)[^<]*(<\/string>)/,
      `$1${displayName}$2`,
    )
    .replace(
      /(<key>CFBundleVersion<\/key>\s*<string>)[^<]*(<\/string>)/,
      `$1${build}$2`,
    );
  if (!new RegExp(`<key>CFBundleDisplayName</key>\\s*<string>${displayName}</string>`).test(plist)) {
    throw new Error(`Could not preserve CFBundleDisplayName as ${displayName}.`);
  }
  if (!new RegExp(`<key>CFBundleVersion</key>\\s*<string>${build}</string>`).test(plist)) {
    throw new Error(`Could not apply canonical CFBundleVersion ${build}.`);
  }
  return plist;
}

function scheme(targetId) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Scheme
   LastUpgradeVersion = "1700"
   version = "1.7">
   <BuildAction
      parallelizeBuildables = "YES"
      buildImplicitDependencies = "YES"
      buildArchitectures = "Automatic">
      <BuildActionEntries>
         <BuildActionEntry
            buildForTesting = "YES"
            buildForRunning = "YES"
            buildForProfiling = "YES"
            buildForArchiving = "YES"
            buildForAnalyzing = "YES">
            <BuildableReference
               BuildableIdentifier = "primary"
               BlueprintIdentifier = "${targetId}"
               BuildableName = "${targetName}.app"
               BlueprintName = "${targetName}"
               ReferencedContainer = "container:App.xcodeproj">
            </BuildableReference>
         </BuildActionEntry>
      </BuildActionEntries>
   </BuildAction>
   <TestAction
      buildConfiguration = "Debug"
      selectedDebuggerIdentifier = "Xcode.DebuggerFoundation.Debugger.LLDB"
      selectedLauncherIdentifier = "Xcode.DebuggerFoundation.Launcher.LLDB"
      shouldUseLaunchSchemeArgsEnv = "YES">
      <Testables>
      </Testables>
   </TestAction>
   <LaunchAction
      buildConfiguration = "Debug"
      selectedDebuggerIdentifier = "Xcode.DebuggerFoundation.Debugger.LLDB"
      selectedLauncherIdentifier = "Xcode.DebuggerFoundation.Launcher.LLDB"
      launchStyle = "0"
      useCustomWorkingDirectory = "NO"
      ignoresPersistentStateOnLaunch = "NO"
      debugDocumentVersioning = "YES"
      debugServiceExtension = "internal"
      allowLocationSimulation = "YES">
      <BuildableProductRunnable
         runnableDebuggingMode = "0">
         <BuildableReference
            BuildableIdentifier = "primary"
            BlueprintIdentifier = "${targetId}"
            BuildableName = "${targetName}.app"
            BlueprintName = "${targetName}"
            ReferencedContainer = "container:App.xcodeproj">
         </BuildableReference>
      </BuildableProductRunnable>
   </LaunchAction>
   <ProfileAction
      buildConfiguration = "Release"
      shouldUseLaunchSchemeArgsEnv = "YES"
      savedToolIdentifier = ""
      useCustomWorkingDirectory = "NO"
      debugDocumentVersioning = "YES">
      <BuildableProductRunnable
         runnableDebuggingMode = "0">
         <BuildableReference
            BuildableIdentifier = "primary"
            BlueprintIdentifier = "${targetId}"
            BuildableName = "${targetName}.app"
            BlueprintName = "${targetName}"
            ReferencedContainer = "container:App.xcodeproj">
         </BuildableReference>
      </BuildableProductRunnable>
   </ProfileAction>
   <AnalyzeAction
      buildConfiguration = "Debug">
   </AnalyzeAction>
   <ArchiveAction
      buildConfiguration = "Release"
      revealArchiveInOrganizer = "YES">
   </ArchiveAction>
</Scheme>
`;
}

export async function configureIosProject({ appDir = defaultAppDir } = {}) {
  const generatedRoot = path.join(appDir, 'ios', 'App');
  const projectPath = path.join(generatedRoot, 'App.xcodeproj', 'project.pbxproj');
  const infoPlistPath = path.join(generatedRoot, 'App', 'Info.plist');
  const buildInfoPath = path.join(appDir, 'www', 'build-info.js');
  const templateDir = path.join(appDir, 'fastlane');
  const schemeDir = path.join(generatedRoot, 'App.xcodeproj', 'xcshareddata', 'xcschemes');
  const schemePath = path.join(schemeDir, `${targetName}.xcscheme`);
  const generatedFastlaneDir = path.join(generatedRoot, 'fastlane');

  const [projectSource, plistSource, buildInfoSource, ...releaseTemplates] = await Promise.all([
    readRequired(projectPath, 'generated Xcode project'),
    readRequired(infoPlistPath, 'generated Info.plist'),
    readRequired(buildInfoPath, 'canonical build-info.js'),
    ...releaseTemplateNames.map((name) => readRequired(path.join(templateDir, name), `tracked release template ${name}`)),
  ]);
  const build = parseBuildInfo(buildInfoSource.toString('utf8'), buildInfoPath);
  const { project, targetId } = configuredProject(projectSource.toString('utf8'), build);
  const plist = configuredInfoPlist(plistSource.toString('utf8'), build);
  const schemeSource = scheme(targetId);

  await fs.mkdir(schemeDir, { recursive: true });
  await fs.mkdir(generatedFastlaneDir, { recursive: true });
  await Promise.all([
    fs.writeFile(projectPath, project),
    fs.writeFile(infoPlistPath, plist),
    fs.writeFile(schemePath, schemeSource),
    ...releaseTemplateNames.map((name, index) => (
      fs.writeFile(path.join(generatedFastlaneDir, name), releaseTemplates[index])
    )),
  ]);
  return { build, projectPath, infoPlistPath, schemePath, generatedFastlaneDir };
}

const invokedScriptPath = process.argv[1]
  ? await fs.realpath(process.argv[1]).catch(() => path.resolve(process.argv[1]))
  : null;
const currentScriptPath = await fs.realpath(scriptPath).catch(() => scriptPath);
if (invokedScriptPath === currentScriptPath) {
  const result = await configureIosProject();
  console.log(
    `Configured Xcode and archive product as ${targetName}; display name remains ${displayName}; build ${result.build}; installed tracked Fastlane templates.`,
  );
}
