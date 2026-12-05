/**
 * Confirms one blue button at a time — the maintainer's word of 16 Nov 2026,
 * approved from the queued-round proposal on #175.
 *
 *   node scripts/check-blue.mjs
 *
 * The rule lives in src/lib/blue.ts. This compiles that file as it ships and
 * holds every case to exactly one blue button, in her order — Meet <name>,
 * then Save, then the menu's Sign up, and the form's Send on its own page —
 * then reads the shell, the menu, the rail and the chat to see that each draws
 * what the rule says and nothing draws a blue button of its own.
 */

import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const problems = [];
let checks = 0;
function expect(label, condition, detail) {
  checks += 1;
  if (condition) console.log(`  ok    ${label}`);
  else {
    console.log(`  FAIL  ${label}`);
    problems.push(`${label} — ${detail}`);
  }
}

const out = mkdtempSync(join(tmpdir(), 'wb-blue-'));
const compile = spawnSync(
  process.execPath,
  [join('node_modules', 'typescript', 'bin', 'tsc'), join('src', 'lib', 'blue.ts'), '--outDir', out, '--module', 'commonjs', '--target', 'es2022', '--skipLibCheck'],
  { encoding: 'utf8' }
);
if (compile.status !== 0) {
  console.error(compile.stdout || compile.stderr);
  process.exit(1);
}
writeFileSync(join(out, 'package.json'), '{"type":"commonjs"}');
const require = createRequire(import.meta.url);
/* The file has no import from outside its own folder now, so the compiler puts it at the top of the output folder. */
let found;
try {
  found = require(join(out, 'blue.js'));
} catch {
  found = require(join(out, 'lib', 'blue.js'));
}
const { blueButton, meetShowing } = found;
rmSync(out, { recursive: true, force: true });

console.log('One blue button at a time (16 Nov 2026)\n');

/* Every combination of what could be showing, and which one must win. */
const BUTTONS = ['meet', 'save', 'signup', 'send'];
for (const meet of [false, true]) {
  for (const save of [false, true]) {
    for (const form of [false, true]) {
      const want = form ? 'send' : meet ? 'meet' : save ? 'save' : 'signup';
      const got = blueButton({ meet, save, form });
      const blues = BUTTONS.filter((b) => b === got).length;
      expect(
        `meet ${meet ? 'shown' : 'not shown'}, save ${save ? 'shown' : 'not shown'}${form ? ', on the form' : ''}: exactly one blue, ${want}`,
        blues === 1 && got === want,
        `got ${got}`
      );
    }
  }
}

console.log('\n  Meet <name> counts only under the latest turn');
const meetTurn = { role: 'agent', text: 'Phoebe is next.', evidence: [], abstained: false, buttons: [{ label: 'Meet Phoebe', primary: true, go() {} }, { label: 'Keep chatting', go() {} }] };
const chipTurn = { role: 'agent', text: 'Here is more.', evidence: [], abstained: false, buttons: [{ label: 'Learn more about wells', go() {} }] };
expect('an empty thread shows none', meetShowing([]) === false, 'it did');
expect('a latest turn with Meet shows it', meetShowing([meetTurn]) === true, 'it did not');
expect('once the visitor answers, it is gone', meetShowing([meetTurn, { role: 'user', text: 'ok' }]) === false, 'it stayed');
expect('quiet chips alone are not a blue button', meetShowing([chipTurn]) === false, 'a chip counted');
/* 21 Nov 2026, her word: a Meet button goes quiet once that agent is reached. */
const meetPhoebe = { ...meetTurn, buttons: [{ label: 'Meet Phoebe', primary: true, reaches: 'eligibility', go() {} }] };
expect('a Meet button to a step not yet reached is blue', meetShowing([meetPhoebe], new Set(['desk'])) === true, 'it was not');
expect('a Meet button to a reached step is quiet', meetShowing([meetPhoebe], new Set(['desk', 'eligibility'])) === false, 'it stayed blue');

