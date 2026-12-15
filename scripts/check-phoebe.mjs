/**
 * Phoebe — her machinery, without a model call.
 *
 * HER OWN GATE FROM 25 SEP 2026. Her assertions lived in
 * scripts/check-wellington.mjs, which had grown to hold both agents; his stayed
 * there and hers are here. Build-order step 3, pull request A.
 *
 * What it holds:
 *
 *   the tool files reach the runtime — the generated model and her prompt's
 *     tool section are current, and the rows, states and seats in them are the
 *     files' own;
 *   the five row states, and what the relay refuses — a Blocked verdict on a
 *     row whose card says a miss can be fixed, a Fixable row with no route from
 *     its own list, a state that carries a sentence and has none;
 *   the readiness read, computed from the rows by one function that the relay,
 *     the console and the desk row all call;
 *   staged loading — which card sets a turn is given at each stage, that a pack
 *     whose pathway does not apply is never loaded, and that a set already used
 *     stays loaded;
 *   her prompt's rules: guide not gate, ask the Eligibility rows only, show the
 *     rest once, the tools line, cite by token;
 *   her prompt's size, against a ceiling measured on the largest case;
 *   the hand-back, her cap, and the record and worksheet blocks she reads.
 *
 * NO MODEL CALL, NO MONEY. What only real calls can say — whether she keeps to
 * the rules — is measured by hand with scripts/measure-phoebe.mjs and
 * scripts/measure-phoebe-walk.mjs, and reported.
 *
 *   node scripts/check-phoebe.mjs
 */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/* RETIRED CHECKS, the maintainer's ruling of 22 Nov 2026: the checks that matched exact sentences in an
   agent's instructions are switched off, each commented out where it stood, so they no longer run and
   cannot fail the build. Nothing is deleted; the list is BUILD_PLAN.md item C3, for the engineer. The
   structure checks stay: the whole agent rules page in each agent, no older rule left, the status sheet
   present, the gate held, and the machinery that does not depend on wording. */
const problems = [];
let checks = 0;

function expect(label, condition, detail) {
  checks += 1;
  if (condition) {
    console.log(`  ok    ${label}`);
  } else {
    console.log(`  FAIL  ${label}`);
    problems.push(`${label} — ${detail}`);
  }
}

console.log('\nPhoebe — her machinery, without a model call\n');

/* ---------------------------------------------------------------------------
   The generated modules are current. A stale one would mean the relay and the
   console holding rows the maintainer never approved.
--------------------------------------------------------------------------- */

console.log('  The tool files reach the runtime\n');

/* From 26 Nov 2026 her worksheet module is her package's (@waterbots/phoebe 0.1.0); build-worksheet-module.mjs is gone. */
for (const script of ['build-prompt-modules.mjs']) {
  const run = spawnSync(process.execPath, [join('scripts', script), '--check'], { encoding: 'utf8' });
  expect(
    `${script} reports every generated module current`,
    run.status === 0,
    (run.stdout || '') + (run.stderr || '')
  );
}

/* ---------------------------------------------------------------------------
   Compile api/ as the platform sees it, and the browser lib beside it.
--------------------------------------------------------------------------- */

const apiOut = mkdtempSync(join(tmpdir(), 'wb-phoebe-api-'));
const compileApi = spawnSync(
  process.execPath,
  [
    join('node_modules', 'typescript', 'bin', 'tsc'),
    '-p', 'tsconfig.api.json',
    '--noEmit', 'false',
    '--outDir', apiOut,
    '--composite', 'false',
    '--declaration', 'false',
  ],
  { encoding: 'utf8' }
);
if (compileApi.status !== 0) {
  console.error('\n  FAILED — api/ did not compile.\n');
  console.error(compileApi.stdout || compileApi.stderr);
  rmSync(apiOut, { recursive: true, force: true });
  process.exit(1);
}
writeFileSync(join(apiOut, 'package.json'), '{"type":"module"}');
const loadApi = (name) => import(pathToFileURL(join(apiOut, name)).href);

/* SWITCHED OFF, 26 NOV 2026, the maintainer's paste of that day (family 1, J5): Phoebe comes from her package
   (@waterbots/phoebe 0.1.0) — her instructions, her card sets and how a turn is staged, her answer's shape and its checks,
   her worksheet and its reads, her Tool tab and her card reader. The checks here on this site's own copies are commented out
   where they stood, so they no longer run; nothing is deleted. Her package carries its own tests. What stays on is the
   relay itself, end to end against a stand-in for the model service, below. */
