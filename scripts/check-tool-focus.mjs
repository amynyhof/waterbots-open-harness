/**
 * THE TOOL FOLLOWS PHOEBE (core 0.8.0, Phoebe 0.10.1; 6 Dec 2026, item F1.2).
 *
 * When Phoebe's question is about one row of the eligibility check, she names the row's key; the relay keeps the key only when it is
 * one her worksheet really has (core's `readFocus`, on her package's own `worksheetToolKeys`), and the screen scrolls to the row and
 * marks it (`ToolFocusFrame`). A made-up name moves nothing. This site holds no list of rows of its own.
 *
 * It runs the real code: the relay's answer shape and instructions, and the screen's and the client's wiring, read as they deploy.
 *
 *   node scripts/check-tool-focus.mjs
 */

import { buildSync } from 'esbuild';
import { readFileSync, mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const problems = [];
let checks = 0;
function expect(label, condition, detail = '') {
  checks += 1;
  if (condition) console.log(`  ok    ${label}`);
  else {
    console.log(`  FAIL  ${label}`);
    problems.push(`${label} — ${detail}`);
  }
}

const { FOCUS_FIELD, readFocus } = await import('@waterbots/core/toolFocus');
const { worksheetToolKeys, rowToolKey } = await import('@waterbots/phoebe');
const screenKeys = await import('@waterbots/phoebe/screen');

console.log('\n  The names she may use are her package’s, and core holds her to them');
const keys = worksheetToolKeys();
expect('her package lists the rows she may name, from her own tool file', keys.length > 0 && keys.every((k) => typeof k === 'string' && k.length > 0), String(keys.length));
expect('the same function is on her screen entry, which the client reads', screenKeys.worksheetToolKeys().join() === keys.join() && screenKeys.rowToolKey === rowToolKey, 'the two entries differ');
expect('a row she has is kept as she named it', readFocus(keys[0], 'eligibility', keys)?.key === keys[0] && readFocus(keys[0], 'eligibility', keys)?.tool === 'eligibility', JSON.stringify(readFocus(keys[0], 'eligibility', keys)));
expect('a made-up name moves nothing', readFocus('wb-row-made-up', 'eligibility', keys) === null && readFocus(42, 'eligibility', keys) === null && readFocus('', 'eligibility', keys) === null, 'a name that is not a row was kept');

console.log('\n  The relay');
const dir = mkdtempSync(join(tmpdir(), 'tool-focus-'));
let relay;
try {
  buildSync({ entryPoints: [join('api', 'phoebe.ts')], outfile: join(dir, 'phoebe.cjs'), bundle: true, packages: 'external', format: 'cjs', platform: 'node', target: 'es2022', logLevel: 'error' });
  symlinkSync(join(process.cwd(), 'node_modules'), join(dir, 'node_modules'), 'junction');
  writeFileSync(join(dir, 'package.json'), '{"type":"commonjs"}');
  relay = createRequire(import.meta.url)(join(dir, 'phoebe.cjs'));
} finally {
  /* read below, removed at the end */
}
const schema = relay.RESPONSE_SCHEMA;
expect('her answer shape carries core’s focus field, as core words it', JSON.stringify(schema.properties.focus) === JSON.stringify(FOCUS_FIELD.focus), JSON.stringify(schema.properties.focus));
expect('the field is not required: a question about no row leaves it empty', !schema.required.includes('focus') && schema.additionalProperties === false, JSON.stringify(schema.required));
expect('she is told the keys she may use, from the same list', keys.every((k) => relay.SYSTEM_PROMPT.includes(k)), 'a key is missing from her instructions');
expect('her tool is named "eligibility" in the relay and the client alike', relay.WORKSHEET_TOOL === 'eligibility' && /WORKSHEET_TOOL = 'eligibility'/.test(readFileSync(join('src', 'lib', 'phoebeClient.ts'), 'utf8')), String(relay.WORKSHEET_TOOL));
const relaySource = readFileSync(join('api', 'phoebe.ts'), 'utf8');
expect('the relay keeps what she named only through core’s readFocus and her own list of keys', /readFocus\(named, WORKSHEET_TOOL, worksheetToolKeys\(\)\)/.test(relaySource), 'the relay does not call readFocus on her package’s keys');
expect('her first hello moves nothing: the relay drops the focus on the opened turn', /if \(opened\) \{\s*answer = openedAnswer\(answer\);\s*focus = null;/.test(relaySource), 'the opened turn keeps a focus');

console.log('\n  The screen');
const client = readFileSync(join('src', 'lib', 'phoebeClient.ts'), 'utf8');
const screen = readFileSync(join('src', 'components', 'PhoebeScreen.tsx'), 'utf8');
expect('the client checks the key again, against her list, before the screen sees it', /readFocus\(data\.focus, WORKSHEET_TOOL, worksheetToolKeys\(\)\)/.test(client), 'the client takes the key as it came');
expect('the eligibility check sits in core’s frame, which scrolls to the row and marks it', /<ToolFocusFrame focus=\{focus\}>\s*<EligibilityWorksheet/.test(screen), 'the worksheet is not in ToolFocusFrame');
expect('her folded rows open for her key: the worksheet gets the same key as `focusKey` (phoebe 0.10.2)', /<EligibilityWorksheet[\s\S]*?focusKey=\{focus\?\.key \?\? null\}/.test(screen), 'the worksheet is not given focusKey');
expect('the screen sets the focus from every answer but her first hello', /meta\?\.opened !== true\) setFocus\(answer\.focus\)/.test(screen), 'setFocus is not tied to her answers');
expect('this site holds no list of rows or keys of its own for it', !/wb-row-(vwba|gs|carbon)/.test(screen + client + relaySource), 'a row key is written out in this site’s code');

try { unlinkSync(join(dir, 'node_modules')); } catch {}
rmSync(dir, { recursive: true, force: true });

console.log('');
if (problems.length) {
  console.log(`FAILED — ${problems.length} of ${checks} checks did not hold.\n`);
  for (const p of problems) console.log(`  · ${p}`);
  process.exit(1);
}
console.log(`PASSED — ${checks} checks: the tool follows Phoebe, on her own keys and core's check.\n`);