console.log('\n  Each button draws what the rule says');
const app = readFileSync(join('src', 'App.tsx'), 'utf8');
const menu = readFileSync(join('src', 'components', 'SiteBar.tsx'), 'utf8');
const door = readFileSync(join('src', 'components', 'SaveDoor.tsx'), 'utf8');
const css = readFileSync(join('src', 'styles', 'base.css'), 'utf8');
expect('the shell asks the rule once', (app.match(/blueButton\(/g) ?? []).length === 1, 'blueButton is not called exactly once in App.tsx');
expect(
  'the menu\'s one button is told from it, as Sign up or as Save',
  /buttonBlue=\{blue === 'save' \|\| blue === 'signup'\}/.test(app),
  'App.tsx does not pass the rule to the menu'
);
/* From 3 Dec 2026 the bar is core's TopBar, drawn by src/components/SiteBar.tsx; its right end is Sign in and the one button. */
expect('the bar draws Sign up quiet when told', /buttonBlue \? '' : ' is-quiet'/.test(menu) && /\.wb-bar-end\[data-kind='free'\] \.wb-bar-signup\.is-quiet \{[^}]*background: transparent/.test(css) && /\.wb-bar-end\[data-kind='public'\] \.wb-bar-signup\.is-quiet \{[^}]*background: #fff/.test(css), 'no quiet Sign up');
expect('the save door draws Save quiet when told, in Sign up\'s look', /wb-bar-signup wb-bar-save\$\{blue \? '' : ' is-quiet'\}/.test(door), 'no quiet Save');
expect(
  "Phoebe's and Bridget's screens tell the shell when Meet is under their latest turn",
  ['PhoebeScreen', 'BridgetScreen'].every((f) => /onMeet\?\.\(meet\)/.test(readFileSync(join('src', 'components', `${f}.tsx`), 'utf8'))) &&
    /onMeet=\{onPhoebeMeet\}/.test(app) &&
    /onMeet=\{onBridgetMeet\}/.test(app),
  'a screen with a Meet button does not report it'
);

/* No other blue button anywhere: the only solid blue classes are these three
   and the chat's primary, and the only primary turn button is Meet <name>. */
const { readdirSync } = await import('node:fs');
const files = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.tsx?$/.test(e.name)) files.push(p);
  }
};
walk('src');
const users = files.filter((f) => /btn-primary|wb-save-button|wb-bar-signup|wb-form-send|primary: true/.test(readFileSync(f, 'utf8'))).map((f) => f.replace(/\\/g, '/')).sort();
/* From 29 Nov 2026 (rule 44) src/lib/steps.ts marks the end of a screening's "Save and sign up" primary: it is the latest turn's
   primary button, so meetShowing counts it and the site menu's own button is quiet. Still one blue. */
const allowed = ['src/components/InterestPage.tsx', 'src/components/SaveDoor.tsx', 'src/components/SupportersPage.tsx', 'src/components/SiteBar.tsx', 'src/lib/steps.ts', 'src/lib/visit.ts', 'src/lib/wellington.ts'];
expect(
  'no other file draws a solid blue button',
  users.every((f) => allowed.includes(f)),
  `also in ${users.filter((f) => !allowed.includes(f)).join(', ')}`
);

