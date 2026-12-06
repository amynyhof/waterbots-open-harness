/**
 * ONE COMMAND TO INSTALL A RELEASE AND CHECK ITS FINGERPRINTS (the maintainer's rule of 5 Dec 2026).
 *
 *   node scripts/install-release.mjs core-v0.7.6 phoebe-v0.9.1
 *
 * Each argument is the name of a release folder in the handoff folder, `<package>-v<version>`, holding the
 * package's `.tgz` and the release's own `SHA256SUMS.txt`. The handoff folder is `%USERPROFILE%\GitHub\handoff`;
 * set `WB_HANDOFF` to use another. The maintainer names the release; this script never decides which one.
 *
 * FOR EACH RELEASE IT:
 *   1. checks the file's SHA-256 against the release's own SHA256SUMS.txt, and stops on a mismatch, before it
 *      changes a thing;
 *   2. copies the file into vendor/waterbots/, takes out the package's older file, and writes the new line into
 *      vendor/waterbots/SHA256SUMS.txt;
 *   3. points package.json at the new file;
 * then runs `npm install` once, checks that the lockfile pins every new file by the SHA-512 of its bytes, and
 * writes the new version, the SHA-256 and the SHA-512 into the entry of scripts/check-calvin-package.mjs
 * (and, for Calvin and Violet, the version and release constants in src/lib/calvinProject.ts). It ends by running
 * that check.
 *
 * WHAT IT LEAVES TO YOU: the dated history in the head of check-calvin-package.mjs, any test case the release
 * adds, and the BUILD_LOG line. Nothing is committed and nothing is pushed.
 *
 * Fingerprints are never taken from the folder's own text file by the check: the numbers written into
 * check-calvin-package.mjs are the ones the release published, which this script reads from its SHA256SUMS.txt.
 */

import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const handoff = process.env.WB_HANDOFF ?? join(process.env.USERPROFILE ?? homedir(), 'GitHub', 'handoff');
const VENDOR = 'vendor/waterbots';
const CHECK = 'scripts/check-calvin-package.mjs';
const CONSTANTS = 'src/lib/calvinProject.ts';
const releases = process.argv.slice(2).filter((a) => !a.startsWith('--'));

function stop(message) {
  console.error(`install-release: ${message}`);
  process.exit(1);
}
if (releases.length === 0) stop('name a release folder, for example core-v0.7.6');

/** `core-v0.7.6` → the package, its version and the file's name. */
function parse(name) {
  const match = name.match(/^([a-z]+)-v(\d+\.\d+\.\d+)$/);
  if (!match) stop(`"${name}" is not <package>-v<version>`);
  const [, pkg, version] = match;
  return { name, pkg, version, scoped: `@waterbots/${pkg}`, file: `waterbots-${pkg}-${version}.tgz` };
}

/* 1. Every fingerprint, before anything changes. */
const plans = releases.map((name) => {
  const plan = parse(name);
  const folder = join(handoff, name);
  const source = join(folder, plan.file);
  const sums = join(folder, 'SHA256SUMS.txt');
  if (!existsSync(source)) stop(`${plan.file} is not in the release folder ${name}`);
  if (!existsSync(sums)) stop(`${name} has no SHA256SUMS.txt`);
  const line = readFileSync(sums, 'utf8')
    .split(/\r?\n/)
    .find((l) => l.trim().endsWith(plan.file));
  const published = line?.trim().split(/\s+/)[0]?.toLowerCase();
  if (!published || !/^[0-9a-f]{64}$/.test(published)) stop(`${name}'s SHA256SUMS.txt has no line for ${plan.file}`);
  const bytes = readFileSync(source);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  if (sha256 !== published) stop(`${plan.file} does not match the release's SHA-256 (${name}); nothing was changed`);
  console.log(`  ok    ${plan.file}: SHA-256 matches the release's own line`);
  return { ...plan, source, sha256, integrity: `sha512-${createHash('sha512').update(bytes).digest('base64')}` };
});

/* 2 and 3. The files, the sums, the manifest. */
const pkgJson = JSON.parse(readFileSync('package.json', 'utf8'));
const sumsPath = `${VENDOR}/SHA256SUMS.txt`;
let sums = readFileSync(sumsPath, 'utf8').split(/\r?\n/).filter(Boolean);
for (const plan of plans) {
  for (const old of readdirSync(VENDOR)) {
    if (old.startsWith(`waterbots-${plan.pkg}-`) && old.endsWith('.tgz') && old !== plan.file) rmSync(join(VENDOR, old));
  }
  copyFileSync(plan.source, join(VENDOR, plan.file));
  sums = sums.filter((l) => !l.includes(`waterbots-${plan.pkg}-`));
  sums.push(`${plan.sha256} *${plan.file}`);
  pkgJson.dependencies[plan.scoped] = `file:${VENDOR}/${plan.file}`;
}
sums.sort((a, b) => a.split('*')[1].localeCompare(b.split('*')[1]));
writeFileSync(sumsPath, `${sums.join('\n')}\n`);
writeFileSync('package.json', `${JSON.stringify(pkgJson, null, 2)}\n`);

/* The lockfile and node_modules, by npm itself. */
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const run = spawnSync(npm, ['install', '--no-audit', '--no-fund'], { stdio: 'inherit', shell: process.platform === 'win32' });
if (run.status !== 0) stop('npm install failed; the files are in place but the lockfile may not match');
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
for (const plan of plans) {
  const locked = lock.packages?.[`node_modules/${plan.scoped}`];
  if (locked?.integrity !== plan.integrity || locked?.version !== plan.version) {
    stop(`the lockfile does not pin ${plan.file} by its SHA-512 (${locked?.integrity ?? 'missing'})`);
  }
  console.log(`  ok    ${plan.scoped} ${plan.version}: the lockfile pins it by the file's SHA-512`);
}

/* The entries in the package check, and the two constants. */
let check = readFileSync(CHECK, 'utf8');
for (const plan of plans) {
  const entry = new RegExp(`('${plan.scoped}': \\{\\s*file: ')[^']*(',\\s*version: ')[^']*(',\\s*sha256: ')[^']*(',\\s*integrity: ')[^']*(')`);
  if (!entry.test(check)) stop(`${CHECK} has no entry for ${plan.scoped}`);
  check = check.replace(entry, `$1${VENDOR}/${plan.file}$2${plan.version}$3${plan.sha256}$4${plan.integrity}$5`);
}
writeFileSync(CHECK, check);
let constants = readFileSync(CONSTANTS, 'utf8');
for (const plan of plans) {
  if (plan.pkg !== 'calvin' && plan.pkg !== 'violet') continue;
  const upper = plan.pkg.toUpperCase();
  constants = constants
    .replace(new RegExp(`(${upper}_PACKAGE_VERSION = ')[^']*(')`), `$1${plan.version}$2`)
    .replace(new RegExp(`(${upper}_RELEASE = ')[^']*(')`), `$1${plan.name}$2`);
}
writeFileSync(CONSTANTS, constants);

console.log('\nRunning the package check:\n');
const checked = spawnSync(process.execPath, [CHECK], { stdio: 'inherit' });
console.log(
  '\nLeft to you: the dated history in the head of scripts/check-calvin-package.mjs, any test case the release adds, and the BUILD_LOG line.'
);
process.exit(checked.status ?? 1);