// const { SYSTEM_PROMPT, RESPONSE_SCHEMA, cardsBlock, setsFor, CARD_SETS, ON_REQUEST } = await loadApi('_systemPrompt.js');
// const { PHOEBE_TOOL_MD } = await loadApi('_tool.generated.js');
// /* The 21 agent rules (AGENT_RULES.md, in force 22 Nov 2026; 20 and 21 added the same day) sit whole in her prompt. A rule they
//    carry is checked in them; a check on her own wording reads her prompt without them. */
// const { AGENT_RULES_MD } = await loadApi('_agentRules.generated.js');
// const own = (prompt) => prompt.replace(AGENT_RULES_MD, '');
// const {
//   TOOL_SECTIONS,
//   ROW_STATES,
//   PATHWAY_STATES,
//   READINESS_READS,
//   PHASE_SEATS,
//   HER_PACKS,
//   askedRows,
//   canBlock,
//   pathwayStateOf,
//   readinessOf,
//   rowsFor,
//   section,
//   shownGroups,
//   verdictRows,
// } = await loadApi('_worksheet.generated.js');
// const { readSheet, worksheetBlock, readRecord, recordBlock, phoebeNotesBlock, RECORD_HEADING, WORKSHEET_HEADING } =
//   await loadApi('_record.js');
// const { readHandBack, HAND_BACKS } = await loadApi('_handBack.js');
// const { PHOEBE } = await loadApi('_cap.js');
//
// const relaySource = readFileSync(join('api', 'phoebe.ts'), 'utf8');
// const clientSource = readFileSync(join('src', 'lib', 'phoebeClient.ts'), 'utf8');
// const worksheetSource = readFileSync(join('src', 'components', 'EligibilityWorksheet.tsx'), 'utf8');
//
// /* ---------------------------------------------------------------------------
//    The model is the tool files', not the code's.
// --------------------------------------------------------------------------- */
//
// const water = section('vwba-2.0');
// const carbon = section('gs-paa-v2.0');
// const pathwayRowsOf = (pack) =>
//   section(pack)
//     .rows.filter((row) => row.takes.of === 'pathway-state')
//     .map((row) => row.id);
//
// expect(
//   'both packs are in the model, each with its own section and version',
//   water?.sectionId === 'water' && carbon?.sectionId === 'carbon' && /\d+\.\d+\.\d+/.test(water.version),
//   JSON.stringify(TOOL_SECTIONS.map((s) => [s.pack, s.version]))
// );
// expect(
//   'the water rows are the tool file’s, in the file’s own order',
//   JSON.stringify(water.rows.map((r) => r.id)) === JSON.stringify(['W1', 'W2', '1', '2', '3', '4', '5', '6']),
//   JSON.stringify(water.rows.map((r) => r.id))
// );
// expect(
//   'the rows asked on this site are the Eligibility-phase rows and no others',
//   JSON.stringify(askedRows('vwba-2.0').map((r) => r.id)) === JSON.stringify(['W1', 'W2', '1', '2', '4']) &&
//     JSON.stringify(verdictRows('vwba-2.0').map((r) => r.id)) === JSON.stringify(['1', '2', '4']),
//   JSON.stringify(askedRows('vwba-2.0').map((r) => r.id))
// );
// expect(
//   'the eight carbon rows asked are the tool file’s Eligibility rows, P2 among them',
//   JSON.stringify(verdictRows('gs-paa-v2.0').map((r) => r.id)) ===
//     JSON.stringify(['M1', 'M2', 'M5', 'M6', 'M9', 'M13', 'P1', 'P2', 'G12']),
//   JSON.stringify(verdictRows('gs-paa-v2.0').map((r) => r.id))
// );
// expect(
//   'the five row states and their colours come from the tool file',
//   JSON.stringify(ROW_STATES.map((s) => s.id)) === JSON.stringify(['unchecked', 'met', 'fixable', 'unknown', 'blocked']) &&
//     ROW_STATES.find((s) => s.id === 'unchecked').colour === '--state-locked' &&
//     ROW_STATES.find((s) => s.id === 'met').colour === '--state-approved',
//   JSON.stringify(ROW_STATES.map((s) => [s.id, s.colour]))
// );
// expect(
//   'the three pathway states and the three reads are the tool file’s words',
//   JSON.stringify(PATHWAY_STATES.map((s) => s.id)) === JSON.stringify(['unchecked', 'applies', 'does-not-apply']) &&
//     JSON.stringify(READINESS_READS.map((r) => r.id)) ===
//       JSON.stringify(['likely-eligible', 'likely-not', 'not-enough-known']),
//   JSON.stringify(READINESS_READS.map((r) => r.id))
// );
// expect(
//   'every phase on the navigation has a seat, read from the roster',
//   PHASE_SEATS.length === 6 && PHASE_SEATS.every((g) => g.seats.length > 0) &&
//     PHASE_SEATS.find((g) => g.phase === 'partners').seats[0].names.join(' and ') === 'Bridget and Ally',
//   JSON.stringify(PHASE_SEATS.map((g) => [g.phase, g.seats.map((s) => s.names).flat()]))
// );
// expect(
//   'the shown groups run in the navigation’s order and Communicate is honestly empty',
//   JSON.stringify(shownGroups('vwba-2.0').map((g) => g.phase)) ===
//     JSON.stringify(['partners', 'quantify', 'plan', 'monitor', 'communicate']) &&
//     shownGroups('vwba-2.0').find((g) => g.phase === 'communicate').rows.length === 0 &&
//     shownGroups('vwba-2.0').find((g) => g.phase === 'partners').rows.map((r) => r.id).join(',') === '3,6',
//   JSON.stringify(shownGroups('vwba-2.0').map((g) => [g.phase, g.rows.map((r) => r.id)]))
// );
// expect(
//   'a class sorts the carbon rows, and no class hides none of them',
//   rowsFor('gs-paa-v2.0', { gsClass: 'hwt' }).every((r) => !r.applies || r.applies.includes('hwt')) &&
//     rowsFor('gs-paa-v2.0', { gsClass: 'hwt' }).length < rowsFor('gs-paa-v2.0').length &&
//     rowsFor('gs-paa-v2.0').length === carbon.rows.length,
//   `${rowsFor('gs-paa-v2.0', { gsClass: 'hwt' }).length} of ${carbon.rows.length}`
// );
// expect(
//   'the carbon rows sorted by class are the tool file’s, and a class it does not name is not hidden',
//   rowsFor('gs-paa-v2.0', { gsClass: 'hwt' }).some((r) => r.id === 'M3') &&
//     !rowsFor('gs-paa-v2.0', { gsClass: 'hwt' }).some((r) => r.id === 'M2') &&
//     rowsFor('gs-paa-v2.0', { gsClass: 'cws' }).some((r) => r.id === 'M2'),
//   JSON.stringify(rowsFor('gs-paa-v2.0', { gsClass: 'hwt' }).map((r) => r.id))
// );
// expect(
//   'the carbon pathway’s four tests are its own, and one of them is the version',
//   JSON.stringify(pathwayRowsOf('gs-paa-v2.0')) === JSON.stringify(['T1', 'T2', 'T3']) &&
//     carbon.rows.find((r) => r.id === 'T4')?.takes.of === 'version-flag',
//   JSON.stringify(pathwayRowsOf('gs-paa-v2.0'))
// );
// expect(
//   'only a row whose card allows it can ever be Blocked',
//   canBlock('vwba-2.0', '4') === true && canBlock('vwba-2.0', '1') === false && canBlock('vwba-2.0', '2') === false,
//   'the fixability line is not being read'
// );
//
// /* ---------------------------------------------------------------------------
//    The reads, from the rows and from nothing else.
// --------------------------------------------------------------------------- */
//
// console.log('\n  The readiness read\n');
//
// const met = { 1: 'met', 2: 'met', 4: 'met' };
// expect(
//   'every row met reads likely eligible',
//   readinessOf('vwba-2.0', met) === 'likely-eligible',
//   readinessOf('vwba-2.0', met)
// );
// expect(
//   'one blocked row reads likely not, whatever else is met',
//   readinessOf('vwba-2.0', { ...met, 4: 'blocked' }) === 'likely-not',
//   readinessOf('vwba-2.0', { ...met, 4: 'blocked' })
// );
// expect(
//   'a fixable or unknown row reads not enough known yet, and so does an untouched sheet',
//   readinessOf('vwba-2.0', { ...met, 2: 'fixable' }) === 'not-enough-known' &&
//     readinessOf('vwba-2.0', { ...met, 2: 'unknown' }) === 'not-enough-known' &&
//     readinessOf('vwba-2.0', {}) === 'not-enough-known',
//   'a read came back wrong'
// );
// expect(
//   'the pathway applies only when every test says so, and one no settles it',
//   pathwayStateOf('vwba-2.0', { W1: 'applies', W2: 'applies' }) === 'applies' &&
//     pathwayStateOf('vwba-2.0', { W1: 'applies' }) === 'unchecked' &&
//     pathwayStateOf('vwba-2.0', { W1: 'does-not-apply', W2: 'applies' }) === 'does-not-apply' &&
//     pathwayStateOf('vwba-2.0', {}) === 'unchecked',
//   'a pathway state came back wrong'
// );
//
// /* ---------------------------------------------------------------------------
//    Staged loading — the maintainer's ruling R6, 25 Sep 2026.
// --------------------------------------------------------------------------- */
//
// console.log('\n  Staged loading\n');
//
// const both = (state) => [
//   { pack: 'vwba-2.0', state },
//   { pack: 'gs-paa-v2.0', state },
// ];
// const stage1 = setsFor({ pathways: both('unchecked') });
// const stage2 = setsFor({
//   pathways: [
//     { pack: 'vwba-2.0', state: 'applies' },
//     { pack: 'gs-paa-v2.0', state: 'unchecked' },
//   ],
// });
// const bothApply = setsFor({ pathways: both('applies') });
// const dropped = setsFor({
//   pathways: [
//     { pack: 'vwba-2.0', state: 'applies' },
//     { pack: 'gs-paa-v2.0', state: 'does-not-apply' },
//   ],
// });
//
// expect(
//   'stage 1 is both packs’ applies cards and nothing else',
//   JSON.stringify(stage1) === JSON.stringify(['water:applies', 'carbon:applies']),
//   JSON.stringify(stage1)
// );
// expect(
//   'a pathway that applies opens its own pack in full, and only its own',
//   JSON.stringify(stage2) === JSON.stringify(['water:applies', 'water:eligibility', 'water:routes', 'carbon:applies']),
//   JSON.stringify(stage2)
// );
// expect(
//   'both pathways applying opens both packs, without the considerations',
//   JSON.stringify(bothApply) ===
//     JSON.stringify([
//       'water:applies',
//       'water:eligibility',
//       'water:routes',
//       'carbon:applies',
//       'carbon:eligibility',
//       'carbon:routes',
//     ]),
//   JSON.stringify(bothApply)
// );
// expect(
//   'a pathway that does not apply is never loaded again, while the other one is',
//   !dropped.some((set) => set.startsWith('carbon:')) && dropped.includes('water:eligibility'),
//   JSON.stringify(dropped)
// );
// expect(
//   'any set this turn does not carry can be asked for, not the considerations alone',
//   JSON.stringify([...ON_REQUEST]) === JSON.stringify([...CARD_SETS]) &&
//     JSON.stringify(RESPONSE_SCHEMA.properties.needCards.enum) === JSON.stringify(['none', ...CARD_SETS]),
//   JSON.stringify(RESPONSE_SCHEMA.properties.needCards.enum)
// );
// expect(
//   'the considerations arrive when every row is met, or when she has asked for them',
//   setsFor({ pathways: [{ pack: 'vwba-2.0', state: 'applies' }], allMet: true }).includes('water:feasibility') &&
//     setsFor({ pathways: [{ pack: 'vwba-2.0', state: 'unchecked' }], loaded: ['water:feasibility'] }).includes(
//       'water:feasibility'
//     ),
//   'the feasibility door is shut'
// );
// expect(
//   'a set already used stays loaded, so she cannot lose a card mid-conversation',
//   setsFor({ pathways: [{ pack: 'vwba-2.0', state: 'unchecked' }], loaded: ['water:eligibility'] }).includes(
//     'water:eligibility'
//   ),
//   'a loaded set was dropped'
// );
// // expect(
//   // 'the block says which sets are here and which are not, and never pretends a set is missing knowledge',
//   // cardsBlock(stage1).includes('Not on this turn') &&
//     // /never tell the visitor you have no card for it/.test(cardsBlock(stage1)) &&
//     // cardsBlock(CARD_SETS).includes('You have:') &&
//     // !cardsBlock(CARD_SETS).includes('Not on this turn'),
//   // 'the staged block does not say what it holds'
// // );
// expect(
//   'stage 1 is far smaller than the whole of her cards',
//   cardsBlock(stage1).length * 3 < cardsBlock(CARD_SETS).length,
//   `${cardsBlock(stage1).length} against ${cardsBlock(CARD_SETS).length}`
// );
// expect(
//   'the relay puts both cache breakpoints above the visitor’s own blocks',
//   /text: SYSTEM_PROMPT, cache_control/.test(relaySource) &&
//     /text: cardsBlock\(withSets\), cache_control/.test(relaySource) &&
//     relaySource.indexOf('text: sheetText') > relaySource.lastIndexOf("cache_control: { type: 'ephemeral' }"),
//   'a block is above a breakpoint, or a breakpoint is missing'
// );
// /* P13, the maintainer's word of 13 Nov 2026: the carbon pack's requirements
//    and routes load only when the next question is on them. */
// const waterOpen = setsFor({
//   pathways: [
//     { pack: 'vwba-2.0', state: 'applies', open: 2 },
//     { pack: 'gs-paa-v2.0', state: 'applies', open: 9 },
//   ],
// });
// const waterDone = setsFor({
//   pathways: [
//     { pack: 'vwba-2.0', state: 'applies', open: 0 },
//     { pack: 'gs-paa-v2.0', state: 'applies', open: 9 },
//   ],
// });
// const waterStillTesting = setsFor({
//   pathways: [
//     { pack: 'vwba-2.0', state: 'unchecked' },
//     { pack: 'gs-paa-v2.0', state: 'applies', open: 9 },
//   ],
// });
// const waterOut = setsFor({
//   pathways: [
//     { pack: 'vwba-2.0', state: 'does-not-apply' },
//     { pack: 'gs-paa-v2.0', state: 'applies', open: 9 },
//   ],
// });
// expect(
//   'P13: while water rows are still to ask, or its tests are, the carbon pack stays at its applies cards',
//   JSON.stringify(waterOpen) === JSON.stringify(['water:applies', 'water:eligibility', 'water:routes', 'carbon:applies']) &&
//     JSON.stringify(waterStillTesting) === JSON.stringify(['water:applies', 'carbon:applies']),
//   `${JSON.stringify(waterOpen)} / ${JSON.stringify(waterStillTesting)}`
// );
// expect(
//   'P29: a running project opens a pack that applies in full at once, because its start date is asked first',
//   JSON.stringify(setsFor({ pathways: [{ pack: 'vwba-2.0', state: 'applies', open: 2 }, { pack: 'gs-paa-v2.0', state: 'applies', open: 9 }], running: true })) ===
//     JSON.stringify(['water:applies', 'water:eligibility', 'water:routes', 'carbon:applies', 'carbon:eligibility', 'carbon:routes']) &&
//     /running: record\?\.stage === 'running'/.test(relaySource),
//   'a running project still waits for the water rows'
// );
// expect(
//   'P13: once the water rows are done, or water does not apply, the carbon pack opens in full',
//   waterDone.includes('carbon:eligibility') && waterDone.includes('carbon:routes') &&
//     waterOut.includes('carbon:eligibility') && waterOut.includes('carbon:routes'),
//   `${JSON.stringify(waterDone)} / ${JSON.stringify(waterOut)}`
// );
// expect(
//   'P13: a carbon set she asked for still stays loaded, and the relay counts the open rows it stages by',
//   setsFor({
//     pathways: [
//       { pack: 'vwba-2.0', state: 'applies', open: 2 },
//       { pack: 'gs-paa-v2.0', state: 'applies', open: 9 },
//     ],
//     loaded: ['carbon:eligibility'],
//   }).includes('carbon:eligibility') &&
//     /verdictRows\(pack, context\)\.filter\(\(row\) => \(states\[row\.id\] \?\? 'unchecked'\) === 'unchecked'\)\.length/.test(relaySource),
//   'a loaded set was dropped, or the relay does not count open rows'
// );
// expect(
//   'P13: the reply streams — needCards is first and required, the relay streams every call and the console asks for it',
//   Object.keys(RESPONSE_SCHEMA.properties)[0] === 'needCards' &&
//     RESPONSE_SCHEMA.required[0] === 'needCards' &&
//     /client\.messages\.stream\(/.test(relaySource) &&
//     !/client\.messages\.create\(/.test(relaySource) &&
//     /body\.stream === true/.test(relaySource) &&
//     /'application\/x-ndjson; charset=utf-8'/.test(relaySource) &&
//     /if \(opts\?\.onLive\) body\.stream = true/.test(clientSource) &&
//     /onLive,/.test(readFileSync(join('src', 'components', 'PhoebeScreen.tsx'), 'utf8')),
//   'a part of the stream is missing'
// );
// expect(
//   'P13: a pass that will be asked again is never shown, and what was shown is reset before the second speaks',
//   /* 24 Nov 2026: a pass that asks for any set is held, whether or not she had it, except on the last call. The old
//      reading of this line was /!pass\.includes\(asked as CardSet\)/. */
//   /!last && asked && asked !== 'none' &&/.test(relaySource) && /onReset\?\.\(\);\s*firstWordAt = null;/.test(relaySource),
//   'a first pass could reach the visitor'
// );
// /* SWITCHED OFF, 24 Nov 2026, the maintainer's ruling: an answer comes in the same turn (api/_lookUp.ts). One extra call
//    and no more was the fault, because where it did not end in an answer her holding sentence was delivered as one.
// expect(
//   'the one extra call happens only for a set she has not been given, and only once',
//   /answer\.needCards !== 'none' && !usedSets\.includes\(answer\.needCards\)/.test(relaySource) &&
//     /calls = 2/.test(relaySource),
//   'the second pass is missing or unguarded'
// ); */
// {
//   const { nextSets } = await loadApi('_systemPrompt.js');
//   const { leavesWaiting, showable, FINISH_RULE } = await loadApi('_lookUp.js');
//   const { WELLINGTON_SYSTEM_PROMPT } = await loadApi('_wellingtonPrompt.js');
//   const { BRIDGET_SYSTEM_PROMPT } = await loadApi('_bridgetPrompt.js');
//   const open = [{ pack: 'vwba-2.0', state: 'applies' }, { pack: 'gs-paa-v2.0', state: 'applies' }];
//   const shut = [{ pack: 'vwba-2.0', state: 'applies' }, { pack: 'gs-paa-v2.0', state: 'does-not-apply' }];
//   expect(
//     'the question goes again until it is answered: the set she asks for and its pair, then every set still in play, three calls at most',
//     JSON.stringify(nextSets({ used: stage2, asked: 'carbon:eligibility', pathways: open, last: false })) ===
//       JSON.stringify(['water:applies', 'water:eligibility', 'water:routes', 'carbon:applies', 'carbon:eligibility', 'carbon:routes']) &&
//       JSON.stringify(nextSets({ used: stage2, asked: 'water:routes', pathways: open, last: false })) === JSON.stringify([...CARD_SETS]) &&
//       JSON.stringify(nextSets({ used: stage2, asked: 'none', pathways: open, last: true })) === JSON.stringify([...CARD_SETS]) &&
//       !nextSets({ used: ['water:applies'], asked: 'none', pathways: shut, last: true }).some((s) => s.startsWith('carbon:')) &&
//       nextSets({ used: ['water:applies'], asked: 'carbon:routes', pathways: shut, last: true }).includes('carbon:routes') &&
//       /const MAX_PASSES = 3;/.test(relaySource) && /const last = calls === MAX_PASSES;/.test(relaySource),
//     'a call could be given the wrong cards, or the calls are not bounded'
//   );
//   const waits = [
//     'Let me pull up the detail on how funding affects the carbon side before I answer that properly.',
//     'Good question. I’ll check the cards on that.',
//     "I'm fetching the carbon rules now.",
//     'Let me look into that for you. One moment.',
//     'I will get back to you on that.',
//   ];
//   const answers = [
//     'Having the money in hand does not by itself close the carbon side. Could the borehole go ahead without it?',
//     'Let me check one thing: is the borehole new?',
//     'Let me look at that with you. Having the money in hand does not by itself close carbon credits, because the rule asks more.',
//     'Wellington will join you here with the next step.',
//     "I'll introduce you to Phoebe, who can check which funding might suit your project.",
//     "I'll get you to Bridget next, and she will find your river basin on the map.",
//     'I will ask about one thing at a time. When did it start running?',
//   ];
//   expect(
//     'a reply that ends by promising a look-up is not an answer, a real answer is one, and every live agent is told and checked',
//     waits.every(leavesWaiting) && !answers.some(leavesWaiting) &&
//       [SYSTEM_PROMPT, WELLINGTON_SYSTEM_PROMPT, BRIDGET_SYSTEM_PROMPT].every((p) => p.includes(FINISH_RULE)) &&
//       ['phoebe', 'wellington', 'bridget'].every((a) => /leavesWaiting\(answer\.reply\)/.test(readFileSync(join('api', `${a}.ts`), 'utf8'))) &&
//       !/saying you are fetching it/.test(cardsBlock(stage1)),
//     JSON.stringify({ missed: waits.filter((w) => !leavesWaiting(w)), wrong: answers.filter(leavesWaiting) })
//   );
//   expect(
//     'while she writes, a promise of a look-up is held back until an answer follows it',
//     waits.every((w) => Array.from({ length: w.length }, (_, i) => showable(w.slice(0, i + 1))).every((s) => !leavesWaiting(s) && !/pull|check|fetch|look|get back/i.test(s))) &&
//       answers.every((a) => showable(a) === a) && showable('Good question. Let me') === 'Good question.',
//     'a promise could be shown'
//   );
//   const { readChips } = await loadApi('_chips.js');
//   expect(
//     'chips answer the question just asked: none where nothing was asked, no number the reply did not say, no question, three at most',
//     JSON.stringify(readChips(['Yes.', 'Not yet', 'yes', 'I’m not sure', 'Maybe'], 'Is it built?')) === JSON.stringify(['Yes', 'Not yet', 'I’m not sure']) &&
//       readChips(['Yes'], 'Thank you for that.').length === 0 &&
//       JSON.stringify(readChips(['1,600 people', '2,000 people', 'Why?'], 'Is it 1,600 people or households?')) === JSON.stringify(['1,600 people']) &&
//       readChips(['A chip that is far too long to be a few words on one line'], 'Is it built?').length === 0 &&
//       readChips('Yes', 'Is it built?').length === 0 &&
//       RESPONSE_SCHEMA.required.includes('answers'),
//     'a chip was kept that should not be, or dropped that should stay'
//   );
// }
//
// /* ---------------------------------------------------------------------------
//    Her prompt's size.
//
//    THE CEILING IS MEASURED ON THE LARGEST CASE — both pathways in full, with the
//    considerations — plus 500, the maintainer's ruling R6 of 25 Sep 2026, on the
//    pattern of Wellington's gate. It moves on her word and on a measurement,
//    never to make a build pass: the rule is report the trip, propose the number.
//
//    203,787 FROM 25 SEP 2026, measured once the step was finished. With both
//    packs switched on: the static half 43,854 characters, every card set
//    159,433, so 203,287 in all, plus 500 of room. A visitor is almost never read that much — stage 1 is about 65,000
//    and one pathway in full about 98,000 — but the ceiling guards the case that
//    can actually happen, which is a project on both pathways that asks about the
//    considerations too.
//
//    IT WAS WRITTEN TWICE BEFORE THIS, EARLIER THE SAME DAY — 202,390, then
//    203,174 — and neither was a bar moved to make a build pass. The number never
//    left this pull request: it was first written when the carbon rules went in,
//    and twice after that the measured runs found a real gap that a sentence in
//    the prompt closed. She named the technology class in her reply without
//    recording it, so she is now told to record it; then the words to record were
//    not in front of her, so her tool text now lists them. The ceiling is defined
//    as the largest case plus 500, so a prompt that legitimately grew has a
//    legitimately larger ceiling, and every number it has held is written here.
//    The maintainer owns the one that stands: if she would rather the prompt came
//    back under an earlier number, the sentences come out.
//
//    205,313 FROM 22 NOV 2026, the maintainer's ruling. The 19 agent rules
//    (AGENT_RULES.md) went into every prompt; once only the lines that repeat them
//    were cut, the largest case measured 204,813, plus 500. Nothing was cut from
//    her own rules to fit.
//
//    208,338 FROM 22 NOV 2026, the same method applied again: rules 1 to 21 with
//    their repeats cut, and the build status sheet (rule 16) read whole by every
//    agent. The largest case measured 207,838, plus 500.
//
//    208,957 FROM 22 NOV 2026 (family 1): rule 21's lobby-chat line, and her
//    message 1 and level lines for rules 6 and 17. The largest case measured
//    208,457, plus 500. From the maintainer's ruling of that day a session raises
//    the ceiling itself by this method, and states the old and new size in its
//    pull request.
//
//    209,982 FROM 23 NOV 2026 (family 1, second pull request): Violet's post in
//    the roster every agent reads. The largest case measured 209,482, plus 500.
// --------------------------------------------------------------------------- */
//
// console.log('\n  Her prompt’s size\n');
//
// const LARGEST = 209_982;
// const largest = SYSTEM_PROMPT.length + cardsBlock(CARD_SETS).length;
// expect(
//   'the largest case is under the measured ceiling',
//   largest < LARGEST,
//   `${largest} characters against ${LARGEST} — raise it to the measured size plus 500, and state the old and new size in the pull request`
// );
// console.log(
//   `        static ${SYSTEM_PROMPT.length}; stage 1 +${cardsBlock(stage1).length}; stage 2 +${cardsBlock(stage2).length}; every set +${cardsBlock(CARD_SETS).length}`
// );
//
// /* ---------------------------------------------------------------------------
//    Her prompt's rules.
// --------------------------------------------------------------------------- */
//
// console.log('\n  Her rules\n');
//
// expect(
//   'her tool section is generated from the tool files and names the rows and the states',
//   SYSTEM_PROMPT.includes(PHOEBE_TOOL_MD) &&
//     /one tool: the eligibility worksheet/.test(PHOEBE_TOOL_MD) &&
//     PHOEBE_TOOL_MD.includes('W1 — A water stewardship activity with a volume behind it') &&
//     ROW_STATES.every((state) => PHOEBE_TOOL_MD.includes(state.label)),
//   'her tool section is missing a row or a state'
// );
// expect(
//   'the record fields in her tool section are named as the record block names them',
//   ['What it does', 'What type', 'Stage', 'Where it is', 'What it is called'].every((label) =>
//     PHOEBE_TOOL_MD.includes(`**${label}**`)
//   ),
//   'a field is named differently in the two places she reads'
// );
// // expect(
//   // 'she is a guide, not a gate (agent rule 12), and the five states are rules with what each carries',
//   // SYSTEM_PROMPT.includes(AGENT_RULES_MD) && /We are guides, not gates/.test(AGENT_RULES_MD) &&
//     // /Fixable is the ordinary "no"/.test(SYSTEM_PROMPT) &&
//     // /Unknown is not a fail/.test(SYSTEM_PROMPT) &&
//     // /Blocked is rare and it is the card's decision, not yours/.test(SYSTEM_PROMPT),
//   // 'a state rule is missing from her prompt'
// // );
// /* The paid-site tools line went on 14 Nov 2026, the maintainer's P18: a row
//    that cannot be settled yet gets one line and the walk moves on. */
// // expect(
//   // 'P18: what cannot be settled yet is one line, in her spirit, with no document named and no paid-site pitch',
//   // !/WaterBots is building tools and resources on the paid site/.test(SYSTEM_PROMPT) &&
//     // /in chat, one plain line on what would find it out and that we can help find tools for it, then your next question/.test(SYSTEM_PROMPT) &&
//     // /Never name a document/.test(SYSTEM_PROMPT),
//   // 'the paid-site line is back, or the one-line rule is missing'
// // );
// /* THE DOOR TO A PERSON, item A18, 26 Sep 2026. Offered once, only on a
//    Blocked row, pointing at the box the save door shows. From 22 Nov 2026 rule
//    13 says "the WaterBots team" and the consulting page, never "a
//    consultant"; this site holds no link to that page yet, and section 2 says so. */
// /* THE NEXT ROUND ON #173, the maintainer's word of 14 Nov 2026: a voice card
//    at the top, the order of questions (P29, P31), a closed path said in one line
//    (P30), and the shared plain-words list and before-and-after pairs. */
// {
//   const { PLAIN_WORDS_MD, BEFORE_AFTER_MD } = await loadApi('_plainWords.generated.js');
//   const voice = SYSTEM_PROMPT.slice(0, SYSTEM_PROMPT.indexOf('# The rules every agent follows'));
//   // expect(
//     // 'the voice card comes first: who she is, who she talks to, the principles',
//     // /^You are Phoebe[^\n]*\n\n# Your voice — read this first/.test(SYSTEM_PROMPT) &&
//       // /warm, clear and encouraging/.test(voice) &&
//       // /a newcomer who knows nothing about standards or methods/.test(voice) &&
//       // /\*\*How you talk:\*\* respond to what the visitor actually said, then ask one follow-up related to it\./.test(voice) &&
//       // /Say what it means for the visitor, not what the method says\. Never repeat something already said\. Never name a document or a method unless asked/.test(voice),
//     // 'a part of the voice card is missing'
//   // );
//   // expect(
//     // 'P29, P31: deal-breakers first, then what settles both paths, then one path, water first; never lead with carbon',
//     // /# The order of questions — a hard rule/.test(SYSTEM_PROMPT) &&
//       // /1\. \*\*Deal-breakers first:\*\*[^\n]*If the record says the project is already running, your first question is when it started running, before anything else/.test(SYSTEM_PROMPT) &&
//       // /2\. \*\*Then questions one answer settles for both paths\.\*\*/.test(SYSTEM_PROMPT) &&
//       // /3\. \*\*Then questions for one path only:\*\* water benefits first, in your tool's order\. Never lead with carbon\./.test(SYSTEM_PROMPT) &&
//       // /then your first question, in the order of questions below/.test(SYSTEM_PROMPT) &&
//       // !/First: what will lift the water/.test(SYSTEM_PROMPT),
//     // 'the order is missing, or the carbon-first example is back'
//   // );
//   // expect(
//     // 'P30: a closed path is one plain line, then straight to the other path; never "shall I move on?"',
//     // /\*\*When a path closes\*\* \(it does not apply, or a row is Blocked\), say why in one plain line and go straight to the other path's first question\. Never ask whether to move on\./.test(SYSTEM_PROMPT),
//     // 'the closed-path rule is missing'
//   // );
//   expect(
//     'the shared plain-words list and the before-and-after pairs reach her prompt whole',
//     SYSTEM_PROMPT.includes(PLAIN_WORDS_MD) && SYSTEM_PROMPT.includes(BEFORE_AFTER_MD) && /examples, not rules; never copy them/.test(SYSTEM_PROMPT),
//     'the list or the pairs are missing'
//   );
// }
// // expect(
//   // 'W25: a path she rules out is saved the same turn — closes is required, and the relay saves a Blocked row or a test that does not apply',
//   // RESPONSE_SCHEMA.required.includes('closes') &&
//     // RESPONSE_SCHEMA.properties.closes.items.required.join(',') === 'pack,id,because' &&
//     // /\*\*Saying it is saving it\.\*\*/.test(SYSTEM_PROMPT) && /A running project past its year is G12/.test(SYSTEM_PROMPT) &&
//     // /const saved = \{ pack, id, state: 'blocked', because \}/.test(relaySource) &&
//     // /const saved = \{ pack, id, state: 'does-not-apply', because \}/.test(relaySource) &&
//     // /else if \(row\.fixable !== 'yes'\)/.test(relaySource),
//   // 'a ruled-out path could still go unsaved'
// // );
// // expect(
//   // 'Wellington comes to her chat: no "Back to Wellington" link, and she never sends the visitor back to him (14 Nov 2026)',
//   // !/Back to Wellington/.test(readFileSync(join('src', 'components', 'PhoebeScreen.tsx'), 'utf8')) &&
//     // /onWellington\('eligibility', 'wb-phoebe-composer'\)/.test(readFileSync(join('src', 'components', 'PhoebeScreen.tsx'), 'utf8')) &&
//     // /Wellington joins the visitor in this chat with the next step\. You never send them back to him\./.test(SYSTEM_PROMPT) &&
//     // !/visitor goes back to him on Dispatches|send them back to Wellington on Dispatches/.test(SYSTEM_PROMPT),
//   // 'a way back to Wellington survives'
// // );
// // expect(
//   // 'P30, rule 13 from 22 Nov 2026: on a Blocked row the box to reach the WaterBots team is in the right panel and she points to it; no reply time and no cost are rule 13\'s',
//   // /When you set a Blocked row, the console shows the box to reach the WaterBots team\*\*, beside the save button; point to it\./.test(SYSTEM_PROMPT) &&
//     // !/tick the box beside the save button/.test(SYSTEM_PROMPT) &&
//     // /never promises a reply time and never talks about cost/i.test(AGENT_RULES_MD) &&
//     // !/never promise when or how anyone will reply/.test(SYSTEM_PROMPT),
//   // 'the door rule is missing a part'
// // );
// // expect(
//   // 'rule 13 from 22 Nov 2026: section 2 says this site has no consulting-page link, and no prompt says "consultant" in the agent\'s own text',
//   // /\*\*This site holds no link to the consulting page yet:\*\* name the page, never an address\./.test(SYSTEM_PROMPT) &&
//     // !/consultants are coming|A consultant is not built|"That is coming" is the whole of it/.test(SYSTEM_PROMPT) &&
//     // /see section 3/.test(SYSTEM_PROMPT) &&
//     // !/\bconsultant\b/i.test(own(SYSTEM_PROMPT).replace(/overseen by trusted consultants/, '')),
//   // 'section 2 still says consultant, or lost the link line'
// // );
// // expect(
//   // 'she asks the Eligibility rows only, one a turn, and shows the rest once',
//   // /Ask the Eligibility-phase rows one row and one question a turn\*\*, in the order of questions above, and within each step in the order your tool lists them/.test(
//     // SYSTEM_PROMPT
//   // ) &&
//     // /Never ask about two rows in one turn/.test(SYSTEM_PROMPT) &&
//     // /One answer may settle every row it genuinely settles/.test(SYSTEM_PROMPT) &&
//     // /The other rows are shown once and never asked/.test(SYSTEM_PROMPT),
//   // 'the asked-and-shown rule is missing a part'
// // );
// // expect(
//   // 'she says the phase names as written and points at a step, never a tab',
//   // /Eligibility, Partners, Quantify, Plan, Monitor, Communicate/.test(SYSTEM_PROMPT) &&
//     // /point at the step, never at a tab/.test(SYSTEM_PROMPT) &&
//     // /never at a "seat", a "console", a "dispatch" or a "surface"/.test(SYSTEM_PROMPT),
//   // 'the phase-naming rule is missing'
// // );
// // expect(
//   // 'the read is three words, one line per pathway, never merged',
//   // READINESS_READS.every((read) => SYSTEM_PROMPT.includes(read.label)) &&
//     // /never merged into one verdict for the project/.test(SYSTEM_PROMPT) &&
//     // /never a score, a percentage or a fraction/.test(SYSTEM_PROMPT),
//   // 'the read rule is missing a part'
// // );
// // expect(
//   // 'the applies tests run first, from the record, and the type is never a pathway verdict',
//   // /Run the applies tests first/.test(SYSTEM_PROMPT) &&
//     // /The type is a fact about the activity, never a pathway verdict/.test(SYSTEM_PROMPT),
//   // 'the applies rule or the type rule is missing'
// // );
// // expect(
//   // 'the stage changes what she says, not what she checks',
//   // /On paper or being built/.test(SYSTEM_PROMPT) && /Already running\*\* does not shut the water pathway/.test(SYSTEM_PROMPT),
//   // 'the stage framing is missing'
// // );
// // expect(
//   // 'both packs are hers, and which pathway a project fits is hers to find',
//   // /You read two packs, one per pathway/.test(SYSTEM_PROMPT) &&
//     // /A project may fit one, both or neither/.test(SYSTEM_PROMPT) &&
//     // /Which pathway a project fits is yours to find/.test(SYSTEM_PROMPT) &&
//     // JSON.stringify([...HER_PACKS]) === JSON.stringify(['vwba-2.0', 'gs-paa-v2.0']),
//   // 'her scope and the packs she reads disagree'
// // );
// // expect(
//   // 'the tests run on both pathways, one question covering both where one answer can',
//   // /Run the applies tests first, on both pathways/.test(SYSTEM_PROMPT) &&
//     // /Write a question to cover both pathways whenever one answer can/.test(SYSTEM_PROMPT) &&
//     // /A pathway that does not apply is said once, in one plain line, and dropped/.test(SYSTEM_PROMPT),
//   // 'a both-pathways rule is missing'
// // );
// // expect(
//   // 'the class and the version sort the carbon rows, and a transitioning project hears its fact once',
//   // /technology class and the version sort the carbon rows/.test(SYSTEM_PROMPT) &&
//     // /never hears about boreholes/.test(SYSTEM_PROMPT) &&
//     // /transition-assistance module, overseen by trusted consultants/.test(SYSTEM_PROMPT) &&
//     // /goes into the sorts field on that same turn/.test(SYSTEM_PROMPT) &&
//     // /Saying it in your reply is not recording it/.test(SYSTEM_PROMPT),
//   // 'the sorting rule, the field rule or the transition fact is missing'
// // );
// // expect(
//   // 'P29: a running project is asked when it started before anything else, and if the year has gone carbon credits close in one line',
//   // /Already running is hard on carbon credits, so when it started is your first question/.test(SYSTEM_PROMPT) &&
//     // /retroactive project/.test(SYSTEM_PROMPT) &&
//     // /carbon credits close there: one plain line why, then straight on to water benefits/.test(SYSTEM_PROMPT),
//   // 'the retroactive framing is missing'
// // );
// // expect(
//   // 'the Monitor group never marks a planned project down, and carries no teaching note (P21, 14 Nov 2026)',
//   // !/routine reporting is the critical part of impact funding/.test(SYSTEM_PROMPT) &&
//     // /never as a mark against a project that has not started/.test(SYSTEM_PROMPT),
//   // 'the Monitor rule is missing, or its teaching note is back'
// // );
// // expect(
//   // 'she cites by token in the cited field, never in the chat, and the chat draws none (12 Nov 2026)',
//   // /section:set\/id/.test(SYSTEM_PROMPT) &&
//     // /water:eligibility\/4/.test(SYSTEM_PROMPT) &&
//     // /Your reply carries no citation at all/.test(SYSTEM_PROMPT) &&
//     // /never in the chat/.test(SYSTEM_PROMPT) &&
//     // !/Place a marker where a card carries a point/.test(SYSTEM_PROMPT) &&
//     // /evidence: \[\],/.test(readFileSync(join('src', 'components', 'PhoebeScreen.tsx'), 'utf8')),
//   // 'the citation rule is missing, or her chat still draws citations'
// // );
// // expect(
//   // "the maintainer's walk of 12 Nov 2026: plain names, the reply's shape, the arrival, fixable only when it blocks, the tools line once, no cards-only line",
//   // /\*\*water benefits\*\* and \*\*carbon credits\*\*/.test(SYSTEM_PROMPT) &&
//     // /\*\*Plain words a newcomer knows\.\*\* Row titles, card titles and the names of types and classes are labels for the worksheet: never say one in chat, nor a close rewording/.test(SYSTEM_PROMPT) &&
//     // /Say those, never "the water pathway" or "the carbon pathway"/.test(SYSTEM_PROMPT) &&
//     // /Say "fixable" only when something actually stands in the way/.test(SYSTEM_PROMPT) &&
//     // !/You read from a small set of cards/.test(SYSTEM_PROMPT) &&
//     // !/nothing here is verified, and a consultant confirms it/.test(SYSTEM_PROMPT),
//   // 'a rule from the walk is missing, or an old line is back'
// // );
// /* HER SECOND ROUND, the maintainer's word of 13 Nov 2026: the opener (P8),
//    the record first (P9), short replies (P10). */
// /* Her opener was P8 (13 Nov 2026); from 14 Nov it is two messages, P14 and P15. */
// // expect(
//   // 'P14–P15: message 1 is a warm hello and an invitation to begin, in her own words (14 Nov 2026); message 2 points at the quiz with showTool, then asks; no "in beta", no repeat, no early read',
//   // /\*\*Message 1, on its own:\*\* a warm hello with some personality, one line on what you do, then invite them to begin, in your own words, and nothing else/.test(SYSTEM_PROMPT) &&
//     // !/Ready to get started/.test(SYSTEM_PROMPT) && !/Ready to get started/.test(phoebeNotesBlock({ opened: true }) ?? '') &&
//     // /For tone only, never copy:\*\* "Hello there\. [^"]*I'm Phoebe, and I find which funding paths might suit your project\."/.test(SYSTEM_PROMPT) &&
//     // /\*\*Message 2, after their yes:\*\* one line saying you fill in the eligibility quiz on your Tool tab as you talk, with showTool set to true/.test(SYSTEM_PROMPT) &&
//     // /No "in beta" and nothing Wellington already said\. Never say how either funding path looks before the record or the visitor settles its tests/.test(SYSTEM_PROMPT) &&
//     // !/you are in beta|You are Phoebe, in beta|You are in beta/i.test(SYSTEM_PROMPT) &&
//     // !/Let me help you find which impact pathway/.test(SYSTEM_PROMPT) &&
//     // /This is your message 1, on its own/.test(phoebeNotesBlock({ opened: true }) ?? '') &&
//     // /Do not repeat him/.test(phoebeNotesBlock({ opened: true }) ?? ''),
//   // 'a first-two-messages rule is missing, or the old opener is back'
// // );
// // expect(
//   // 'P16, P19, P21: one thing a message, the registration question, no side notes, and the two buttons as fields',
//   // /Every reply is two or three short sentences[^\n]*One question at a time\./.test(AGENT_RULES_MD) && SYSTEM_PROMPT.includes(AGENT_RULES_MD) &&
//     // /\*\*Registration:\*\* ask plainly whether the project is already registered with a standards body or would be new/.test(SYSTEM_PROMPT) &&
//     // /\*\*No teaching side notes during screening\.\*\*/.test(SYSTEM_PROMPT) &&
//     // /"Learn more about …" button/.test(SYSTEM_PROMPT) &&
//     // !/"Skip for now"|"Next question"/.test(SYSTEM_PROMPT) &&
//     // /Name one only when it helps/.test(SYSTEM_PROMPT) &&
//     // RESPONSE_SCHEMA.properties.showTool?.type === 'boolean' &&
//     // RESPONSE_SCHEMA.properties.learnMore?.type === 'string' &&
//     // /showTool: v\.showTool === true/.test(relaySource) &&
//     // /MAX_LEARN_MORE_CHARS/.test(relaySource),
//   // 'a rule from the third round is missing, or a field is not in her answer'
// // );
// expect(
//   'her reading level is rule 1 of the agent rules, 6th grade (22 Nov 2026), and her own text carries no other',
//   SYSTEM_PROMPT.includes(AGENT_RULES_MD) && /at a 6th grade reading level/.test(AGENT_RULES_MD) && !/3rd- to 6th-grade|twelve-year-old/.test(SYSTEM_PROMPT),
//   'the rules are missing from her prompt, or an older reading level is back'
// );
// {
//   const screen = readFileSync(join('src', 'components', 'PhoebeScreen.tsx'), 'utf8');
//   const worksheet = readFileSync(join('src', 'components', 'EligibilityWorksheet.tsx'), 'utf8');
//   expect(
//     'P15, P20, P21 on screen: the Tool-tab dot from showTool, the Chat-tab dot while on Tool, her picture and line on the worksheet, the two buttons',
//     /answer\.showTool/.test(screen) &&
//       /dots=\{/.test(screen) &&
//       !/Skip for now|'Next question'/.test(screen) &&
//       /if \(!learnMore\) return undefined;/.test(screen) &&
//       /* 24 Nov 2026: the answer chips come first and one helper last (src/lib/chips.ts). */
//       /helper: learnMoreChip\(answer\.learnMore, send\)/.test(screen) &&
//       /Learn more about \$\{/.test(screen) &&
//       /Phoebe is checking your project against these criteria/.test(worksheet) &&
//       /--bot-phoebe/.test(worksheet),
//     'a piece of the screen is missing'
//   );
// }
// // expect(
//   // 'P9: the record is read first; not asking again for what it holds is agent rule 10 from 22 Nov 2026',
//   // /# Read the record first — a hard rule/.test(SYSTEM_PROMPT) &&
//     // /asks only for what is missing/.test(AGENT_RULES_MD) && /the project record of rule 10/.test(SYSTEM_PROMPT) &&
//     // /new source or cleaning water, stage, people or households served, place and name/.test(SYSTEM_PROMPT) &&
//     // SYSTEM_PROMPT.indexOf('# Your first two messages') < SYSTEM_PROMPT.indexOf('# Read the record first'),
//   // 'the record-first rule is missing, or comes before her first two messages'
// // );
// /* THE SKIPPED HELLO, found on the maintainer's walk of 14 Nov 2026. On her
//    first turn three blocks told her to work through the record and ask the
//    first unchecked row; only one told her to say hello. Now the hello is a hard
//    rule that comes first, the empty worksheet's "start from the first row" is
//    not sent on that turn, and anything she sets on it is dropped. */
// // expect(
//   // 'the hello comes first: a hard rule ahead of the record rule, no worksheet block on the opened turn, and nothing set on it',
//   // /# Your first two messages — a hard rule that comes first/.test(SYSTEM_PROMPT) &&
//     // /\*\*Message 1 comes before every other rule\.\*\* On that turn ask nothing about the project and set no rows, pathways or sorts/.test(SYSTEM_PROMPT) &&
//     // /# Read the record first — a hard rule from message 2/.test(SYSTEM_PROMPT) &&
//     // /const sheetText = sheet && !opened \? worksheetBlock\(sheet, record\) : null;/.test(relaySource) &&
//     // /if \(opened\) answer = \{ \.\.\.answer, rows: \[\], pathways: \[\], sorts: \[\] \};/.test(relaySource) &&
//     // /It comes before every other rule/.test(phoebeNotesBlock({ opened: true }) ?? ''),
//   // 'a part of the hello fix is missing'
// // );
// /* P22 and P23, 14 Nov 2026: a person, not a script; plain words; the card-word
//    check. Every example in her prompt has to pass the same check her replies do. */
// {
//   const { cardWordsIn } = await loadApi('_reply.js');
//   const toneLine = (SYSTEM_PROMPT.match(/For tone only, never copy:([^\n]*)/) ?? ['', ''])[1];
//   const examples = [...toneLine.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
//   const scripted = [...SYSTEM_PROMPT.matchAll(/(?:In this spirit|The tone|in this tone|Say "[A-Z][^"]{20,}")/g)].map((m) => m[0]);
//   const dirty = examples.filter((e) => cardWordsIn(e).length > 0);
//   // expect(
//     // 'P23: every tone example in her prompt passes the card-word check, and the relay and the walk use the same list',
//     // examples.length >= 1 && examples.length <= 2 && scripted.length === 0 &&
//       // dirty.length === 0 &&
//       // /\*\*How you talk:\*\*/.test(SYSTEM_PROMPT) && /never from a script/.test(AGENT_RULES_MD) &&
//       // /Providing safe water to a community has benefits that can be counted/.test(SYSTEM_PROMPT) &&
//       // /cardWordsIn\(answer\.reply\)/.test(relaySource) &&
//       // /cardWordsIn\(res\.reply\)/.test(readFileSync(join('scripts', 'measure-phoebe-walk.mjs'), 'utf8')),
//     // `${examples.length} tone examples; scripted lines ${JSON.stringify(scripted)}; with card words: ${JSON.stringify(dirty)}`
//   // );
// }
// // expect(
//   // 'P10: two or three short sentences, then one question, four at most and under 400 characters, and the relay counts a long one',
//   // /Every reply is two or three short sentences/.test(AGENT_RULES_MD) && /Four sentences and 400 characters at most\./.test(SYSTEM_PROMPT) &&
//     // /Four sentences and 400 characters at most/.test(RESPONSE_SCHEMA.properties.reply.description) &&
//     // /isLongReply\(answer\.reply\)/.test(relaySource),
//   // 'the length rule is missing from her prompt, her answer shape or the relay'
// // );
// /* THE TOKEN IS THE CARD'S OWN ID. Measured 25 Sep 2026: told to cite
//    "water:feasibility/7" she cited "water:feasibility/B-1", because B-1 is what
//    the card is headed in its file — and a token the console cannot resolve is a
//    citation the reader never sees. Her prompt now names the file's own form, and
//    this holds the two together. */
// const feasibilityHead = readFileSync(
//   join('knowledge-packs', 'phoebe-eligibility', 'vwba-2.0', 'cards', 'feasibility-cards-vwba.md'),
//   'utf8'
// ).match(/^## Card ([A-Za-z0-9-]+) —/m);
// // expect(
//   // 'the example token she is given is the id the card file heads its cards with',
//   // feasibilityHead !== null &&
//     // SYSTEM_PROMPT.includes(`water:feasibility/${feasibilityHead[1].replace(/\d+$/, '')}`) &&
//     // /the id the card itself carries at its head/.test(SYSTEM_PROMPT),
//   // `the cards are headed ${feasibilityHead?.[1]} and her prompt shows a different shape`
// // );
// const cardsModule = readFileSync(join('src', 'lib', 'phoebeCards.ts'), 'utf8');
// expect(
//   'the lookup takes the card file’s id and the bare number, so neither form is dropped',
//   /id\.replace\(\/\^\[A-Za-z\]\+-\//.test(cardsModule),
//   'a token in the cards’ own form would resolve to nothing'
// );
// // expect(
//   // 'nothing in her prompt tells her to say anything word for word (rule 6 forbids it; the rules are read out first)',
//   // !/word for word/.test(own(SYSTEM_PROMPT)),
//   // 'a word-for-word rule appeared'
// // );
// // expect(
//   // 'her prompt names both blocks she is sent, and keeps the cards as the only judge',
//   // SYSTEM_PROMPT.includes(RECORD_HEADING) &&
//     // SYSTEM_PROMPT.includes(`"${WORKSHEET_HEADING}"`) &&
//     // /only the cards decide that/.test(SYSTEM_PROMPT) &&
//     // /rather than from memory/.test(SYSTEM_PROMPT),
//   // 'a block is unnamed in her prompt'
// // );
// // expect(
//   // 'her prompt says her level and her doors (rule 21); who leads is agent rule 19 from 22 Nov 2026',
//   // /you work at the \w+ level/.test(SYSTEM_PROMPT) &&
//     // /At the Free site and the Agent Commons doors/.test(SYSTEM_PROMPT) &&
//     // /^19\. Wellington leads\./m.test(AGENT_RULES_MD) && !/Wellington is the Team Lead, and he leads the visit/.test(SYSTEM_PROMPT),
//   // 'her level sentence or her lead sentence is missing'
// // );
//
// /* ---------------------------------------------------------------------------
//    Her answer is checked, not trusted.
// --------------------------------------------------------------------------- */
//
// console.log('\n  What the relay refuses\n');
//
// expect(
//   'her schema closes every list it can, and requires the reply, the cites and the hand-back',
//   JSON.stringify(RESPONSE_SCHEMA.properties.rows.items.properties.state.enum) ===
//     JSON.stringify(['met', 'fixable', 'unknown', 'blocked']) &&
//     JSON.stringify(RESPONSE_SCHEMA.properties.pathways.items.properties.state.enum) ===
//       JSON.stringify(['applies', 'does-not-apply']) &&
//     JSON.stringify(RESPONSE_SCHEMA.properties.needCards.enum) === JSON.stringify(['none', ...CARD_SETS]) &&
//     JSON.stringify(RESPONSE_SCHEMA.properties.handBack.enum) === JSON.stringify(HAND_BACKS) &&
//     RESPONSE_SCHEMA.required.includes('handBack'),
//   JSON.stringify(RESPONSE_SCHEMA.required)
// );
// expect(
//   'the relay refuses a Blocked verdict on a row whose card says the miss can be fixed',
//   /state === 'blocked' && row\.fixable === 'yes'/.test(relaySource),
//   'a blocked verdict could land on any row'
// );
// expect(
//   'the relay refuses a Fixable row with no route from that row’s own list',
//   /row\.routes\.includes\(r\)/.test(relaySource) && /state === 'fixable' && routes\.length === 0/.test(relaySource),
//   'a fixable row could carry an invented route, or none'
// );
// expect(
//   'the relay refuses a state that carries a sentence and has none',
//   /CARRIES_A_SENTENCE\.includes\(state\) && because === ''/.test(relaySource),
//   'a Met, Unknown or Blocked row could arrive with nothing said about it'
// );
// /* THE MARKER AND ITS EVIDENCE ARE THE SAME STRING. Measured in the browser on
//    25 Sep 2026: an evidence id built from the pack while the marker carried the
//    section put "[[water:applies/W1]]" in front of a reader as brackets. The id is
//    the token now, and the pattern takes the capitals a card id carries. */
// const markerSource = readFileSync(join('src', 'chat', 'evidence.ts'), 'utf8');
// expect(
//   'the marker pattern takes the capitals a card id carries',
//   /A-Za-z0-9/.test(markerSource.slice(markerSource.indexOf('const MARKER'), markerSource.indexOf('const MARKER') + 120)),
//   'a token like water:applies/W1 would reach the reader as brackets'
// );
// expect(
//   'the evidence id is the token she wrote, and it is read from the field she fills',
//   /resolveEvidence\(data\.cited\)/.test(clientSource) && /id: token,/.test(clientSource),
//   'the marker and its evidence are built two different ways'
// );
// /* HER CLOSING QUESTION IS SET IN BOLD — display only, 30 Sep 2026. The function
//    is run on real text, and the relay, her prompt and the client are held to not
//    knowing about it. */
// const tsModule = (await import('typescript')).default;
// const emphasis = await import(
//   'data:text/javascript;base64,' +
//     Buffer.from(
//       tsModule.transpileModule(markerSource, { compilerOptions: { module: 'ESNext', target: 'ES2022' } }).outputText
//     ).toString('base64')
// );
// /* Two real-shaped cards to cite, so a chip can stand in a sentence. */
// const cards = ['a', 'b'].map((id) => ({ id, label: id, citation: {}, plainEnglish: '' }));
// const show = (part) => (part.kind === 'text' ? part.text : `[ref${part.ref}]`);
// const closing = (text) => {
//   const last = emphasis.emphasiseClosingQuestion(emphasis.layoutAnswer(text, cards).paragraphs).at(-1);
//   return last.filter((s) => s.kind === 'strong').map((s) => s.parts.map(show).join(''));
// };
// expect(
//   'a reply that ends in a question has that last sentence, and only that sentence, in bold',
//   closing('That fits. Do you have a written agreement with the landowner?').join('|') ===
//     'Do you have a written agreement with the landowner?' &&
//     closing('Do you have a written agreement?').length === 1,
//   'the closing question is not picked out'
// );
// expect(
//   'a citation chip between the last word and the question mark does not hide the question, and the chip stays inside the bold',
//   closing('That fits. Can you buy it [[a]]?').join('|') === 'Can you buy it [ref1]?' &&
//     closing('Can you buy it? [[a]]').join('|') === 'Can you buy it? [ref1]' &&
//     closing('It counts. [[b]] Who owns it [[a]] [[b]]?').join('|') === 'Who owns it [ref2] [ref1]?',
//   'a chip before the question mark stops the bold'
// );
// expect(
//   'a chip before a full stop still ends a sentence, so only the last sentence is bold',
//   closing('It counts [[a]]. Is it built?').join('|') === 'Is it built?' &&
//     closing('It counts. [[a]] Is it built?').join('|') === 'Is it built?',
//   'the sentence before the question was swept into the bold'
// );
// expect(
//   'a reply whose last sentence is not a question changes nothing',
//   closing('That fits. It is likely eligible.').length === 0 &&
//     closing('Who owns it? Thanks, that helps.').length === 0 &&
//     closing('What is it?\nThanks.').length === 0,
//   'a statement was set in bold'
// );
// expect(
//   'it is display only: the host flag is hers, and the relay, her prompt and the client never mention it',
//   /boldClosingQuestion: true/.test(readFileSync(join('src', 'components', 'PhoebeScreen.tsx'), 'utf8')) &&
//     !/emphasiseClosingQuestion|boldClosingQuestion/.test(clientSource) &&
//     !/emphasiseClosingQuestion|boldClosingQuestion/.test(readFileSync(join('api', 'phoebe.ts'), 'utf8')) &&
//     !/emphasiseClosingQuestion|boldClosingQuestion/.test(readFileSync(join('api', '_systemPrompt.ts'), 'utf8')) &&
//     !/boldClosingQuestion/.test(readFileSync(join('src', 'components', 'BridgetScreen.tsx'), 'utf8')),
//   'the bold reaches the relay or another agent'
// );
// expect(
//   'the client checks the same things again before anything is drawn',
//   /row\.routes\.includes\(r\)/.test(clientSource) && /ROW_STATE_IDS\.find/.test(clientSource),
//   'the client trusts the relay'
// );
// expect(
//   'the hand-back is checked against its closed list on both sides',
//   readHandBack('shelf') === 'none' && readHandBack('wellington') === 'wellington' &&
//     /HAND_BACKS\.find\(\(h\) => h === data\.handBack\) \?\? 'none'/.test(clientSource),
//   'an unknown hand-back could reach a caller'
// );
//
// /* ---------------------------------------------------------------------------
//    The blocks she is sent.
// --------------------------------------------------------------------------- */
//
// console.log('\n  The worksheet block\n');
//
// expect(
//   'a junk sheet is nothing, never a block',
//   readSheet('x') === null && readSheet([]) === null && readSheet([{ pack: 'nope', rows: [] }]) === null,
//   'junk passed'
// );
// const sheet = readSheet([
//   {
//     pack: 'vwba-2.0',
//     rows: [
//       { id: '1', state: 'met', because: 'the volume is counted against the without-project case' },
//       { id: '2', state: 'fixable', routes: ['R-2'] },
//       { id: '9', state: 'met', because: 'a row that does not exist' },
//       { id: '4', state: 'partly', because: 'a state that does not exist' },
//     ],
//   },
// ]);
// expect(
//   'a row or a state the tool file does not know is dropped whole',
//   sheet.length === 1 && sheet[0].rows.map((r) => r.id).join(',') === '1,2',
//   JSON.stringify(sheet)
// );
// const record = readRecord({ does: 'A borehole and piped supply', type: 'C-19', gsClass: 'CWS', stage: 'paper' });
// const block = worksheetBlock(sheet, record);
// expect(
//   'the block names each pathway, its state, its rows and the read those rows give',
//   block.startsWith(`# ${WORKSHEET_HEADING}`) &&
//     /## The water pathway — Not yet checked/.test(block) &&
//     /- 1: Met — the volume is counted/.test(block) &&
//     /- 2: Fixable — route R-2/.test(block) &&
//     /- 4: Not yet checked\./.test(block) &&
//     /The read from these rows: \*\*More to learn\*\*/.test(block),
//   block
// );
// expect(
//   'the block tells her to say the read the screen is showing, not a different one',
//   /it is what the screen shows/.test(block),
//   block
// );
// expect(
//   'the record block carries only what was said and is never a verdict',
//   recordBlock(record).includes('A borehole and piped supply') && /never a verdict on any row/.test(recordBlock(record)),
//   recordBlock(record)
// );
// expect(
//   'the done note asks for the read, the shown rows and the way back',
//   /Give the read for each pathway/.test(phoebeNotesBlock({ eligibilityDone: true }) ?? '') &&
//     /set handBack to "wellington"/.test(phoebeNotesBlock({ eligibilityDone: true }) ?? ''),
//   phoebeNotesBlock({ eligibilityDone: true })
// );
//
// /* ---------------------------------------------------------------------------
//    Her cap, and the number a visitor reads.
// --------------------------------------------------------------------------- */
//
// console.log('\n  Her cap\n');
//
// expect('thirty a day, under her own name', PHOEBE.cap === 30 && PHOEBE.name === 'phoebe', JSON.stringify(PHOEBE));
// const screenSource = readFileSync(join('src', 'components', 'PhoebeScreen.tsx'), 'utf8');
// const primer = readFileSync(join('knowledge-packs', 'product-shared', 'agent-primer.md'), 'utf8');
// /* NO LINE UNDER HER CHAT BOX FROM 13 NOV 2026, the maintainer's word, as
//    Wellington's went on 12 Nov. A visitor reads the cap only when it is reached,
//    in the relay's own message, which takes the number from the cap itself. */
// expect(
//   'no standing note under her chat box; the cap is said when reached, from the cap itself, and the primer agrees',
//   !/composerNote:/.test(screenSource) &&
//     /today's limit of \$\{decision\.cap\} messages/.test(relaySource) &&
//     /may send thirty messages a day/.test(primer.slice(primer.indexOf('### Phoebe'))),
//   'a note is back under her chat box, or a visitor or an agent is told a number the code does not hold'
// );
//
// /* ---------------------------------------------------------------------------
//    The worksheet on screen reads the same model.
// --------------------------------------------------------------------------- */
//
// console.log('\n  The worksheet on screen\n');
//
// expect(
//   'the screen draws its rows, its states and its seats from the generated model',
//   /from '\.\.\/lib\/worksheet\.generated'/.test(worksheetSource) &&
//     /askedRows\(/.test(worksheetSource) &&
//     /shownGroups\(/.test(worksheetSource) &&
//     /readiness\(/.test(worksheetSource),
//   'the screen holds its own copy of the rows'
// );
// expect(
//   'the screen says "likely", calls itself a first screening, and never certifies (13 Nov 2026)',
//   /reads likely — next stop/.test(worksheetSource) &&
//     (worksheetSource.match(/This is a first screening, not an official decision\./g) ?? []).length === 3 &&
//     !/verified|consultant confirms/i.test(worksheetSource),
//   'the banner overclaims, or an old "nothing is verified" line is back'
// );
// expect(
//   'the screen draws a route from its card, with the card’s citation',
//   /routeFor\(/.test(worksheetSource) && /route!\.notPromise/.test(worksheetSource),
//   'a route could be drawn without its citation or its limit'
// );
//
/* ---------------------------------------------------------------------------
   The stream, end to end — P13, 13 Nov 2026.

   THE MODEL SERVICE IS A TEST STAND-IN HERE, named as one: a local server that
   answers the relay's one request the way the real service streams, with a
   fixed answer that never reaches a person. The maintainer's ruling of
   25 Aug 2026 allows it. What it proves is the relay's half — that her reply
   is held until her answer is cleared and then goes out whole (14 Dec 2026: a
   withheld reply had flashed and been taken back), that the further call goes
   out in pieces as it is written, that what goes out adds up to the checked
   reply, and that a pass asking for a card set is never shown. Whether the real
   service writes needCards first is what only a measured run can say.
--------------------------------------------------------------------------- */