console.log('\n  The agents lead (21 Nov 2026)');
const journey = readFileSync(join('src', 'components', 'NarrowBar.tsx'), 'utf8');
const transcript = readFileSync(join('node_modules', '@waterbots', 'core', 'dist', 'heroChat', 'Transcript.js'), 'utf8');
expect(
  'there is no journey bar across the top: core\'s phase bar is gone, and the slim bar\'s two buttons are the menu and the agent',
  /* From core 0.7.1 (the new look, 3 Dec 2026, rule 2) the journey shows once, in the left rail, and core's PhaseBar is retired.
     The slim bar under 1280 pixels keeps its menu button and the agent's button beside it (the agent is a slide-over there). */
  !/PhaseBar/.test((journey + app).replace(/\/\*[\s\S]*?\*\//g, '')) &&
    !existsSync(join('src', 'components', 'JourneyBar.tsx')) &&
    (journey.match(/<button/g) ?? []).length === 2 &&
    /className="wb-menu-bar-button"\s+onClick=\{menu\.onOpen\}/.test(journey) &&
    /className="wb-menu-bar-agent"\s+onClick=\{menu\.agent\.onOpen\}/.test(journey) &&
    !/onNavigate/.test(journey) &&
    /\{onConsole && narrow && \(\s*<NarrowBar/.test(app) &&
    !/AFTER_SAVE|GATED_NOTE|JOURNEY\b|Dispatches|DESK_LABEL/.test(journey.replace(/\/\*[\s\S]*?\*\//g, '')),
  'a phase bar is still drawn, or the slim bar is not the slide-overs\' two buttons'
);
expect(
  'the transcript draws a reached Meet button quiet',
  /const blue = button\.primary && !\(button\.reaches && reached\.has\(button\.reaches\)\)/.test(transcript) && /reaches: surface/.test(readFileSync(join('src', 'lib', 'steps.ts'), 'utf8')),
  'a reached Meet button is still drawn blue'
);
expect(
  'Back goes back a step: every move pushes the step, and popstate restores it',
  /pushState\(\{ \.\.\.\(window\.history\.state \?\? \{\}\), wbStep: next \}/.test(app) && /\.wbStep;\s*if \(step\)/.test(app),
  'the step is not in the history'
);

console.log('\n  The top bar: Sign in and one button (21 Nov 2026; core\'s bar from 3 Dec 2026)');
const leftRail = readFileSync(join('src', 'components', 'NavRail.tsx'), 'utf8');
expect(
  'the bar has Sign in and one button: Sign up until something is on the record, then Save, and no other Save anywhere',
  /saving \? \(\s*<MenuSave save=\{save\} blue=\{buttonBlue\} \/>\s*\) : \(\s*<a[\s\S]*?MENU_SIGN_UP\.label/.test(menu) &&
    /save=\{onConsole \? saveDoor : undefined\}/.test(app) &&
    (door.match(/'Save and sign up'/g) ?? []).length === 1 &&
    !/SaveDoor|Save and sign up/.test(leftRail),
  'the bar has two buttons, or a Save is still in a rail'
);
expect(
  'the team box goes with Save, in the small panel under the button, so the bar stays 66 pixels',
  /\{saving && <MenuSaveUnder save=\{save\} \/>\}/.test(menu) && /save\.showPerson && <TeamBox/.test(door) && /\.wb-bar-under \{[^}]*position: absolute/.test(css),
  'the team box is not with Save, or it grows the bar'
);
expect(
  'on a phone, Save is the blue one only while no panel covers the bar',
  /* From family 4 (rule 19) a panel can cover the bar under 1280 pixels too: the journey and the agent are slide-overs there. */
  /const saveInView = onConsole && somethingOnRecord\(visit\) && \(!narrow \|\| drawer === null\);/.test(app),
  'Save counts as in view under an open panel'
);
expect(
  'the console\'s bar is the free screening\'s blue bar and every other page\'s is the white public bar, both core\'s',
  /kind=\{onConsole \? 'free' : 'public'\}/.test(app) && /<TopBar kind="free"/.test(menu) && /<TopBar kind="public"/.test(menu) && /from '@waterbots\/core\/ConsoleFrame'/.test(menu) &&
    !existsSync(join('src', 'components', 'SiteMenu.tsx')),
  'a page has the old menu, or a bar that is not core\'s'
);
expect(
  'every address on the bar goes through core\'s safe-link check',
  /safeHref\(href\) \?\? undefined/.test(readFileSync(join('src', 'lib', 'site.ts'), 'utf8')) && !/href=\{(?!linkTo)[A-Za-z_.]+\.href\}/.test(menu),
  'an address reaches the bar without the check'
);

if (problems.length) {
  console.error(`\nFAILED — ${problems.length} problem${problems.length === 1 ? '' : 's'}:\n`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`\nPASSED — ${checks} checks on one blue button at a time.`);
