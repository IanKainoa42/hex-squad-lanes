import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const projectPath = path.join(appDir, 'ios', 'App', 'App.xcodeproj', 'project.pbxproj');
const infoPlistPath = path.join(appDir, 'ios', 'App', 'App', 'Info.plist');
const fastfilePath = path.join(appDir, 'ios', 'App', 'fastlane', 'Fastfile');
const targetName = 'Hex Squad Tactics';
const priorNames = ['App', 'Hex Squad Lanes'];

if (!fs.existsSync(projectPath)) {
  throw new Error(`Missing generated Xcode project: ${projectPath}`);
}

let project = fs.readFileSync(projectPath, 'utf8');
const nativeTarget = project.match(/([A-F0-9]+) \/\* (?:App|Hex Squad Lanes|Hex Squad Tactics) \*\/ = \{\n\s+isa = PBXNativeTarget;/);
if (!nativeTarget) {
  throw new Error('Could not identify the Capacitor app target; refusing to edit the Xcode project.');
}

const targetId = nativeTarget[1];
for (const priorName of priorNames) {
  project = project.replaceAll(`${targetId} /* ${priorName} */`, `${targetId} /* ${targetName} */`);
  project = project.replaceAll(`Build configuration list for PBXNativeTarget "${priorName}"`, `Build configuration list for PBXNativeTarget "${targetName}"`);
  project = project.replace(`\t\t\tname = ${priorName === 'App' ? priorName : `"${priorName}"`};\n\t\t\tpackageProductDependencies`, `\t\t\tname = "${targetName}";\n\t\t\tpackageProductDependencies`);
  project = project.replace(`\t\t\tproductName = ${priorName === 'App' ? priorName : `"${priorName}"`};\n\t\t\tproductReference`, `\t\t\tproductName = "${targetName}";\n\t\t\tproductReference`);
  project = project.replaceAll(`/* ${priorName}.app */`, `/* ${targetName}.app */`);
  project = project.replace(`path = ${priorName === 'App' ? `${priorName}.app` : `"${priorName}.app"`}; sourceTree = BUILT_PRODUCTS_DIR;`, `path = "${targetName}.app"; sourceTree = BUILT_PRODUCTS_DIR;`);
}

const required = [
  `${targetId} /* ${targetName} */ = {`,
  `name = "${targetName}";`,
  `productName = "${targetName}";`,
  `path = "${targetName}.app";`,
  'PRODUCT_BUNDLE_IDENTIFIER = com.ianrichardson.hexsquadlanes;',
];
for (const value of required) {
  if (!project.includes(value)) {
    throw new Error(`Xcode rename verification failed; missing: ${value}`);
  }
}

fs.writeFileSync(projectPath, project);

let infoPlist = fs.readFileSync(infoPlistPath, 'utf8');
infoPlist = infoPlist.replace(/(<key>CFBundleDisplayName<\/key>\s*<string>)[^<]*(<\/string>)/, '$1Hex Squad$2');
if (!/<key>CFBundleDisplayName<\/key>\s*<string>Hex Squad<\/string>/.test(infoPlist)) {
  throw new Error('Could not preserve CFBundleDisplayName as Hex Squad.');
}
fs.writeFileSync(infoPlistPath, infoPlist);

if (fs.existsSync(fastfilePath)) {
  let fastfile = fs.readFileSync(fastfilePath, 'utf8');
  fastfile = fastfile.replace(/scheme: ENV\["SHIP_SCHEME"\] \|\| "(?:App|Hex Squad Lanes)",/, `scheme: ENV["SHIP_SCHEME"] || "${targetName}",`);
  if (!fastfile.includes(`scheme: ENV["SHIP_SCHEME"] || "${targetName}",`)) {
    throw new Error('Could not update the generated fastlane archive scheme.');
  }
  fs.writeFileSync(fastfilePath, fastfile);
}

console.log(`Configured Xcode and archive product as ${targetName}; display name remains Hex Squad.`);