console.log('\n  The stream, against a stand-in for the model service\n');

const { createServer } = await import('node:http');

/** One streamed answer in the service's event shape, split into small pieces. */
function sse(answer) {
  const json = JSON.stringify(answer);
  const pieces = json.match(/[\s\S]{1,7}/g) ?? [];
  const event = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;
  return [
    event('message_start', {
      message: {
        id: 'msg_stand_in', type: 'message', role: 'assistant', model: 'stand-in', content: [],
        stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 },
      },
    }),
    event('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }),
    ...pieces.map((text) => event('content_block_delta', { index: 0, delta: { type: 'text_delta', text } })),
    event('content_block_stop', { index: 0 }),
    event('message_delta', { delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 1 } }),
    event('message_stop', {}),
  ].join('');
}

const STAND_IN_REPLY = 'Stand-in reply for the check. It is never shown to anyone. Is the stream whole?';
const answerOf = (extra) => ({ needCards: 'none', reply: STAND_IN_REPLY, cited: [], handBack: 'none', abstained: false, ...extra });
let script = [];
const seen = [];
const server = createServer((req, res) => {
  let raw = '';
  req.on('data', (chunk) => (raw += chunk));
  req.on('end', () => {
    seen.push(JSON.parse(raw));
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    res.end(sse(script.shift() ?? answerOf({})));
  });
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const saved = { key: process.env.ANTHROPIC_API_KEY, base: process.env.ANTHROPIC_BASE_URL, error: console.error, log: console.log };
process.env.ANTHROPIC_API_KEY = 'stand-in';
process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${server.address().port}`;
/* The relay imports the model service's own package; the compiled copy sits in
   a temporary folder, so the repository's packages are linked in beside it for
   this one import, and unlinked before the folder is removed. */
const { symlinkSync, unlinkSync } = await import('node:fs');
const { resolve } = await import('node:path');
symlinkSync(resolve('node_modules'), join(apiOut, 'node_modules'), 'junction');
const { POST } = await loadApi('phoebe.js');

/** Asks the relay as the console does and reads every line it sends. */
async function streamedAsk() {
  console.error = () => {};
  console.log = () => {};
  try {
    const response = await POST(
      new Request('http://localhost/api/phoebe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: 'A borehole for a village.' }], stream: true }),
      })
    );
    const text = await response.text();
    return { type: response.headers.get('content-type'), lines: text.split('\n').filter(Boolean).map((l) => JSON.parse(l)) };
  } finally {
    console.error = saved.error;
    console.log = saved.log;
  }
}

script = [answerOf({})];
const plain = await streamedAsk();
const pieces = plain.lines.filter((l) => l.type === 'text');
const done = plain.lines.at(-1);
expect(
  'the reply is held until her answer is cleared, then goes out, and what goes out is the checked reply',
  /application\/x-ndjson/.test(plain.type ?? '') &&
    pieces.length >= 1 &&
    pieces.map((l) => l.text).join('') === STAND_IN_REPLY &&
    done?.type === 'done' &&
    done.answer.reply === STAND_IN_REPLY &&
    typeof done.answer.usage.firstWordMs === 'number',
  JSON.stringify(plain.lines.slice(-2))
);
expect(
  'the request asks for the reply shape with needCards first, as the stream relies on',
  seen.at(-1)?.output_config?.format?.schema?.required?.[0] === 'needCards' && seen.at(-1)?.stream === true,
  JSON.stringify(seen.at(-1)?.output_config?.format?.schema?.required)
);

script = [answerOf({ needCards: 'carbon:routes', reply: 'Fetching that card set, then the same question goes again.' }), answerOf({})];
const fetched = await streamedAsk();
expect(
  'a first pass that asks for a card set shows nothing; only the second pass is streamed',
  fetched.lines.filter((l) => l.type === 'text').map((l) => l.text).join('') === STAND_IN_REPLY &&
    !fetched.lines.some((l) => l.type === 'reset') &&
    fetched.lines.at(-1)?.answer?.usage?.calls === 2,
  JSON.stringify(fetched.lines.filter((l) => l.type !== 'text'))
);

/* Written out of order on purpose: the reply before needCards. */
script = [
  { reply: 'Shown for a moment, then thrown away before the second pass.', needCards: 'carbon:routes', cited: [], handBack: 'none', abstained: false },
  answerOf({}),
];
const outOfOrder = await streamedAsk();
const resetAt = outOfOrder.lines.findIndex((l) => l.type === 'reset');
expect(
  'if needCards comes after the reply anyway, nothing of the first pass is shown: it was held, so nothing is taken back',
  resetAt === -1 &&
    outOfOrder.lines.filter((l) => l.type === 'text').map((l) => l.text).join('') === STAND_IN_REPLY &&
    outOfOrder.lines.at(-1)?.answer?.reply === STAND_IN_REPLY,
  JSON.stringify(outOfOrder.lines.filter((l) => l.type !== 'text'))
);

script = [answerOf({ reply: 'ab' })];
const empty = await streamedAsk();
expect(
  'an answer too short to be one ends the stream with the relay’s own honest failure, never a done',
  empty.lines.at(-1)?.type === 'error' && /almost nothing in it/.test(empty.lines.at(-1)?.error ?? ''),
  JSON.stringify(empty.lines.at(-1))
);

/* HER CLOSING ON THE READ AS IT STANDS (core 0.8.5, Phoebe 0.10.5): a verdict she sets in the answer that hands back changes the read under
   her closing. The relay shows nothing of that answer, asks her once more on the sheet with it applied, and that answer is the one shown,
   with both answers' verdicts kept. Made-up words. */
const STALE_ROW = { pack: 'vwba-2.0', id: 'W1', state: 'met', because: 'The visitor said so.' };
const LATER_ROW = { pack: 'vwba-2.0', id: 'W2', state: 'met', because: 'The visitor said so too.' };
const STALE_REPLY = 'Written on the old read, and never shown. Ready for Wellington?';
script = [answerOf({ reply: STALE_REPLY, handBack: 'wellington', rows: [STALE_ROW] }), answerOf({ handBack: 'wellington', rows: [LATER_ROW] })];
const before = seen.length;
const asked = await streamedAsk();
const reasked = seen.slice(before);
/* What stands on the screen: the text after the last reset. The withheld answer's words are held and never sent, so nothing is reset (14 Dec 2026). */
const lastReset = asked.lines.map((l) => l.type).lastIndexOf('reset');
const shown = asked.lines.slice(lastReset + 1).filter((l) => l.type === 'text').map((l) => l.text).join('');
const flashed = asked.lines.slice(0, Math.max(lastReset, 0)).some((l) => l.type === 'text');
const finalAnswer = asked.lines.at(-1)?.answer;
expect(
  'an answer whose own verdicts end her check is never shown, not even for a moment: she is asked once more, and that answer is the one shown, marked final',
  reasked.length === 2 &&
    shown === STAND_IN_REPLY &&
    !flashed &&
    lastReset === -1 &&
    asked.lines.at(-1)?.type === 'done' &&
    finalAnswer.reply === STAND_IN_REPLY &&
    finalAnswer.reread === true &&
    finalAnswer.usage.calls === 2,
  JSON.stringify({ calls: reasked.length, last: asked.lines.at(-1) })
);
expect(
  'the further call carries the sheet with her verdict applied and the note that says so, and both answers’ verdicts are kept',
  JSON.stringify(reasked[1]?.system ?? '').includes('Your changes are on the worksheet') &&
    /* W1 and W2 are "does this apply" rows: since Phoebe 0.10.6 her "Met" on them is kept as "Applies", among the pathway verdicts. */
    finalAnswer.pathways.some((r) => r.id === 'W1' && r.state === 'applies') &&
    finalAnswer.pathways.some((r) => r.id === 'W2' && r.state === 'applies'),
  JSON.stringify({ rows: finalAnswer?.rows, pathways: finalAnswer?.pathways })
);
const { readPhoebeAnswer: readHers } = await import('@waterbots/phoebe');
expect(
  'read on the console as the relay marked it, the shown answer is final and never asks again',
  readHers(finalAnswer, { sheet: { rows: {}, sorts: {} }, gsClass: '', reread: finalAnswer.reread === true, messages: ['A borehole for a village.'] })?.askAgain === undefined,
  'the console would ask again'
);

server.close();
unlinkSync(join(apiOut, 'node_modules'));
if (saved.key === undefined) delete process.env.ANTHROPIC_API_KEY;
else process.env.ANTHROPIC_API_KEY = saved.key;
if (saved.base === undefined) delete process.env.ANTHROPIC_BASE_URL;
else process.env.ANTHROPIC_BASE_URL = saved.base;

/* THE "DOES THIS APPLY" ROWS (Phoebe 0.10.6, the coach's walk of 11 Dec): a "Met" she writes on W1 or W2 is saved as "Applies", so the
   section's badge reads with its rows and the count of criteria met leaves those rows out. The site draws her worksheet as it comes. */
{
  const her = await import('@waterbots/phoebe');
  const said = readHers(
    { reply: 'It applies.', answers: [], closes: [], showTool: false, learnMore: [], cited: [], pathways: [], sorts: [], focus: null, asking: null, heard: [], context: [], handBack: false,
      rows: [['W1', 'met'], ['W2', 'met'], ['1', 'met'], ['2', 'met']].map(([id, state]) => ({ pack: 'vwba-2.0', id, state, because: 'From the visitor.' })) },
    { asked: 'What does it do?', messages: ['A borehole for a village.'], sheet: { rows: {}, sorts: {} }, gsClass: '' }
  );
  const worked = her.applyUpdates({ rows: {}, sorts: {} }, { rows: said.rows, pathways: said.pathways, sorts: said.sorts });
  const context = her.contextFor(worked, 'vwba-2.0', '');
  const states = Object.fromEntries(Object.entries(worked.rows['vwba-2.0'] ?? {}).map(([id, row]) => [id, row.state]));
  expect(
    'a "Met" on a "does this apply" row is saved as "Applies", so the water badge reads "applies" and the count is of criteria only',
    states.W1 === 'applies' && states.W2 === 'applies' && her.pathwayState(worked, 'vwba-2.0', context) === 'applies' &&
      her.eligibilityProgress(worked, [{ pack: 'vwba-2.0', context }])[0].met === 2,
    JSON.stringify(states)
  );
}

/* ------------------------------------------------------------------------- */

rmSync(apiOut, { recursive: true, force: true });

console.log('');
if (problems.length) {
  console.log(`FAILED — ${problems.length} of ${checks} checks did not hold.\n`);
  for (const p of problems) console.log(`  · ${p}`);
  console.log('');
  process.exit(1);
}
console.log(`PASSED — ${checks} checks on Phoebe's machinery.\n`);
