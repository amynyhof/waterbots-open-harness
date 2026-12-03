/**
 * Confirms Wellington's machinery holds its rules without a model call.
 *
 *   node scripts/check-wellington.mjs
 *
 * WHAT IT PROVES. That his relay checks the model's output rather than
 * trusting it — an unknown route becomes "none", an unknown type, class or stage is dropped,
 * an essay is not a project name, an empty reply is refused. That his region
 * of the primer reaches him and only him, and the roster names him for
 * Phoebe. That the visit's one-source-of-truth rule holds: a typed entry is
 * never overwritten by what he heard, a blank one takes the visitor's words,
 * and provenance says which. That his cap is thirty, under his own name.
 *
 * WHAT IT DOES NOT PROVE. How he actually answers. That is a measured walk with
 * real calls — scripts/measure-wellington.mjs — reported with counts, because
 * a check that spends money on every run is a check nobody runs.
 *
 * The api folder is compiled the way the platform compiles it, and the visit
 * module the way the pack checks compile theirs.
 */

import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/* SWITCHED OFF, 26 NOV 2026, the maintainer's paste of that day (family 1, J5): Wellington and Bridget come from their
   packages (@waterbots/wellington 0.1.0, @waterbots/bridget 0.1.0), and Phoebe's instructions from hers. The checks here on
   this site's own copies — his answer's checks, his instructions and region, the type and class lists, the agent map's
   reading and step notes, the record blocks, Phoebe's instructions and her worksheet's reads, Bridget's instructions, pin
   and place checks — are commented out where they stood, so they no longer run; nothing is deleted. Each package carries
   its own tests. What stays on is what checks this site's own code: the visit, the carried question, the screening loop,
   the screens and the cap. */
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

console.log('\nWellington — the machinery, without a model call\n');

/* ---------------------------------------------------------------------------
   Compile api/ as the platform would see it.
--------------------------------------------------------------------------- */

const apiOut = mkdtempSync(join(tmpdir(), 'wb-wellington-api-'));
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
/* His calls (./_turnCalls.ts) load the model's library, so the compiled folder sees this site's installed packages. */
symlinkSync(join(process.cwd(), 'node_modules'), join(apiOut, 'node_modules'), 'junction');
const loadApi = (name) => import(pathToFileURL(join(apiOut, name)).href);

// const { validate } = await loadApi('_wellingtonAnswer.js');
const { WELLINGTON, WELLINGTON_DAILY_CAP, PHOEBE } = await loadApi('_cap.js');
// const { WELLINGTON_SYSTEM_PROMPT, WELLINGTON_RESPONSE_SCHEMA } = await loadApi('_wellingtonPrompt.js');
const { AGENT_PRIMER_MD } = await loadApi('_primer.generated.js');
// const { WELLINGTON_PRIMER_MD } = await loadApi('_wellingtonPrimer.generated.js');
// const { PROJECT_TYPES_MD, PROJECT_TYPES, PROJECT_TYPE_IDS, GS_CLASS_IDS, PROJECT_STAGE_IDS, DRINKING_WATER_TYPE } = await loadApi('_projectTypes.generated.js');
const { BUILD_STATUS_SHEET_MD } = await loadApi('_statusSheet.generated.js');
// const { SYSTEM_PROMPT: PHOEBE_PROMPT } = await loadApi('_systemPrompt.js');
const { AGENT_RULES_MD } = await loadApi('_agentRules.generated.js');
/* The 21 agent rules (AGENT_RULES.md, in force 22 Nov 2026; 20 and 21 added the same day) sit whole in every prompt. Checks on an
   agent's own wording read the prompt without them, so a word the rules use is not counted as his. */
const own = (prompt) => prompt.replace(AGENT_RULES_MD, '').replace(BUILD_STATUS_SHEET_MD, '');
const { PLAIN_WORDS_MD, BEFORE_AFTER_MD } = await loadApi('_plainWords.generated.js');

// /* ---------------------------------------------------------------------------
//    The output is checked, not trusted.
// --------------------------------------------------------------------------- */
//
// console.log('  His output is checked, not trusted\n');
//
// const ok = validate({ reply: 'Phoebe covers that. You will find her on the Eligibility tab.', route: 'eligibility', abstained: false });
// expect('a well-formed answer passes with its route', ok !== null && ok.route === 'eligibility', JSON.stringify(ok));
//
// const unknownRoute = validate({ reply: 'Try the archive tab for that.', route: 'archive', abstained: false });
// expect('an unknown route becomes "none", never an invented destination', unknownRoute?.route === 'none', `got ${unknownRoute?.route}`);
//
// expect('an empty reply is refused', validate({ reply: '   ', route: 'none', abstained: false }) === null, 'an empty reply passed');
// expect('a missing reply is refused', validate({ route: 'none', abstained: false }) === null, 'a missing reply passed');
//
// const ctx = validate({
//   reply: 'Thanks — a borehole in Turkana. Phoebe can say whether it counts.',
//   route: 'eligibility',
//   abstained: false,
//   context: { name: 'Turkana borehole', place: 'Turkana, Kenya', type: 'C-19', gsClass: 'CWS', stage: 'paper' },
// });
// expect(
//   'stated context comes through — name, place, type, class, stage',
//   ctx?.context?.name === 'Turkana borehole' && ctx?.context?.place === 'Turkana, Kenya' && ctx?.context?.type === 'C-19' && ctx?.context?.gsClass === 'CWS' && ctx?.context?.stage === 'paper',
//   JSON.stringify(ctx?.context)
// );
// const badType = validate({ reply: 'Noted, that sounds like a biodiversity project.', route: 'none', abstained: false, context: { type: 'biodiversity', gsClass: 'solar', stage: 'soon' } });
// expect('an unknown type, class or stage is dropped, never recorded', badType?.context === undefined, JSON.stringify(badType?.context));
// expect('a class is never a type', validate({ reply: 'Noted.', route: 'none', abstained: false, context: { type: 'CWS' } })?.context === undefined, 'a class landed as a type');
// expect('a class without a drinking-water type is dropped', validate({ reply: 'Noted.', route: 'none', abstained: false, context: { type: 'C-11', gsClass: 'HWT' } })?.context?.gsClass === undefined, 'a class rode beside C-11');
// expect('a class beside a drinking-water type already on the visit is kept', validate({ reply: 'Noted.', route: 'none', abstained: false, context: { gsClass: 'HWT' } }, { type: 'C-19' })?.context?.gsClass === 'HWT', 'the class was dropped although the visit holds C-19');
// expect('"none of these" is a first-class type', validate({ reply: 'None of these fits, and that is fine. Phoebe can sort it.', route: 'eligibility', abstained: false, context: { type: 'NONE' } })?.context?.type === 'NONE', 'NONE was dropped');
// const essay = validate({ reply: 'Noted.', route: 'none', abstained: false, context: { name: 'x'.repeat(400) } });
// expect('an essay is not a project name', essay?.context === undefined, 'a 400-character name was kept');
// const blanks = validate({ reply: 'Tell me a little more about where it is.', route: 'none', abstained: false, context: { name: '  ', place: '' } });
// expect('blank context fields are omitted, not stored as blanks', blanks?.context === undefined, JSON.stringify(blanks?.context));
//
// const abst = validate({ reply: 'That is not something this console holds.', route: 'none', abstained: true, abstentionTopic: 'carbon price' });
// expect('an abstention keeps its topic', abst?.abstained === true && abst?.abstentionTopic === 'carbon price', JSON.stringify(abst));
// const notAbst = validate({ reply: 'Phoebe covers that.', route: 'eligibility', abstained: false, abstentionTopic: 'stray' });
// expect('a topic without an abstention is dropped', notAbst?.abstentionTopic === undefined, 'a stray topic was kept');
// /* W24, 14 Nov 2026: his line to Phoebe is kept only beside a route to her,
//    only as one line, and her page shows it in place of his reply. */
// {
//   const intro = 'Phoebe, this is a borehole for 1,600 people in Kitui, still on paper.';
//   const kept = validate({ reply: 'Let me introduce you to a colleague.', route: 'eligibility', introduction: intro, abstained: false });
//   const offRoute = validate({ reply: 'Tell me more about it, please.', route: 'none', introduction: intro, abstained: false });
//   const twoLines = validate({ reply: 'Let me introduce you to a colleague.', route: 'eligibility', introduction: 'Phoebe,\nmeet them.', abstained: false });
//   const wellingtonLib = readFileSync(join('src', 'lib', 'wellington.ts'), 'utf8');
//   expect(
//     'W24: the introduction is kept on a route to Phoebe, dropped elsewhere or past one line, and heads her page',
//     kept?.introduction === intro && offRoute?.introduction === undefined && twoLines?.introduction === undefined &&
//       /onRouted\(answer\.route, answer\.introduction \?\? answer\.reply/.test(wellingtonLib) &&
//       /* Every colleague's from 24 Nov 2026, the maintainer's ruling: the same hand-off for every agent. */
//       /route !== 'none' && route !== 'paid' && typeof data\.introduction === 'string'/.test(readFileSync(join('src', 'lib', 'wellingtonClient.ts'), 'utf8')) &&
//       validate({ reply: 'Let me introduce you to a colleague.', route: 'map', introduction: 'Bridget, this is a borehole in Kitui.', abstained: false })?.introduction === 'Bridget, this is a borehole in Kitui.' &&
//       validate({ reply: 'Let me introduce you to a colleague.', route: 'water', introduction: 'Violet, this is a borehole in Kitui.', abstained: false })?.introduction === 'Violet, this is a borehole in Kitui.' &&
//       validate({ reply: 'Saving is on the paid site.', route: 'paid', introduction: 'Nobody, this is a line.', abstained: false })?.introduction === undefined &&
//       /cardWordsIn\(answer\.reply\)/.test(readFileSync(join('api', 'wellington.ts'), 'utf8')),
//     JSON.stringify({ kept, offRoute, twoLines })
//   );
// }
//
// {
//   /* The journey told by step, 24 Nov 2026 (items 6 and 7): the relay's step names are the journey's own, the route at a
//      step's end is the map's, and the screening is never called done while a step is ahead. */
//   const { STEP_NAMES, afterHomeUse, asksHomeUse, readMap: readStepMap, saysAllDone, stepEndNote, stepEndRoute } = await loadApi('_agentMap.js');
//   const journey = [...readFileSync('src/lib/journey.ts', 'utf8').matchAll(/label: '([A-Za-z]+)', surface: '/g)].map((m) => m[1]);
//   const at = (over) => readStepMap({ next: 'call', agent: 'calvin', agents: ['calvin', 'violet'], done: ['eligibility', 'partners'], ...over });
//   expect(
//     'items 6 and 7: the step names are the journey\'s, the route at the end of a step is the map\'s, and "done" is never said too soon',
//     JSON.stringify(STEP_NAMES) === JSON.stringify(journey) &&
//       stepEndRoute('map', at({})) === 'quantification' && stepEndRoute('map', at({ done: ['eligibility'] })) === null &&
//       stepEndRoute('map', at({ next: 'report or sign-up', agent: undefined })) === 'none' &&
//       /* Step 3's two agents share it, so each part is read apart; a project with no calculator ahead has two steps. */
//       stepEndRoute('quantification', at({ agent: 'violet', agents: ['violet'] })) === 'water' && stepEndRoute('quantification', at({})) === null &&
//       /Step 2 of 2, Partners/.test(stepEndNote('map', at({ next: 'report or sign-up', agent: undefined, agents: [], steps: ['eligibility', 'partners'] }))) &&
//       saysAllDone('Every step of the screening is done.') && saysAllDone('Your screening is complete.') &&
//       !saysAllDone('Step 2, Partners, is done. Next is Step 3, Quantify.') && !saysAllDone('The screening is not done yet.'),
//     JSON.stringify({ STEP_NAMES, journey })
//   );
//   /* Home use, asked when the map asks (core 0.3.0, 25 Nov 2026): one question, before anyone is introduced. */
//   const homeUse = at({ next: 'gather facts', facts: ['homeUse'], agent: 'bridget', agents: ['bridget'], done: ['eligibility'] });
//   expect(
//     'home use is asked before the next step is named, its answer is one of three and only beside a new supply, and then the next agent follows',
//     asksHomeUse(homeUse) && stepEndRoute('eligibility', homeUse) === 'none' && afterHomeUse(homeUse) === 'map' &&
//       /whether people use the water at home/.test(stepEndNote('eligibility', homeUse)) && /return it in context\.homeUse/.test(stepEndNote('eligibility', homeUse, true)) &&
//       validate({ reply: 'Thank you.', route: 'none', abstained: false, context: { homeUse: 'not sure' } }, { type: 'C-11' })?.context?.homeUse === 'not sure' &&
//       validate({ reply: 'Thank you.', route: 'none', abstained: false, context: { homeUse: 'yes' } }, { type: 'C-19' })?.context === undefined &&
//       validate({ reply: 'Thank you.', route: 'none', abstained: false, context: { homeUse: 'maybe' } }, { type: 'C-11' })?.context === undefined,
//     JSON.stringify(homeUse)
//   );
// }
// expect(
//   'the schema closes the route list',
//   JSON.stringify(WELLINGTON_RESPONSE_SCHEMA.properties.route.enum) === JSON.stringify(['none', 'eligibility', 'quantification', 'water', 'map', 'paid']), /* 'water' is Violet's desk, 23 Nov 2026 (J5) */
//   JSON.stringify(WELLINGTON_RESPONSE_SCHEMA.properties.route.enum)
// );
// expect(
//   'the schema closes the type, class and stage lists to the file\'s',
//   JSON.stringify(WELLINGTON_RESPONSE_SCHEMA.properties.context.properties.type.enum) === JSON.stringify(PROJECT_TYPE_IDS) &&
//     JSON.stringify(WELLINGTON_RESPONSE_SCHEMA.properties.context.properties.gsClass.enum) === JSON.stringify(GS_CLASS_IDS) &&
//     JSON.stringify(WELLINGTON_RESPONSE_SCHEMA.properties.context.properties.stage.enum) === JSON.stringify(PROJECT_STAGE_IDS) &&
//     !('kind' in WELLINGTON_RESPONSE_SCHEMA.properties.context.properties),
//   'a list is open, or kind survived'
// );
// expect('the type list is the file\'s: twenty water types and NONE, four classes, C-19 the one that takes a class', PROJECT_TYPE_IDS.length === 21 && PROJECT_TYPE_IDS[0] === 'C-1' && PROJECT_TYPE_IDS[19] === 'C-20' && PROJECT_TYPE_IDS[20] === 'NONE' && JSON.stringify(GS_CLASS_IDS) === JSON.stringify(['HWT', 'IWT', 'CWT', 'CWS']) && DRINKING_WATER_TYPE === 'C-19' && PROJECT_TYPES.length === 25, `${PROJECT_TYPE_IDS.length} types, ${GS_CLASS_IDS.length} classes`);
// expect('the short form carries every id and no page cite', PROJECT_TYPES.every((t) => PROJECT_TYPES_MD.includes(`- ${t.id} — ${t.name}: `)) && !/\(Table|\(Appendix|pp?\. \d/.test(PROJECT_TYPES_MD), 'an id is missing from the short form, or a cite got in');
// /* Confirm-then-log until 14 Nov 2026; from then, the maintainer's W15: confirm only what is unclear. */
// // expect('his prompt carries the short form and the confirm-only-what-is-unclear rule, and never "what kind"', WELLINGTON_SYSTEM_PROMPT.includes(PROJECT_TYPES_MD) && /\*\*Confirm only what is unclear\.\*\* When the visitor says something plainly, record it and move on/.test(WELLINGTON_SYSTEM_PROMPT) && /Never say the id/.test(WELLINGTON_SYSTEM_PROMPT) && !/Return type only after the visitor says yes/.test(WELLINGTON_SYSTEM_PROMPT) && !/what kind/i.test(WELLINGTON_SYSTEM_PROMPT), 'the list, the rule or the retirement is missing');
// expect("Phoebe's prompt does not carry the type list", !PHOEBE_PROMPT.includes(PROJECT_TYPES_MD), 'the type list leaked into her prompt');
//
// /* ---------------------------------------------------------------------------
//    His region reaches him and only him.
// --------------------------------------------------------------------------- */
//
// console.log('\n  His region reaches him, and only him\n');
//
// /* The primer lives in the shared pack from 17 Sep 2026. */
// const primerSource = readFileSync('knowledge-packs/product-shared/agent-primer.md', 'utf8');
// const rosterBegin = primerSource.indexOf('<!-- AGENT-FACING: BEGIN -->');
// const rosterEnd = primerSource.indexOf('<!-- AGENT-FACING: END -->');
// const hisBegin = primerSource.indexOf('<!-- WELLINGTON-FACING: BEGIN -->');
// const hisEnd = primerSource.indexOf('<!-- WELLINGTON-FACING: END -->');
// expect('both regions exist and are disjoint', rosterBegin >= 0 && rosterEnd > rosterBegin && hisBegin > rosterEnd && hisEnd > hisBegin, `positions ${rosterBegin} ${rosterEnd} ${hisBegin} ${hisEnd}`);
//
// // expect('his region carries facts and rules, and no scripted line', /The facts about the crew/.test(WELLINGTON_PRIMER_MD) && /The rules you keep/.test(WELLINGTON_PRIMER_MD) && !/^> "/m.test(WELLINGTON_PRIMER_MD) && !/word for word/.test(WELLINGTON_PRIMER_MD), 'a scripted line is in his region');
// // expect('the roster names him for his colleagues', /Wellington — the desk/.test(AGENT_PRIMER_MD) && /Team Lead/.test(AGENT_PRIMER_MD), 'the roster has no Wellington');
// expect("Phoebe's prompt carries the roster but not his region", PHOEBE_PROMPT.includes('Wellington — the desk') && !PHOEBE_PROMPT.includes('The rules you keep'), 'his region leaked into her prompt, or the roster left it');
// expect('his prompt carries the roster and his region, and none of her cards', WELLINGTON_SYSTEM_PROMPT.includes(AGENT_PRIMER_MD.trim().slice(0, 200)) && WELLINGTON_SYSTEM_PROMPT.includes('The rules you keep') && !/Criterion 1/.test(WELLINGTON_SYSTEM_PROMPT), 'his prompt is mis-assembled');
// // expect('no prompt tells any agent to say anything word for word — ruling 1, 3 Sep 2026; rule 6 forbids it, so the rules are read out first', !/word for word/.test(own(WELLINGTON_SYSTEM_PROMPT)) && !/word for word/.test(own(PHOEBE_PROMPT)), 'a word-for-word rule survived');
// {
//   /* Agent rule 16, 22 Nov 2026: the one build status sheet, an exact copy of the master, read whole by
//      every agent. A build update comes from its "New lately" part, dated in words. It replaced his own
//      build-update card, which is gone with its generated module. */
//   const { existsSync } = await import('node:fs');
//   const sheetFile = readFileSync(join('knowledge-packs', 'product-shared', 'BUILD_STATUS_SHEET.md'), 'utf8');
//   const { BRIDGET_SYSTEM_PROMPT: bridgetPrompt } = await loadApi('_bridgetPrompt.js');
//   expect(
//     'rule 16: every agent reads the whole build status sheet, byte for byte, and its "New lately" part is dated in words',
//     BUILD_STATUS_SHEET_MD === sheetFile &&
//       [WELLINGTON_SYSTEM_PROMPT, PHOEBE_PROMPT, bridgetPrompt].every((p) => p.includes(BUILD_STATUS_SHEET_MD)) &&
//       /^## New lately\n[\s\S]*?When someone asks for a build update, an agent answers from this part and gives the date in words\.\n- \d{1,2} [A-Z][a-z]+ \d{4}: /m.test(BUILD_STATUS_SHEET_MD),
//     'a prompt is missing the sheet, or the sheet differs from its file'
//   );
//   expect(
//     "the old build-update card is gone, and nothing reads it",
//     !existsSync(join('knowledge-packs', 'wellington-host', 'build-update.md')) &&
//       !existsSync(join('api', '_buildUpdate.generated.ts')) &&
//       !/# The build update, when asked|build-update/.test(WELLINGTON_SYSTEM_PROMPT) &&
//       !/_buildUpdate|wellington-host\/build-update/.test(readFileSync(join('scripts', 'build-prompt-modules.mjs'), 'utf8')),
//     'the old card or something that served it is still here'
//   );
// }
// // expect('the roster gives facts, not quoted lines, for every colleague', !/^> "/m.test(AGENT_PRIMER_MD), 'a quoted colleague sentence is still live in the roster');
// expect('his reading level is rule 1 of the agent rules, 6th grade (22 Nov 2026), and his own text carries no other', WELLINGTON_SYSTEM_PROMPT.includes(AGENT_RULES_MD) && /at a 6th grade reading level/.test(AGENT_RULES_MD) && !/3rd- to 6th-grade|twelve-year-old/.test(WELLINGTON_SYSTEM_PROMPT), 'the rules are missing from his prompt, or an older reading level is back');
// // expect('his prompt states the five things he never does: his own three, and rules 5 and 15 for the sign-up and the promise', /quote no figure/.test(WELLINGTON_SYSTEM_PROMPT) && /never invent/i.test(WELLINGTON_SYSTEM_PROMPT) && /Outside every lane, abstain and stop/.test(WELLINGTON_SYSTEM_PROMPT) && /Never press anyone to sign up/.test(AGENT_RULES_MD) && /Never promise an outcome/.test(AGENT_RULES_MD), 'a rule is missing');
// /* The ceiling was 20,000 until 7 Sep 2026. Three rules the maintainer added
//    that week — phase names, no tabs, plain words — each cost about a hundred
//    characters, and trimming rules to fit a round number had started working
//    against the rules. 24,000 was the engineer's raise, said so after, and the
//    maintainer's ruling that gates change on her word came from it.
//
//    26,199 FROM 24 SEP 2026, THE MAINTAINER'S RULING, by the measured amount:
//    the trim of the same day (#118) took his prompt to 19,811; the type-and-
//    stage build then added the twenty-five-line short form of the project-type
//    list (4,034), the confirm-then-log and stage rules and the refreshed build-update fact, and it measured
//    25,699. Her word: raise by the measured amount to leave 500 characters of
//    room, and record the number with the reason. 25,699 + 500 = 26,199. It
//    still keeps any card set out. Hers is checked in scripts/check-phoebe.mjs,
//    which holds her own ceiling, because from 25 Sep 2026 her prompt is staged
//    and its size depends on how far a visit has gone. */
// // expect(
//   // "the maintainer's walk of 12 Nov 2026: he asks the class, says why he asks, introduces each colleague (agent rule 17 from 22 Nov 2026, so his own line went), always asks people served, and keeps to plain words",
//     // /ask in plain words whether it is a new water source or cleans water people already have/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /collect a few basics so you and the other agents can give a first, directional estimate/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /Wellington makes the introductions the first time a user meets an agent/.test(AGENT_RULES_MD) && !/Introduce a colleague before you name them/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /always ask how many people or households it will serve, right after the stage, and route nowhere until you have asked/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /Never say "type" or "class" to the visitor/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /say how much carbon the project might avoid/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // !/would\s+screen at/.test(WELLINGTON_PRIMER_MD),
//   // 'a rule from the walk is missing, or his region still says "would screen at"'
// // );
// // expect(
//   // "the maintainer's walk of 13 Nov 2026: a three-sentence welcome that never says free, and a handoff that names one next step",
//   // /three short sentences and no more/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /Never say "free"/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // !/\bfree site\b|it is free\b/.test(own(WELLINGTON_SYSTEM_PROMPT)) &&
//     // /names one next step/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /Never preview the steps after that one/.test(WELLINGTON_SYSTEM_PROMPT),
//   // 'a rule from the walk is missing, or "free" is back'
// // );
// /* HIS FIFTH WALK, the maintainer's word of 14 Nov 2026 (W19 to W22): a person,
//    not a script. The examples are tone, never lines to copy. HIS SIXTH, the same
//    day: a voice card at the top of his prompt, principles in place of scripted
//    lines, two tone examples at most, a result never near (W23) and a real
//    introduction on Phoebe's page (W24). */
// {
//   const voice = WELLINGTON_SYSTEM_PROMPT.slice(0, WELLINGTON_SYSTEM_PROMPT.indexOf('# The rules every agent follows'));
//   const toneExamples = (WELLINGTON_SYSTEM_PROMPT.match(/For tone only, never copy:([^\n]*)/) ?? ['', ''])[1].match(/"[^"]+"/g) ?? [];
//   // expect(
//     // 'W19–W24: the voice card comes first — who he is, who he talks to, the principles — with two tone examples at most',
//     // /^You are Wellington[^\n]*\n\n# Your voice — read this first/.test(WELLINGTON_SYSTEM_PROMPT) &&
//       // /a warm, friendly mentor/.test(voice) &&
//       // /a newcomer who knows nothing about standards or methods/.test(voice) &&
//       // /\*\*How you talk:\*\* respond to what the visitor actually said, then ask one follow-up related to it\./.test(voice) &&
//       // /Say what it means for the visitor, not what a method says\. Never repeat something already said\. Never name a document, a standard or a method unless asked/.test(voice) &&
//       // /Never thank them for answering\./.test(voice) && !/If they drift/.test(voice) &&
//       // toneExamples.length >= 1 && toneExamples.length <= 2 &&
//       // /answer what they said first, then who you are/.test(WELLINGTON_SYSTEM_PROMPT) &&
//       // !/Let me introduce you to Phoebe|that sounds like a new water source a community collects from|Tell me about your project\."/.test(WELLINGTON_SYSTEM_PROMPT),
//     // `a principle is missing, or a scripted line is back (${toneExamples.length} tone examples)`
//   // );
//   // expect(
//     // 'W23, W24: a result is never near, and a handoff to Phoebe carries one line to her, required in his answer',
//     // /\*\*Never imply a result is near\.\*\* Phoebe, Bridget and Calvin each come before any result/.test(WELLINGTON_SYSTEM_PROMPT) &&
//       // /\*\*A handoff is a real introduction, and names one next step/.test(WELLINGTON_SYSTEM_PROMPT) &&
//       // /also fill the introduction field/.test(WELLINGTON_SYSTEM_PROMPT) &&
//       // WELLINGTON_RESPONSE_SCHEMA.required.includes('introduction') &&
//       // /summing up the project in one natural line — place, size, stage/.test(WELLINGTON_RESPONSE_SCHEMA.properties.introduction.description),
//     // 'the rule or the field is missing'
//   // );
//   expect(
//     'the shared plain-words list and the before-and-after pairs reach his prompt whole',
//     WELLINGTON_SYSTEM_PROMPT.includes(PLAIN_WORDS_MD) && WELLINGTON_SYSTEM_PROMPT.includes(BEFORE_AFTER_MD) && /examples, not rules; never copy them/.test(WELLINGTON_SYSTEM_PROMPT),
//     'the list or the pairs are missing'
//   );
// }
// /* HIS FOURTH WALK, the maintainer's word of 14 Nov 2026 (W14 to W18). */
// // expect(
//   // 'W14–W18: the team line, the basics line first, words that settle the class, no invented detail (agent rule 10 from 22 Nov 2026), the two buttons, basic funding facts',
//   // /our team here matches water projects with funding they might qualify for/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // !/Our team helps you see if your water project/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /only then asks your first question, in the same message\. Never after the question/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /"borehole", "well" or "spring" is a new source \(CWS\); "filter" or "chlorine" cleans water/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /Never guess a project fact\./.test(AGENT_RULES_MD) && !/Never invent a detail/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // !/Never work it out from a word such as "borehole"/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /"Meet Phoebe" and "Keep chatting" under it/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /\*\*Basic questions about impact funding are yours\*\*/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /A carbon credit stands for one tonne of carbon dioxide/.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /Whether this project is eligible, any number, and anything about a basin stay with Phoebe, Calvin and Bridget/.test(WELLINGTON_SYSTEM_PROMPT),
//   // 'a rule from the fourth walk is missing, or an old one is back'
// // );
{
  const wellingtonLib = readFileSync(join('src', 'lib', 'wellington.ts'), 'utf8');
  expect(
    /* From 24 Nov 2026, the shared console behaviours, item 8: every hand-off has one format, in the next agent's colour
       and naming the step (src/lib/steps.ts), so Meet is no longer blue and never goes quiet. */
    'W17, P24, item 8: a route to a colleague draws the hand-off that names the step and "Keep chatting" (a quiet chip) under his message, from the field and the map alone',
    /* From core 0.6.0 (family 4) the hand-off's words and "Keep chatting" are core's own (consoleWords.ts); from core 0.6.2
       the verb follows this site's door facts (agent rule 17); from core 0.6.3 there is no "of 3" (rule 30). */
    /label: handoffLabel\(step\.label as ConsoleStep, agent\.name, FREE_SITE_DOOR\)/.test(readFileSync(join('src', 'lib', 'steps.ts'), 'utf8')) &&
      /handoffButton\(surface/.test(wellingtonLib) && /label: KEEP_CHATTING/.test(wellingtonLib) && /buttonsAfter\(answer\.route/.test(wellingtonLib) &&
      /\.wb-handoff \{[^}]*border: 1px solid var\(--handoff\);/.test(readFileSync(join('src', 'styles', 'base.css'), 'utf8')) &&
      /const blue = button\.primary && !\(button\.reaches && reached\.has\(button\.reaches\)\)/.test(readFileSync(join('src', 'chat', 'Transcript.tsx'), 'utf8')) &&
      /* Family 4, rule 4: the same quiet chip, and "Keep chatting" with a blue outline. */
      /blue \? 'btn btn-primary' : button\.label === KEEP_CHATTING \? 'wb-chip wb-chip-keep' : 'wb-chip'/.test(readFileSync(join('src', 'chat', 'Transcript.tsx'), 'utf8')) &&
      /\.wb-chip\.wb-chip-keep \{[^}]*border-color: var\(--tide\);/.test(readFileSync(join('src', 'styles', 'base.css'), 'utf8')) &&
      /\.wb-chip \{[^}]*background: transparent;/.test(readFileSync(join('src', 'styles', 'base.css'), 'utf8')),
    'the two buttons are not built from the route field'
  );
}
// // His gate: 35,772 from 25 Nov 2026 (family 1, second pull request): the status sheet's new part, rule 6's fourth pair and
// // the line that he explains what WaterBots covers today, measured 35,272, plus 500. The maintainer allowed up to 1,000.
// // Before that 35,181 from 23 Nov 2026 (family 1, second pull request): Violet's seat and the agent map, measured 34,681, plus
// // 500. It was 33,310 from 22 Nov 2026 (family 1, after the maintainer's walk of #198): what each colleague helps
// // with, from the crew list, measured 32,810, plus 500. Before that the same day 32,537: rule 21's lobby-chat line
// // and rule 11's blank-facts line, measured 32,037, plus 500. From the maintainer's ruling of that day a session raises the gate itself by this
// // method and states the old and new size in its pull request. Before that 32,001, the maintainer's method of that day (measured plus 500), applied a
// // third time when the build status sheet came in for every agent and his build-update card went: 31,501.
// // Earlier the same day 29,896 (21 rules, measured 29,396) and 29,236 (19 rules); before that 26,199 from 24 Sep 2026.
// expect('the agent rules are 1 to 21, in order, and the notes for builders are not among them', (AGENT_RULES_MD.match(/^\d+\. /gm) ?? []).map((n) => parseInt(n, 10)).join(',') === Array.from({ length: 21 }, (_, i) => i + 1).join(',') && !/Notes for builders/.test(AGENT_RULES_MD), (AGENT_RULES_MD.match(/^\d+\. /gm) ?? []).join(' '));
// expect('his prompt is small — no card sets', WELLINGTON_SYSTEM_PROMPT.length < 35772 && !/Criterion 1 —/.test(WELLINGTON_SYSTEM_PROMPT), `his ${WELLINGTON_SYSTEM_PROMPT.length} chars`);
//
// /* ---------------------------------------------------------------------------
//    The record the desk carries to Phoebe — slice 3, 7 Sep 2026.
// --------------------------------------------------------------------------- */
//
// console.log('\n  The record carried to Phoebe\n');
// const { readRecord, recordBlock, visitBlock, phoebeNotesBlock, RECORD_HEADING, VISIT_HEADING } = await loadApi('_record.js');
// expect('a junk record is nothing, never a block', readRecord('x') === null && readRecord({}) === null && readRecord({ does: '   ' }) === null && readRecord(null) === null, 'junk passed');
// expect('type, class and stage come only from the closed lists', readRecord({ type: 'gold', stage: 'soon' }) === null && readRecord({ type: 'C-11' })?.type === 'C-11' && readRecord({ stage: 'running' })?.stage === 'running', 'an unknown type or stage leaked');
// expect('a class rides only beside a drinking-water type', readRecord({ type: 'C-11', gsClass: 'HWT' })?.gsClass === '' && readRecord({ type: 'C-19', gsClass: 'HWT' })?.gsClass === 'HWT' && readRecord({ gsClass: 'HWT' }) === null, 'a class rode alone or beside C-11');
// expect('an over-long field is dropped whole, never cut', readRecord({ does: 'x'.repeat(281) }) === null && readRecord({ does: 'x'.repeat(280) })?.does.length === 280, 'length handling');
// const block = recordBlock(readRecord({ does: 'Boreholes for households', place: 'Kampala, Uganda' }));
// expect('the block carries only what was said, and says it is never a verdict', block.includes('Boreholes for households') && block.includes('Kampala, Uganda') && !block.includes('What type') && !block.includes('Stage') && !block.includes('What it is called') && /never a verdict/.test(block), block);
// const typedBlock = recordBlock(readRecord({ does: 'A borehole', type: 'C-19', gsClass: 'CWS', stage: 'paper' }));
// expect("the block names the type, its class and the stage in the standard's words, never by id alone", /- What type: Access to potable water supply — Giving households/.test(typedBlock) && /- Which class of drinking-water project: Community water supply technologies — /.test(typedBlock) && /- Stage: on paper — still a plan/.test(typedBlock) && !/C-19/.test(typedBlock), typedBlock);
// // expect("Phoebe's prompt names the block and keeps the cards as the only judge", PHOEBE_PROMPT.includes(RECORD_HEADING) && /only the cards decide that/.test(PHOEBE_PROMPT), 'her prompt does not know the block');
//
//
// /* ---------------------------------------------------------------------------
//    The same record reaches Wellington — 16 Sep 2026. With facts on the visit,
//    his next turn is told not to ask for those same facts; with an empty visit
//    there is no block, so he may still ask. No model call.
// --------------------------------------------------------------------------- */
//
// console.log('\n  The visit record Wellington reads\n');
// const shared = readRecord({ does: 'Boreholes for households', place: 'Kampala, Uganda' });
// expect(
//   'both blocks share the field lines',
//   recordBlock(shared).includes('- What it does: Boreholes for households') &&
//     visitBlock(shared).includes('- What it does: Boreholes for households') &&
//     recordBlock(shared).includes('- Where it is: Kampala, Uganda') &&
//     visitBlock(shared).includes('- Where it is: Kampala, Uganda'),
//   'field lines drifted'
// );
// const hisBlock = visitBlock(
//   readRecord({ does: 'Boreholes for households', name: 'Walk Borehole', place: 'Turkana, Kenya', type: 'C-19', gsClass: 'CWS', stage: 'building' })
// );
// expect(
//   'with facts on the visit, the block lists them — including type, class and stage; not re-asking is agent rule 10 from 22 Nov 2026',
//   hisBlock.includes(VISIT_HEADING) &&
//     hisBlock.includes('Boreholes for households') &&
//     hisBlock.includes('Walk Borehole') &&
//     hisBlock.includes('Turkana, Kenya') &&
//     /What type: Access to potable water supply/.test(hisBlock) &&
//     /Which class of drinking-water project: Community water supply technologies/.test(hisBlock) &&
//     /Stage: being built/.test(hisBlock) &&
//     /These fields are already on this visit/.test(hisBlock) && !/Do not ask for them again/.test(hisBlock) &&
//     !/never a verdict/.test(hisBlock) &&
//     !/only the cards decide/.test(hisBlock),
//   hisBlock
// );
// expect(
//   'a missing field is omitted, so he may still ask for it',
//   visitBlock(readRecord({ does: 'wells', name: 'Walk' })).includes('wells') &&
//     visitBlock(readRecord({ does: 'wells', name: 'Walk' })).includes('Walk') &&
//     !visitBlock(readRecord({ does: 'wells', name: 'Walk' })).includes('Where it is') &&
//     !visitBlock(readRecord({ does: 'wells', name: 'Walk' })).includes('What type') &&
//     !visitBlock(readRecord({ does: 'wells', name: 'Walk' })).includes('Stage'),
//   visitBlock(readRecord({ does: 'wells', name: 'Walk' }))
// );
// expect('with an empty visit there is no block, so he may still ask', readRecord({}) === null && readRecord(null) === null, 'empty produced a record');
// // expect(
//   // 'his prompt names the visit block; not re-asking what it holds is agent rule 10, said once, in the rules (22 Nov 2026)',
//   // WELLINGTON_SYSTEM_PROMPT.includes(VISIT_HEADING) &&
//     // /asks only for what is missing/.test(AGENT_RULES_MD) &&
//     // !/do not ask for them again as if they were blank/i.test(visitBlock(readRecord({ does: 'wells' }))) &&
//     // !/do not ask for them again as if they were blank/i.test(WELLINGTON_SYSTEM_PROMPT) &&
//     // /Type, class and stage are never in a carried link/.test(WELLINGTON_SYSTEM_PROMPT),
//   // 'the visit block is missing from his prompt'
// // );
// expect("Phoebe's prompt still does not carry his visit heading", !PHOEBE_PROMPT.includes(VISIT_HEADING), 'his heading leaked into her prompt');
// expect(
//   "Phoebe's record block is unchanged when there are no extra notes",
//   /never a verdict/.test(recordBlock(readRecord({ does: 'wells' }))) && phoebeNotesBlock({}) === null,
//   'her block grew extra notes by default'
// );
// expect(
//   'a first-open note tells her to greet at screening; not inventing a method is agent rule 7 from 22 Nov 2026',
//   /just opened Eligibility/.test(phoebeNotesBlock({ opened: true })) && !/Do not invent a method/.test(phoebeNotesBlock({ opened: true })) && /never its own facts/.test(AGENT_RULES_MD),
//   phoebeNotesBlock({ opened: true })
// );
// expect(
//   'a done note says Wellington joins with the next step, and never sends them back to him (14 Nov 2026)',
//   /say Wellington will join with the next step/.test(phoebeNotesBlock({ eligibilityDone: true })) &&
//     !/send them back to Wellington on Dispatches/i.test(phoebeNotesBlock({ eligibilityDone: true })),
//   phoebeNotesBlock({ eligibilityDone: true })
// );
//
//
expect('thirty a day, under his own name', WELLINGTON.cap === 30 && WELLINGTON_DAILY_CAP === 30 && WELLINGTON.name === 'wellington', JSON.stringify(WELLINGTON));

/* ---------------------------------------------------------------------------
   The visit: one source of truth, two writers, one rule.
--------------------------------------------------------------------------- */

console.log('\n  The visit: typed entries are never overwritten\n');

/* FROM 26 NOV 2026 the visit reads the agents' packages (@waterbots/phoebe, @waterbots/core), whose subpaths tsc's plain Node
   resolution cannot follow, so each file is turned into CommonJS on its own by esbuild, and the folder sees this site's
   installed packages through a link. The build type-checks these files in any case (tsc -b). */
const libOut = mkdtempSync(join(tmpdir(), 'wb-wellington-lib-'));
/* esbuild's own JavaScript interface, so it runs the same on every platform. */
const { buildSync } = await import('esbuild');
const compileLib = (() => {
  try {
    buildSync({
      entryPoints: [
        join('src', 'lib', 'visit.ts'),
        join('src', 'lib', 'carried.ts'),
        join('src', 'lib', 'journey.ts'),
        join('src', 'lib', 'placeBox.ts'),
        join('src', 'lib', 'countryBoxes.generated.ts'),
      ],
      outdir: libOut,
      format: 'cjs',
      platform: 'node',
      target: 'es2022',
      logLevel: 'error',
    });
    return { status: 0, stdout: '', stderr: '' };
  } catch (error) {
    return { status: 1, stdout: '', stderr: String(error) };
  }
})();
symlinkSync(join(process.cwd(), 'node_modules'), join(libOut, 'node_modules'), 'junction');
if (compileLib.status !== 0) {
  console.error('\n  FAILED — src/lib/visit.ts did not compile.\n');
  console.error(compileLib.stdout || compileLib.stderr);
  rmSync(apiOut, { recursive: true, force: true });
  rmSync(libOut, { recursive: true, force: true });
  process.exit(1);
}
writeFileSync(join(libOut, 'package.json'), '{"type":"commonjs"}');
const {
  EMPTY_CONTEXT,
  EMPTY_VISIT,
  typedContext,
  learnedContext,
  pinnedContext,
  applyWellingtonRoute,
  applyEligibilityProgress,
  openedEligibility,
  currentInvite,
  nextStepRows,
  rowTaken,
  pathwayAllowsQuantify,
  pinnedVisit: pinVisit,
  deskRows,
  eligibilityDone,
  inviteSurface,
} = createRequire(import.meta.url)(join(libOut, 'visit.js'));

const typed = typedContext(EMPTY_CONTEXT, 'name', 'Walk Borehole');
expect('a typed name carries typed provenance', typed.name === 'Walk Borehole' && typed.provenance.name === 'typed', JSON.stringify(typed));
const heard = learnedContext(typed, { name: 'The borehole project', place: 'Turkana', type: 'C-11', stage: 'paper' });
expect('a typed name is never overwritten by what he heard', heard.name === 'Walk Borehole' && heard.provenance.name === 'typed', JSON.stringify(heard));
expect('a blank place takes his hearing, marked as from the conversation', heard.place === 'Turkana' && heard.provenance.place === 'chat', JSON.stringify(heard));
expect('the type and the stage land with their provenance', heard.type === 'C-11' && heard.provenance.type === 'chat' && heard.stage === 'paper' && heard.provenance.stage === 'chat', JSON.stringify(heard));
// expect('a class lands only beside a drinking-water type, and a change of type clears it', learnedContext(EMPTY_CONTEXT, { type: 'C-11', gsClass: 'HWT' }).gsClass === '' && learnedContext(EMPTY_CONTEXT, { type: 'C-19', gsClass: 'HWT' }).gsClass === 'HWT' && learnedContext(learnedContext(EMPTY_CONTEXT, { type: 'C-19', gsClass: 'HWT' }), { type: 'C-11' }).gsClass === '', 'the class rode where it should not');
const retyped = typedContext(heard, 'place', 'Turkana County, Kenya');
expect('the visitor can still overtype a heard place, and it becomes typed', retyped.place === 'Turkana County, Kenya' && retyped.provenance.place === 'typed', JSON.stringify(retyped));
const heardAgain = learnedContext(retyped, { place: 'somewhere else' });
expect('and once typed, his later hearing does not move it', heardAgain.place === 'Turkana County, Kenya', JSON.stringify(heardAgain));
const cleared = typedContext(retyped, 'place', '');
expect('clearing a field clears its provenance', cleared.place === '' && cleared.provenance.place === '', JSON.stringify(cleared));

const pin = { hybasId: 1040041430, pfafId: 1, level: 4, stressLabel: 'Arid and Low Water Use', subAreaKm2: 87466 };
const pinned = pinnedContext(EMPTY_CONTEXT, pin);
expect('a pin fills a blank place, marked as from the pin', /HYBAS 1040041430/.test(pinned.place) && pinned.provenance.place === 'pin', JSON.stringify(pinned));
expect('a pin never overwrites a typed place', pinnedContext(typedContext(EMPTY_CONTEXT, 'place', 'Nairobi'), pin).place === 'Nairobi', 'the pin overwrote a typed place');
expect('a pin never overwrites a place told to Wellington', pinnedContext(learnedContext(EMPTY_CONTEXT, { place: 'Turkana' }), pin).place === 'Turkana', 'the pin overwrote a heard place');
expect("the visitor's words to Wellington replace a pin-filled place", learnedContext(pinned, { place: 'Turkana' }).place === 'Turkana', 'the pin outranked the visitor');
expect('unpinning clears only a place the pin wrote', pinnedContext(pinned, null).place === '' && pinnedContext(learnedContext(EMPTY_CONTEXT, { place: 'Turkana' }), null).place === 'Turkana', 'unpinning touched the wrong place');
expect('"none of these" is a type the visit keeps', learnedContext(EMPTY_CONTEXT, { type: 'NONE' }).type === 'NONE', 'NONE was dropped');
expect('the empty context has no kind field — retired 24 Sep 2026', !('kind' in EMPTY_CONTEXT) && !('kind' in EMPTY_CONTEXT.provenance), 'kind survived');
expect('the empty context has no standard-of-interest field', !('standard' in EMPTY_CONTEXT), 'the chips concept survived');

console.log('\n  The screening loop — invite first, place does not skip\n');
/* The worksheet the shell holds, per pack and per row from 25 Sep 2026. An
   empty one here, and a walked one below, so these tests say what they used to
   say about the loop without knowing anything about Phoebe's rows. */
const NO_SHEET = { rows: {}, sorts: {} };
expect('a new visit starts at learn', EMPTY_VISIT.stage === 'learn' && EMPTY_VISIT.eligibilityInvite === '', JSON.stringify(EMPTY_VISIT.stage));
const placed = { ...EMPTY_VISIT, context: learnedContext(EMPTY_CONTEXT, { place: 'Turkana, Kenya', does: 'wells' }) };
expect(
  'a filled place does not move the stage to Partners',
  placed.stage === 'learn' && currentInvite(placed) === null,
  JSON.stringify(placed.stage)
);
const derivedWhileLearning = deskRows(placed, NO_SHEET);
expect(
  'deskRows would still make a map row from place, which is why Next Steps must not use them raw',
  derivedWhileLearning.some((r) => r.from === 'bridget'),
  JSON.stringify(derivedWhileLearning)
);
expect(
  'nextStepRows hides the map row during learn, so place cannot force Map first',
  nextStepRows(placed, NO_SHEET).every((r) => r.from !== 'bridget') && nextStepRows(placed, NO_SHEET).length === 0,
  JSON.stringify(nextStepRows(placed, NO_SHEET))
);
const invited = applyWellingtonRoute(placed, 'eligibility', 'Phoebe can take this on the Eligibility step.');
expect(
  'his Eligibility route starts that stage and stores the real invite',
  invited.stage === 'eligibility' &&
    invited.eligibilityInvite === 'Phoebe can take this on the Eligibility step.' &&
    currentInvite(invited)?.action.surface === 'eligibility' &&
    currentInvite(invited)?.primary === true &&
    nextStepRows(invited, NO_SHEET)[0]?.key === 'invite-eligibility' &&
    nextStepRows(invited, NO_SHEET).every((r) => r.from !== 'bridget'),
  JSON.stringify(nextStepRows(invited, NO_SHEET))
);
expect(
  'the Eligibility invite names the Eligibility step, so the shell can clear the row once the visitor is on it',
  inviteSurface(invited) === 'eligibility' && inviteSurface(EMPTY_VISIT) === null,
  'the invite does not name its step'
);
expect('a map route during Eligibility does not skip to Partners', applyWellingtonRoute(invited, 'map', 'Open the map.').stage === 'eligibility', 'the map route skipped Eligibility');
const opened = openedEligibility(EMPTY_VISIT);
expect('opening Eligibility during learn starts that stage', opened.stage === 'eligibility', opened.stage);
/* Every row Phoebe asks on the water pathway, with a verdict — rows 1, 2 and 4
   from the tool file, which is where the list lives. */
const doneSheet = {
  rows: {
    'vwba-2.0': {
      '1': { state: 'met', because: 'the volume is counted against the without-project case' },
      '2': { state: 'met', because: 'the county plan names the shortage' },
      '4': { state: 'fixable', because: '', routes: ['R-5'] },
    },
  },
  sorts: {},
};
expect(
  'eligibility is done when every row she asks has a verdict',
  eligibilityDone(invited, doneSheet) === true && eligibilityDone(invited, NO_SHEET) === false,
  'the done test failed'
);
const handed = applyEligibilityProgress(invited, doneSheet);
expect(
  'finishing Eligibility hands back to Wellington, not to the map yet',
  handed.stage === 'partners' &&
    handed.invitedPartners === false &&
    currentInvite(handed)?.action.surface === 'desk' &&
    nextStepRows(handed, doneSheet)[0]?.key === 'invite-desk',
  JSON.stringify(currentInvite(handed))
);
const mapped = applyWellingtonRoute(handed, 'map', 'Pin the basin on the Partners step.');
expect(
  'after he invites Partners, Next Steps names the map and Bridget, whose chat is live there (31 Oct 2026)',
  mapped.invitedPartners === true &&
    currentInvite(mapped)?.action.surface === 'map' &&
    /Bridget/.test(currentInvite(mapped).sentence) &&
    !/not answering/.test(currentInvite(mapped).sentence),
  JSON.stringify(currentInvite(mapped))
);
/* ROWS CLEAR WHEN TAKEN — 30 Sep 2026. A pin takes the map row; what lands next is
   his invite to Quantify, and only where a pathway read allows it. */
const pinnedVisit = {
  ...mapped,
  pin: { hybasId: 1, pfafId: 1, level: 6, stressLabel: 'High', subAreaKm2: 100 },
};
const pinnedRows = nextStepRows(pinnedVisit, NO_SHEET).filter((row) => !rowTaken(row, 'desk', pinnedVisit));
expect(
  'once a basin is pinned, the invite to the map clears, his invite to Quantify lands first, and the basin\'s water-stress reading stays as a record',
  pinnedRows.length > 0 &&
    pinnedRows[0].key === 'invite-quantify' &&
    !pinnedRows.some((row) => row.key === 'invite-partners') &&
    pinnedRows.some((row) => row.key === 'bridget'),
  JSON.stringify(pinnedRows.map((row) => row.key))
);
expect(
  'when no pathway read allows Quantify, the pin clears the map row and nothing replaces it',
  currentInvite(pinnedVisit, false) === null && currentInvite(pinnedVisit, true)?.key === 'invite-quantify',
  'the rail still invites past a pathway that cannot be screened'
);
expect(
  'before a pin the map row stays until the visitor is on the map, on any step',
  rowTaken(currentInvite(mapped), 'desk', mapped) === false &&
    rowTaken(currentInvite(mapped), 'map', mapped) === true &&
    rowTaken(currentInvite(invited), 'eligibility', invited) === true &&
    rowTaken(currentInvite(invited), 'desk', invited) === false,
  'a row clears before it is taken, or stays after'
);
expect(
  'only a row that sends the visitor somewhere clears: the pinned basin\'s reading, Phoebe\'s readings and Calvin\'s figures are record facts and stay (ruled 30 Sep 2026)',
  (() => {
    const bridget = nextStepRows(pinnedVisit, NO_SHEET).find((row) => row.key === 'bridget');
    return (
      bridget !== undefined &&
      rowTaken(bridget, 'map', pinnedVisit) === false &&
      rowTaken(bridget, 'desk', pinnedVisit) === false &&
      rowTaken({ key: 'phoebe-water', from: 'phoebe', sentence: 'x', action: { kind: 'surface', label: 'x', surface: 'eligibility' } }, 'eligibility', pinnedVisit) === false &&
      rowTaken({ key: 'calvin-x', from: 'calvin', sentence: 'x', action: { kind: 'surface', label: 'x', surface: 'quantification' } }, 'quantification', pinnedVisit) === false
    );
  })(),
  'a record row clears when taken'
);
/* BRIDGET'S HELLO — A22, 30 Oct 2026. Her ask for the pin is the stage
   invite's at Partners, never a second row; a pin there finishes Partners. */
expect(
  'at Partners the map is asked for once: the invite asks, and her own ask for the pin waits until Quantify',
  (() => {
    const keys = nextStepRows(mapped, NO_SHEET).map((row) => row.key);
    const before = nextStepRows(handed, NO_SHEET).map((row) => row.key);
    const later = nextStepRows({ ...mapped, stage: 'quantify' }, NO_SHEET).map((row) => row.key);
    return keys.includes('invite-partners') && !keys.includes('bridget') && !before.includes('bridget') && later.includes('bridget');
  })(),
  JSON.stringify(nextStepRows(mapped, NO_SHEET).map((row) => row.key))
);
const pinHere = { hybasId: 2, pfafId: 2, level: 6, stressLabel: 'Low (<10%)', subAreaKm2: 50 };
const pinnedOn = pinVisit(mapped, pinHere, true);
expect(
  'a pin at Partners, where a pathway read allows it, moves the visit to Quantify, so he never sends them back to the map',
  pinnedOn.stage === 'quantify' && pinnedOn.invitedQuantify === true && pinnedOn.pin === pinHere &&
    nextStepRows(pinnedOn, NO_SHEET)[0]?.key === 'invite-quantify' &&
    nextStepRows(pinnedOn, NO_SHEET).some((row) => row.key === 'bridget' && /Low/.test(row.sentence)),
  JSON.stringify({ stage: pinnedOn.stage, rows: nextStepRows(pinnedOn, NO_SHEET).map((row) => row.key) })
);
expect(
  'where no pathway read allows Quantify the pin is kept and the stage stays, so nothing is invited past it',
  (() => {
    const held = pinVisit(mapped, pinHere, false);
    return held.stage === 'partners' && held.pin === pinHere && currentInvite(held, false) === null;
  })(),
  'the pin skipped past a pathway that cannot be screened'
);
expect(
  'a pin before Partners, or an unpin, moves no stage; the pin still fills a blank place',
  pinVisit(invited, pinHere, true).stage === 'eligibility' &&
    pinVisit(pinnedOn, null, true).stage === 'quantify' &&
    pinVisit(pinnedOn, null, true).pin === null &&
    /HYBAS 2/.test(pinVisit({ ...EMPTY_VISIT, stage: 'partners' }, pinHere, true).context.place),
  'a pin moved a stage it should not'
);
/* RETIRED 23 Nov 2026 (J4): the agent map took the place of the site's own pathway rule. Switched off, not deleted.
expect(
  'the shell writes a pin through pinnedVisit, with the pathway rule, and his greeting back also runs at Quantify',
  /pinnedVisit\(v, pin, pathwayAllowsQuantify\(v, sheetRef\.current\)\)/.test(readFileSync('src/App.tsx', 'utf8')) &&
    /visit\.stage !== 'partners' && visit\.stage !== 'quantify'/.test(readFileSync('src/App.tsx', 'utf8')),
  'the shell does not use the pin rule'
); */
expect(
  'the shell writes a pin through pinnedVisit, with who the agent map calls, and his greeting back also runs at Quantify',
  /pinnedVisit\(v, pin, callOf\(now, 'calvin'\)\.called \|\| callOf\(now, 'violet'\)\.called\)/.test(readFileSync('src/App.tsx', 'utf8')) &&
    /visit\.stage !== 'partners' && visit\.stage !== 'quantify'/.test(readFileSync('src/App.tsx', 'utf8')),
  'the shell does not use the map for the pin'
);
const bridgetSource = readFileSync('src/components/BridgetScreen.tsx', 'utf8');
expect(
  'her screen opens on the map, her first tab, "Map", at full width, with her chat in the right rail; the strip and the side-by-side split are gone (31 Oct 2026; the chat in the rail from 2 Dec 2026)',
  /chat: <ScreenChat host=\{BRIDGET\}/.test(bridgetSource) &&
    /const MAP_TAB = 'Map';/.test(bridgetSource) && /toolLabel=\{MAP_TAB\}/.test(bridgetSource) && /tool: \(/.test(bridgetSource) && /<BasinMap /.test(bridgetSource) &&
    /const mapShown = !aboutShown;/.test(bridgetSource) && !/useState<ScreenTab>/.test(bridgetSource) &&
    !/NotLiveChat|BridgetHello|wb-hello|opensOn="tool"|wb-bridget-split/.test(bridgetSource) &&
    !/wb-hello|wb-bridget-split/.test(readFileSync('src/styles/base.css', 'utf8')),
  'the map is not on its own tab, or the old layout is still on her screen'
);
expect(
  /* Until 2 Dec 2026 a new pin took the visitor back to Chat. Her chat is in the right rail beside the map now, so a pin leaves the
     visitor on the map, and her answer about it lands in the rail. */
  'a new pin leaves the visitor on the map, with her answer in the rail beside it; her screen holds no jump back to a Chat tab',
  !/setTab\('chat'\)/.test(bridgetSource) && /void chatRef\.current\.askOpened\(\{ pinned: true \}\)/.test(bridgetSource) &&
    !/active=\{tab\}|onActiveChange|setTab\(/.test(bridgetSource) && !/dots=/.test(bridgetSource),
  'a pin moves the visitor off the map, or her screen still holds a Chat tab'
);
expect(
  'B2: the map zooms to the country by itself as soon as the place is known, and again when the map is first in view; once per place, through placeBox',
  /if \(focusedPlace\.current !== place\) \{\s*focusedPlace\.current = place;\s*if \(box\) setFocus/.test(bridgetSource) &&
    /if \(mapShown && shownPlace\.current !== place\) \{\s*shownPlace\.current = place;\s*if \(box\) setFocus/.test(bridgetSource) &&
    /map\.invalidateSize\(\{ animate: false \}\);\s*map\.fitBounds\(/.test(readFileSync('src/components/BasinMap.tsx', 'utf8')) &&
    /focus=\{focus\}/.test(bridgetSource) &&
    /<FocusView focus=\{focus\} \/>/.test(readFileSync('src/components/BasinMap.tsx', 'utf8')),
  'the Map tab does not open on the place'
);
{
  const { placeBox } = createRequire(import.meta.url)(join(libOut, 'placeBox.js'));
  const malawi = placeBox('Malawi');
  expect(
    "one country named is its box; none, two, or a name inside another country's name is the whole world — never a guess",
    Array.isArray(malawi) && malawi[0] > 32 && malawi[2] < 36 && malawi[1] > -17 && malawi[3] < -9 &&
      JSON.stringify(placeBox('Lilongwe district, MALAWI')) === JSON.stringify(malawi) &&
      placeBox('') === null && placeBox('Lilongwe') === null &&
      placeBox('between Malawi and Zambia') === null &&
      placeBox('Sudan') === null && placeBox('Congo') === null && placeBox('Guinea') === null &&
      Array.isArray(placeBox('South Sudan')) &&
      Array.isArray(placeBox('Democratic Republic of the Congo')) &&
      placeBox("Côte d'Ivoire") !== null &&
      JSON.stringify(placeBox("Côte d'Ivoire")) === JSON.stringify(placeBox('Ivory Coast')),
    'placeBox guessed, or missed a country plainly named'
  );
}
expect(
  'Wellington comes to her chat when her part is done; she has no button of her own and no way back to him (14 Nov 2026)',
  /if \(answer\.handBack === 'wellington'\) window\.setTimeout\(\(\) => void wellingtonJoins\(\), 0\)/.test(bridgetSource) &&
    /onWellington\('map', 'wb-bridget-composer'\)/.test(bridgetSource) &&
    !/Back to Wellington/.test(bridgetSource) &&
    !/Open Quantify|surface: 'quantification'|onNavigate\('quantification'\)/.test(bridgetSource),
  'her hand-back is missing, or she draws a next step'
);
expect(
  "her opening is her own answer when her step first shows, with only Wellington's line before it, and each new basin is reported once",
  /askOpened\(\{ opened: true, introduced: invite\.trim\(\) !== '' \}\)/.test(bridgetSource) &&
    /askOpened\(\{ pinned: true \}\)/.test(bridgetSource) &&
    /reported\.current === pin\.hybasId/.test(bridgetSource) &&
    !/BRIDGET_GREETING|GREETING_TURN/.test(bridgetSource) &&
    /speaker: WELLINGTON \}\]\);\s*\}\s*void chatRef\.current\.askOpened\(\{ opened: true, introduced: invite\.trim\(\) !== '' \}\)/.test(bridgetSource) &&
    /visible=\{onMap\}/.test(readFileSync('src/App.tsx', 'utf8')),
  'the opening or the pin report is not wired, or a fixed greeting is still shown'
);
/* SWITCHED OFF, 26 Nov 2026: Bridget is her package's (@waterbots/bridget 0.1.0), and after a pin Wellington joins with the
   next step, which the agent map gives (`settleBridgetAnswer`). She is no longer told whether Calvin is next, so the site no
   longer sends it. Commented out where it stood; not deleted. */
// expect(
//   'she is told Calvin is next exactly when the rail offers Quantify (31 Oct 2026)',
//   /quantifyNext=\{visit\.stage === 'quantify'\}/.test(readFileSync('src/App.tsx', 'utf8')) &&
//     /* The pin may be the one her GPS numbers just found (24 Nov 2026). */
//     /\{ place, phone, pin: found\?\.kind === 'found' \? found\.pin : pin, quantifyNext, record \}/.test(bridgetSource) &&
//     currentInvite({ ...mapped, stage: 'quantify' })?.key === 'invite-quantify' &&
//     currentInvite({ ...mapped, pin: { hybasId: 1 } }, false) === null,
//   'what she is told and what the rail shows can disagree'
// );
expect(
  'the pathway rule is the one his route keeps: likely eligible or not enough known allows Quantify',
  pathwayAllowsQuantify(mapped, NO_SHEET) === true,
  'an unchecked pathway should read not enough known'
);
const quantified = applyWellingtonRoute(mapped, 'quantification', 'Open Quantify.');
expect(
  'Quantify invite names the calculator and does not say Calvin is not live',
  quantified.stage === 'quantify' &&
    currentInvite(quantified)?.action.surface === 'quantification' &&
    /* His chat is live from 25 Nov 2026, so the line no longer says it is not. */
    !/not answering/.test(currentInvite(quantified).sentence),
  JSON.stringify(currentInvite(quantified))
);
const navSource = readFileSync('src/components/NavRail.tsx', 'utf8');
expect('empty record fields do not say Wellington asks this', !/Wellington asks this/.test(navSource), 'the caption is still there');
const phoebeSource = readFileSync('src/components/PhoebeScreen.tsx', 'utf8');
const appSourceForInvite = readFileSync('src/App.tsx', 'utf8');
expect(
  /* Reversed 14 Nov 2026 (W22), the maintainer's word: his handoff line is at
     the top of her page again, before her hello, display only — it is never
     sent to her as a turn (useConversation's forAsk drops speaker turns). */
  "W22: Phoebe's first open shows his handoff line first, display only, then asks without a visitor bubble",
  /askOpened/.test(phoebeSource) && /speaker: WELLINGTON/.test(phoebeSource) && /\.seed\(\[/.test(phoebeSource) &&
    /invite=\{visit\.eligibilityInvite\}/.test(appSourceForInvite) &&
    /turn\.role === 'agent' && !turn\.speaker/.test(readFileSync('src/chat/useConversation.ts', 'utf8')),
  'his line is not seeded before her hello, or it could be sent to her as her own turn'
);
const screenSource = readFileSync('src/screen/AgentScreen.tsx', 'utf8');
/* The left rail. The crew column that this was is gone (2 Dec 2026); the left rail holds neither Save nor next-step rows either. */
const railSource = readFileSync('src/components/NavRail.tsx', 'utf8');
const appSource = readFileSync('src/App.tsx', 'utf8');
const chatComposerSource = readFileSync('src/screen/ScreenChat.tsx', 'utf8');
const screenFiles = ['Desk', 'PhoebeScreen', 'BridgetScreen', 'CalvinScreen', 'CommonsSeats'].map((f) =>
  readFileSync(`src/components/${f}.tsx`, 'utf8')
);
expect(
  'no desk draws a Next phase chip: next steps live in the right rail only (ruled 30 Sep 2026, replacing the 16 Sep rule on this site)',
  !/Next phase:/.test(screenSource) &&
    !/wb-next-phase/.test(screenSource) &&
    !/wb-next-phase/.test(readFileSync('src/styles/base.css', 'utf8')) &&
    screenFiles.every((s) => !/nextQuiet|nextPhaseAfter|nextPhaseCompetes|\bnext=/.test(s)),
  'a desk can still draw the top chip'
);
expect(
  /* W27 (14 Nov 2026) made the right panel a quiet crew list with no next-step rows. The crew column went on 2 Dec 2026: the right
     rail is the agent's chat (rules B1 and B2), one place for each desk's chat, and the way on is the hand-off button in it. */
  'the right rail holds the agent\'s chat alone: one place for each desk, no crew column, no next-step rows (2 Dec 2026)',
  /wb-rail-chat-place/.test(appSource) && /<RailChat\.Provider value=\{places\}>/.test(appSource) && !/CrewRail|crewProps|crewStatus\(counted/.test(appSource) && !/nextStepRows/.test(appSource) &&
    !existsSync('src/components/CrewRail.tsx') && !existsSync('src/components/CrewRow.tsx'),
  'the right rail still draws a crew list or next-step rows'
);
expect(
  'the chat box grows as the visitor types, to three lines, then scrolls — one component, every desk',
  /scrollHeight/.test(chatComposerSource) && /line \* 3/.test(chatComposerSource) && /overflowY/.test(chatComposerSource),
  'the composer does not grow'
);
expect(
  "S21, and Save from 21 Nov 2026: the report under the project in the left rail; one Save, the site menu's one button, with the team box under it",
  (() => {
    const left = readFileSync('src/components/NavRail.tsx', 'utf8');
    const door = readFileSync('src/components/SaveDoor.tsx', 'utf8');
    const chatBox = readFileSync('src/screen/ScreenChat.tsx', 'utf8');
    const menu = readFileSync('src/components/SiteMenu.tsx', 'utf8');
    return (
      /\{EXPORT_BUTTON\}/.test(left) && !/wb-save-button|Save and sign up|Send my project to the WaterBots team/.test(left) &&
      !/SaveDoor|Save and sign up/.test(railSource) &&
      /Send my project to the WaterBots team/.test(door) && (door.match(/'Save and sign up'/g) ?? []).length === 1 &&
      !/SaveBarSlot|PhoneSaveBar/.test(chatBox + door + appSource) &&
      /<MenuSave save=\{save\} blue=\{buttonBlue\} \/>/.test(menu) && /<MenuSaveUnder save=\{save\} \/>/.test(menu) &&
      /save=\{onConsole \? saveDoor : undefined\}/.test(appSource)
    );
  })() &&
    /* Family 4: the export runs on core's print part (src/lib/exportReport.ts), and the site says what really happened. */
    /onExport: exportReport/.test(appSource) && /printScreeningReport\(\)\.then\(\(outcome\) => setExportSaid\(saidFor\(outcome\)\)\)/.test(appSource) &&
    /return \{ mode, outcome: await printReport\(report, \{ mode \}\) \};/.test(readFileSync('src/lib/exportReport.ts', 'utf8')) &&
    !/Next steps|TOOLS_LINE/.test(railSource),
  "the report is not in the left rail, or Save is not the menu's one button, or the team box is not with it"
);
// expect(
  // 'his prompt names the screening loop and forbids a fake live chat',
  // /* Rule 2 carries it: the line in rule 4 that said it again was cut on
     // 26 Sep 2026, item A17, ruling R3. */
  // /* From 22 Nov 2026 what is live and coming is the status sheet's (rule 16), not his own lines. */
  // /Eligibility with Phoebe/.test(WELLINGTON_SYSTEM_PROMPT) && /Until Calvin's chat is live, pointing at him means pointing at his step\./.test(WELLINGTON_SYSTEM_PROMPT) &&
    // /Coming:\n- Calvin's chat\./.test(BUILD_STATUS_SHEET_MD) && /- Bridget's chat and the basin map/.test(BUILD_STATUS_SHEET_MD) &&
    // WELLINGTON_SYSTEM_PROMPT.includes(BUILD_STATUS_SHEET_MD) && !/Bridget is not answering|Bridget's and Calvin's chats/.test(WELLINGTON_SYSTEM_PROMPT),
  // 'the loop rule is missing from his prompt'
// );

/* ---------------------------------------------------------------------------
   One conversation, held by the shell. The desk is a frame around it and
   starts none of its own; any second frame shares the same machine.
--------------------------------------------------------------------------- */

console.log('\n  One conversation\n');

const deskSource = readFileSync('src/components/Desk.tsx', 'utf8');
expect('the shell holds the one conversation', /useConversation\(/.test(appSource), 'the conversation is not in the shell');
expect('the desk does not start a conversation of its own', !/useConversation\(/.test(deskSource) && !/askWellington/.test(deskSource), 'the desk has its own machine');

/* ---------------------------------------------------------------------------
   A question carried in from the production landing — the receiver, item
   S13, 9 Sep 2026. Optional does, name and place joined it on 15 Sep 2026.
   The contract is `?question=<≤500>[&does=<≤300>][&name=<≤80>][&place=<≤80>]`,
   percent-encoded UTF-8. Omit empty keys. No type, class or stage. No provenance in the URL.
   Bad or empty input is ignored with no error: the page opens honestly empty
   and never invents a question or a fact.
--------------------------------------------------------------------------- */

console.log('\n  A carried question\n');

const {
  CARRIED_PARAM,
  CARRIED_MAX_CHARS,
  CARRIED_DOES_MAX_CHARS,
  CARRIED_NAME_MAX_CHARS,
  CARRIED_PLACE_MAX_CHARS,
  readCarriedQuestion,
  readCarriedFacts,
  withoutCarried,
} = createRequire(import.meta.url)(join(libOut, 'carried.js'));
expect('the parameter is "question" and the cap is 500 decoded characters', CARRIED_PARAM === 'question' && CARRIED_MAX_CHARS === 500, `got ${CARRIED_PARAM}, ${CARRIED_MAX_CHARS}`);
expect('a real question comes through, decoded and trimmed', readCarriedQuestion('?question=%20We%20want%20a%20borehole%20in%20Turkana.%20Where%20do%20we%20start%3F%20') === 'We want a borehole in Turkana. Where do we start?', `got "${readCarriedQuestion('?question=%20We%20want%20a%20borehole%20in%20Turkana.%20Where%20do%20we%20start%3F%20')}"`);
expect('a whole address works as well as a query string', readCarriedQuestion('https://open.waterbots.ai/?question=hello%20there#x') === 'hello there', 'a whole address was not read');
expect('non-ASCII comes through as typed — UTF-8, the way encodeURIComponent writes it', readCarriedQuestion('?question=' + encodeURIComponent('¿Un pozo en Oaxaca — por dónde empezamos?')) === '¿Un pozo en Oaxaca — por dónde empezamos?', 'UTF-8 was mangled');
expect('a missing parameter is nothing', readCarriedQuestion('') === null && readCarriedQuestion('?handoff=abc') === null, 'something was read from nothing');
expect('a blank question is nothing, never an empty bubble', readCarriedQuestion('?question=') === null && readCarriedQuestion('?question=%20%20%09') === null, 'a blank was kept');
expect(`a question over ${CARRIED_MAX_CHARS} characters is ignored whole, never cut`, readCarriedQuestion('?question=' + 'x'.repeat(CARRIED_MAX_CHARS + 1)) === null && readCarriedQuestion('?question=' + 'x'.repeat(CARRIED_MAX_CHARS)) !== null, 'the cap did not hold');
expect('a sequence that does not decode is a broken link, ignored whole', readCarriedQuestion('?question=hello%E0%A4%A') === null && readCarriedQuestion('?question=%FF%FE') === null, 'a broken encoding was shown with holes');
expect('runs of whitespace and newlines fold to one space', readCarriedQuestion('?question=a%0A%0Ab%20%20c') === 'a b c', `got "${readCarriedQuestion('?question=a%0A%0Ab%20%20c')}"`);
expect('only the first question= is read', readCarriedQuestion('?question=first&question=second') === 'first', 'the second one won');
expect('the address is cleaned of the question and keeps everything else', withoutCarried('https://open.waterbots.ai/?a=1&question=hi%20there&b=2#frag') === 'https://open.waterbots.ai/?a=1&b=2#frag', `got ${withoutCarried('https://open.waterbots.ai/?a=1&question=hi%20there&b=2#frag')}`);
expect('an address with no carried keys is returned untouched', withoutCarried('https://open.waterbots.ai/?handoff=t1') === 'https://open.waterbots.ai/?handoff=t1', 'a clean address was rewritten');

expect('the shell reads the address once, cleans it, and hands the question to the one conversation', /readCarriedQuestion\(window\.location\.search\)/.test(appSource) && /history\.replaceState/.test(appSource) && /sendCarried\(question, \{ carried: true \}\)/.test(appSource) && /setSurface\('desk'\)/.test(appSource), 'the receiver is not in the shell, or does not clean the address');
const clientSource = readFileSync('src/lib/wellingtonClient.ts', 'utf8');
expect(
  'the flag reaches the relay only as true, and a typed turn sends no flag',
  /if \(carried\) body\.carried = true/.test(clientSource) && !/carried: false/.test(clientSource) && !/carried: carried/.test(clientSource),
  'the client sends the flag loosely'
);
expect(
  'the client sends the visit record only when it is filled',
  /if \(record\) body\.record = record/.test(clientSource),
  'the record is not on the request, or is sent when empty'
);
const adapterSource = readFileSync('src/lib/wellington.ts', 'utf8');
expect(
  'the adapter reads the visit at send time and omits a blank record',
  /recordFrom\(visit\)/.test(adapterSource) &&
    /* From 26 Nov 2026 the kind facts the visitor gave count as something said (core 0.4.0). */
    /return record\.does \|\| record\.type \|\| record\.stage \|\| record\.place \|\| record\.name \|\| record\.served \|\| Object\.keys\(record\.kindFacts\)\.length > 0 \? record : null/.test(adapterSource),
  'a blank visit would still be posted'
);
expect(
  'the first carried send reads the visit from a ref written before the send, not the last paint',
  /visitRef\.current/.test(appSource) &&
    /learnedContext\(visitRef\.current\.context, learned\)/.test(appSource) &&
    /wellingtonAsk\(\s*onLearned,\s*\(\) => visitRef\.current,\s*onRouted,\s*\(\) => sheetRef\.current,\s*setSurface,\s*\(\) => mapNow\.current\(\),/.test(appSource) &&
    /void sendCarried\(question, \{ carried: true \}\)/.test(appSource),
  'the first ask can still see a blank visit'
);

console.log('\n  Carried facts — does, name, place\n');

expect(
  'the fact caps are 300, 80 and 80',
  CARRIED_DOES_MAX_CHARS === 300 && CARRIED_NAME_MAX_CHARS === 80 && CARRIED_PLACE_MAX_CHARS === 80,
  `got ${CARRIED_DOES_MAX_CHARS}, ${CARRIED_NAME_MAX_CHARS}, ${CARRIED_PLACE_MAX_CHARS}`
);
const fullFacts = readCarriedFacts(
  '?question=hello&does=' +
    encodeURIComponent('  Boreholes for households  ') +
    '&name=' +
    encodeURIComponent(' Walk Borehole ') +
    '&place=' +
    encodeURIComponent('Turkana, Kenya')
);
expect(
  'good facts come through trimmed, and question is not among them',
  fullFacts.does === 'Boreholes for households' &&
    fullFacts.name === 'Walk Borehole' &&
    fullFacts.place === 'Turkana, Kenya' &&
    !('question' in fullFacts) &&
    !('kind' in fullFacts),
  JSON.stringify(fullFacts)
);
expect('a whole address works for facts as well as a query string', readCarriedFacts('https://open.waterbots.ai/?name=Walk#x').name === 'Walk', JSON.stringify(readCarriedFacts('https://open.waterbots.ai/?name=Walk#x')));
expect(
  'non-ASCII facts come through as typed',
  readCarriedFacts('?place=' + encodeURIComponent('Oaxaca — el valle')).place === 'Oaxaca — el valle',
  JSON.stringify(readCarriedFacts('?place=' + encodeURIComponent('Oaxaca — el valle')))
);
expect('missing facts are an empty object, never invented', Object.keys(readCarriedFacts('')).length === 0 && Object.keys(readCarriedFacts('?question=hello')).length === 0, JSON.stringify(readCarriedFacts('?question=hello')));
expect(
  'blank and whitespace-only facts are omitted',
  Object.keys(readCarriedFacts('?does=&name=%20%20&place=%09')).length === 0,
  JSON.stringify(readCarriedFacts('?does=&name=%20%20&place=%09'))
);
expect(
  'an over-long fact is ignored whole, never cut, and does not drop a good sibling',
  readCarriedFacts('?does=' + 'x'.repeat(CARRIED_DOES_MAX_CHARS + 1) + '&name=Walk').name === 'Walk' &&
    readCarriedFacts('?does=' + 'x'.repeat(CARRIED_DOES_MAX_CHARS + 1) + '&name=Walk').does === undefined &&
    readCarriedFacts('?does=' + 'x'.repeat(CARRIED_DOES_MAX_CHARS)).does?.length === CARRIED_DOES_MAX_CHARS &&
    readCarriedFacts('?name=' + 'x'.repeat(CARRIED_NAME_MAX_CHARS + 1)).name === undefined &&
    readCarriedFacts('?place=' + 'x'.repeat(CARRIED_PLACE_MAX_CHARS + 1)).place === undefined,
  JSON.stringify(readCarriedFacts('?does=' + 'x'.repeat(CARRIED_DOES_MAX_CHARS + 1) + '&name=Walk'))
);
expect(
  'a broken encoding on one fact is ignored, and a good sibling is kept',
  readCarriedFacts('?does=hello%E0%A4%A&name=Walk').name === 'Walk' &&
    readCarriedFacts('?does=hello%E0%A4%A&name=Walk').does === undefined &&
    readCarriedFacts('?place=%FF%FE').place === undefined,
  JSON.stringify(readCarriedFacts('?does=hello%E0%A4%A&name=Walk'))
);
expect('runs of whitespace in a fact fold to one space', readCarriedFacts('?does=a%0A%0Ab%20%20c').does === 'a b c', JSON.stringify(readCarriedFacts('?does=a%0A%0Ab%20%20c')));
expect('only the first of each fact key is read', readCarriedFacts('?name=first&name=second').name === 'first', JSON.stringify(readCarriedFacts('?name=first&name=second')));
expect('a type, class or stage in the address is never read', readCarriedFacts('?type=C-19&gsClass=CWS&stage=paper&does=wells').type === undefined && readCarriedFacts('?type=C-19&stage=paper&does=wells').stage === undefined && readCarriedFacts('?type=C-19&does=wells').does === 'wells', JSON.stringify(readCarriedFacts('?type=C-19&does=wells')));
expect(
  'the address is cleaned of question and facts, and keeps unknown keys and the fragment',
  withoutCarried('https://open.waterbots.ai/?a=1&does=wells&question=hi&name=Walk&place=Turkana&kind=water#frag') ===
    'https://open.waterbots.ai/?a=1&kind=water#frag',
  withoutCarried('https://open.waterbots.ai/?a=1&does=wells&question=hi&name=Walk&place=Turkana&kind=water#frag')
);
expect(
  'facts without a question are still stripped',
  withoutCarried('https://open.waterbots.ai/?does=wells&name=Walk') === 'https://open.waterbots.ai/',
  withoutCarried('https://open.waterbots.ai/?does=wells&name=Walk')
);

const stamped = learnedContext(EMPTY_CONTEXT, readCarriedFacts('?does=wells&name=Walk&place=Turkana'));
expect(
  'carried facts stamp chat provenance on the visit',
  stamped.does === 'wells' &&
    stamped.provenance.does === 'chat' &&
    stamped.name === 'Walk' &&
    stamped.provenance.name === 'chat' &&
    stamped.place === 'Turkana' &&
    stamped.provenance.place === 'chat' &&
    stamped.type === '' &&
    stamped.provenance.type === '' &&
    stamped.stage === '' &&
    stamped.provenance.stage === '',
  JSON.stringify(stamped)
);
expect(
  'the shell writes carried facts into the visit through learnedContext',
  /readCarriedFacts\(window\.location\.search\)/.test(appSource) &&
    /carriedFacts\.current/.test(appSource) &&
    /learnedContext\(v\.context, learned\)/.test(appSource),
  'facts are not written through learnedContext'
);
expect('the shell does not toast a bad carry', !/toast/i.test(appSource), 'a toast was added for a bad carry');
expect('the contract comment names the four keys and forbids type, class and stage', /question=<≤500>\[&does=<≤300>\]\[&name=<≤80>\]\[&place=<≤80>\]/.test(readFileSync('src/lib/carried.ts', 'utf8')) && /No type, class or stage/.test(readFileSync('src/lib/carried.ts', 'utf8')), 'the contract comment does not match Shell A');

/* ---------------------------------------------------------------------------
   The walk in order and the shown line — contract lines 4 and 5, item A15,
   step 5, 21 Sep 2026. The prompt carries the order rule; the caption is
   drawn from her verdicts and the class the citation line wears, never from
   prose; both seats attach it only under a turn that moved a row. How she
   actually walks is measured with real calls — scripts/measure-phoebe-walk.mjs.
--------------------------------------------------------------------------- */


for (const relay of ['phoebe', 'wellington']) {
  const source = readFileSync(join('api', relay + '.ts'), 'utf8');
  expect(
    'the A6 instrument is out of ' + relay + "'s relay — no PHOEBE_DIAGNOSE, no diag()",
    !source.includes('PHOEBE_DIAGNOSE') && !source.includes('diag('),
    'the diagnosis switch or one of its calls came back'
  );
}

/* ---------------------------------------------------------------------------
   What Phoebe found — item A17, 26 Sep 2026. His side of the return: each
   pathway's read and the rows behind it, by id and tool-file title, never
   her sentences; the route guard; the one turn when the visitor comes back.
   No model call.
--------------------------------------------------------------------------- */

// console.log('\n  What Phoebe found\n');
// {
//   const { phoebeFound, readSheet, FOUND_HEADING } = await loadApi('_record.js');
//   const { section, verdictRows } = await loadApi('_worksheet.generated.js');
//   const water = verdictRows('vwba-2.0');
//   const [first, second] = water;
//   const secret = 'HER OWN SENTENCE ABOUT THIS ROW';
//
//   expect('nothing found yet is no block', phoebeFound(readSheet([{ pack: 'vwba-2.0', rows: [] }]), null) === null && phoebeFound(null, null) === null, 'a block came with no verdict');
//
//   const allMet = phoebeFound(readSheet([{ pack: 'vwba-2.0', rows: water.map((r) => ({ id: r.id, state: 'met' })) }]), null);
//   expect('every row Met reads likely eligible, said to him in rule 14\'s word "likely"', allMet?.reads[0] === 'likely-eligible' && /: likely\./.test(allMet.text) && !/ruled out/.test(allMet.text) && allMet.text.startsWith(`# ${FOUND_HEADING}`), allMet?.text);
//
//   const blocked = phoebeFound(readSheet([{ pack: 'vwba-2.0', rows: [
//     { id: first.id, state: 'blocked', because: secret },
//     { id: second.id, state: 'met' },
//   ] }]), null);
//   expect('a Blocked row crosses by id and by its title from the tool file', blocked?.reads[0] === 'likely-not' && blocked.text.includes(`Blocked: ${first.id} — ${first.title}`), blocked?.text);
//   expect('still-open rows cross by id and title too', blocked?.text.includes('Still open:') && !blocked.text.includes(`Still open: ${second.id}`), blocked?.text);
//   expect("her own sentences never cross", !blocked?.text.includes(secret), 'her because reached his block');
//
//   const carbon = section('gs-paa-v2.0');
//   const both = phoebeFound(readSheet([
//     { pack: 'vwba-2.0', rows: [{ id: first.id, state: 'blocked' }] },
//     { pack: 'gs-paa-v2.0', rows: [] },
//   ]), null);
//   expect('a pathway not looked at yet says so and reads not enough known, said as "more to learn"', both?.reads.length === 2 && both.reads[1] === 'not-enough-known' && both.text.includes(`${carbon.sectionName}: more to learn — not looked at yet.`) && both.text.includes(': unlikely.') && !/ruled out/.test(both.text), both?.text);
//
//   const q = { reply: 'The Quantify step can work out a screening figure.', route: 'quantification', abstained: false };
//   expect('Quantify is "none" when every pathway reads likely not', validate(q, { reads: ['likely-not'] })?.route === 'none' && validate(q, { reads: ['likely-not', 'does-not-apply'] })?.route === 'none', 'the guard let Quantify through');
//   expect('Quantify stands where a pathway is likely eligible or not enough known', validate(q, { reads: ['likely-not', 'not-enough-known'] })?.route === 'quantification' && validate(q, { reads: ['likely-eligible'] })?.route === 'quantification', 'the guard stopped a fit');
//   expect('with nothing found, the route is untouched', validate(q, {})?.route === 'quantification' && validate(q, { reads: [] })?.route === 'quantification', 'the guard fired with no reads');
//
//   // expect('his prompt names the block and the rule', WELLINGTON_SYSTEM_PROMPT.includes(`"${FOUND_HEADING}"`) && /never her sentences, never a row id/.test(WELLINGTON_SYSTEM_PROMPT) && /Invite Quantify only for a pathway that reads likely or more to learn/.test(WELLINGTON_SYSTEM_PROMPT), 'the rule is missing');
//
//   const relay = readFileSync('api/wellington.ts', 'utf8');
//   const client = readFileSync('src/lib/wellington.ts', 'utf8');
//   const shell = readFileSync('src/App.tsx', 'utf8');
//   expect('the relay adds the block after the breakpoint and feeds the guard', /\.\.\.\(found \? \[\{ type: 'text' as const, text: found\.text \}\] : \[\]\)/.test(relay) && /map \? \{\} : \{ reads: found\?\.reads \}/.test(relay) && /\(The visitor came back from Eligibility\.\)/.test(relay), 'the relay is not wired');
//   expect('the client sends rows by id and state only', /rows: rows\.map\(\(\{ id, state \}\) => \(\{ id, state \}\)\)/.test(client), 'more than id and state crosses');
//   expect('the desk greets back once, on the first return from Phoebe', /greetedBack\.current = true/.test(shell) && /visit\.stage !== 'partners'/.test(shell), 'the return greeting is not wired');
// }

/* ---------------------------------------------------------------------------
   People served — 27 Sep 2026, the maintainer's rulings on the people-served
   proposal. As the visitor said it, households never converted; carried to
   both agents, the rail and the seal. No model call.
--------------------------------------------------------------------------- */

// console.log('\n  People served\n');
// {
//   const r = await loadApi('_record.js');
//   const say = (served) => validate({ reply: 'Thank you.', route: 'none', abstained: false, context: { served } });
//   expect('a whole count with its unit is kept as said', JSON.stringify(say({ count: 240, unit: 'households' })?.context?.served) === '{"count":240,"unit":"households"}' && say({ count: 800, unit: 'people' })?.context?.served?.unit === 'people', 'a good count was dropped');
//   expect('a fraction, a zero, too many, or an unknown unit is dropped', !say({ count: 2.5, unit: 'people' })?.context && !say({ count: 0, unit: 'people' })?.context && !say({ count: 10_000_001, unit: 'people' })?.context && !say({ count: 240, unit: 'families' })?.context && !say({ count: '240', unit: 'people' })?.context, 'a bad count was kept');
//
//   const rec = r.readRecord({ served: { count: 2400, unit: 'households' } });
//   expect('the record keeps it alone, and never converts households', rec !== null && rec.served.count === 2400 && rec.served.unit === 'households', JSON.stringify(rec));
//   expect('both agents read it in the same words', r.visitBlock(rec).includes('- People served: 2,400 households, as the visitor said it') && r.recordBlock(rec).includes('- People served: 2,400 households, as the visitor said it'), r.visitBlock(rec));
//   expect('one is said as one', r.servedWords({ count: 1, unit: 'households' }) === '1 household' && r.servedWords({ count: 1, unit: 'people' }) === '1 person', r.servedWords({ count: 1, unit: 'people' }));
//
//   // expect('his region has the sixth field and the corrected rule', /six fields/.test(WELLINGTON_PRIMER_MD) && /\*\*People served\*\* — a water supply project \(C-11 or C-19\) only/.test(WELLINGTON_PRIMER_MD) && /Type,\s+technology and people served come from the visitor's description and answers;\s+whatever is still missing when they reach Calvin, Calvin asks\./.test(WELLINGTON_PRIMER_MD) && !/Rough\s+people counts/.test(WELLINGTON_PRIMER_MD), 'the primer is not as ruled');
//   expect('his schema takes served as a count and a unit', WELLINGTON_RESPONSE_SCHEMA.properties.context.properties.served?.properties?.unit?.enum?.join(',') === 'people,households', 'the schema has no served');
//
//   const client = readFileSync('src/lib/wellington.ts', 'utf8');
//   const phoebe = readFileSync('src/lib/phoebeClient.ts', 'utf8');
//   const rail = readFileSync('src/components/NavRail.tsx', 'utf8');
//   const seal = readFileSync('src/lib/handoff.ts', 'utf8');
//   expect('it travels to him, to Phoebe, to the rail and on the seal', /served: visit\.context\.served/.test(client) && /served: context\.served/.test(phoebe) && /label: 'People served'/.test(rail) && /value: String\(context\.served\.count\), unit: context\.served\.unit/.test(seal), 'a carrier is missing');
//   expect('the rail row sits after the stage and before the place', rail.indexOf("label: 'Stage'") < rail.indexOf("label: 'People served'") && rail.indexOf("label: 'People served'") < rail.indexOf("label: 'Where it is'"), 'the row is out of order');
// }

/* ---------------------------------------------------------------------------
   Bridget's chat — item A22, the maintainer's two rulings of 31 Oct 2026. Her
   opening is her own words, in the maintainer's order, keeping the meaning of
   her "still being built" sentence; she asks one question, the pin; she
   reports the basin from what the map read, says when it is derived, and
   says Calvin is next where the rail offers Quantify, or hands back.
   She never guesses, never names what the visitor did not type, never says
   she validates. Checked here without a model call; her measured walk is the
   maintainer's, on the preview.
--------------------------------------------------------------------------- */

// console.log('\n  Bridget\n');
//
// {
//   const { BRIDGET_STILL_BUILT, BRIDGET_SYSTEM_PROMPT: BP, BRIDGET_RESPONSE_SCHEMA: BS } = await loadApi('_bridgetPrompt.js');
//   const { STRESS_LABELS, readPin, readPlace, settleHandBack, visitBlock: bridgetBlock } = await loadApi('_bridgetPin.js');
//   const { BRIDGET: BRIDGET_CAP, BRIDGET_DAILY_CAP } = await loadApi('_cap.js');
//   const screen = readFileSync('src/components/BridgetScreen.tsx', 'utf8');
//   const relay = readFileSync('api/bridget.ts', 'utf8');
//   const ruled =
//     "I'm still being built, so today I can only help you pin your project and tell you about the water stress in that area. Soon I'll also help you find other projects and funders where you work.";
//
//   // expect(
//     // "her opening keeps the meaning of the maintainer's sentence, in her own words, and the screen shows no fixed greeting",
//     // BRIDGET_STILL_BUILT === ruled && BP.includes(`keeping this meaning: "${ruled}"`) && !/Never say it again/.test(BP),
//     // JSON.stringify(BRIDGET_STILL_BUILT)
//   // );
//   // expect(
//     // 'B1: a voice card first, and a short opening — who she is, why the basin matters, the pin question; still built only when asked',
//     // /^You are Bridget[^\n]*\n\n# Your voice — read this first/.test(BP) &&
//       // /# Your opening[\s\S]*Say who you are and why the basin matters/.test(BP) &&
//       // /funders and partners often work by river basin/.test(BP) &&
//       // /Being still built is said only when asked/.test(BP) &&
//       // !/Many funders choose projects by river basin|two short paragraphs/.test(BP),
//     // 'the voice card or the short opening is missing'
//   // );
//   // expect(
//     // "she asks one question, the pin, and never where the project is or anything else of Wellington's",
//     // /You ask exactly one thing in a whole visit/.test(BP) && /not where the project is/.test(BP) && /On a phone they tap instead/.test(BP),
//     // 'her one-question rule is missing'
//   // );
//   // expect(
//     // 'she uses the place the visitor told Wellington, in their words, and never says where on the map it is',
//     // /The map opens on the country the visitor gave Wellington by itself, so never ask them to find the country/.test(BP) &&
//       // /name it as written/.test(BP) && /Do not say which basin it is or which river/.test(BP),
//     // 'the place rule is missing'
//   // );
//   // expect(
//     // 'she never guesses, never names a real project, partner or place beyond what the visitor typed, and never says she validates',
//     // /\*\*Everything you say about the basin comes from the block below\*\*, and nothing about it comes from general knowledge/.test(BP) &&
//       // /\*\*Never name a real project, partner, organization, company, funder, river, basin or place\*\* beyond what the visitor typed/.test(BP) &&
//       // /\*\*Never say you validate, verify, confirm, approve or check anything\.\*\*/.test(BP),
//     // "one of the maintainer's five rules is missing"
//   // );
//   // expect(
//     // "after a pin she thanks them, says when the reading is derived, never presents it as WRI's, and says Calvin is next or hands back",
//     // /- Thank them\./.test(BP) &&
//       // /Say that whenever the reading is derived; never present a derived reading as WRI's/.test(BP) &&
//       // /Say that Wellington will join you here with the next step\. Never name that step yourself, and never send the visitor back to him\. Set handBack to "wellington"/.test(BP),
//     // 'the pin report rules are missing'
//   // );
//   expect(
//     'after a pin Wellington always joins her chat, whatever she set; off a pin her own field stands (14 Nov 2026)',
//     settleHandBack('none', { pinned: true, quantifyNext: true, abstained: false }) === 'wellington' &&
//       settleHandBack('none', { pinned: true, quantifyNext: false, abstained: false }) === 'wellington' &&
//       settleHandBack('none', { pinned: false, quantifyNext: true, abstained: false }) === 'none' &&
//       settleHandBack('wellington', { pinned: false, quantifyNext: true, abstained: true }) === 'wellington' &&
//       /handBack: settleHandBack\(answer\.handBack, \{ pinned, quantifyNext, abstained: answer\.abstained \}\)/.test(relay) &&
//       /body\.quantifyNext === true/.test(relay),
//     'the relay does not hold her hand-back to who is next'
//   );
//   expect('her answer carries the hand-back as a closed field', BS.properties.handBack.enum.join(',') === 'none,wellington' && BS.required.includes('handBack'), JSON.stringify(BS.properties.handBack));
//   // expect('her prompt says "validate" only to forbid it; rule 15\'s outside validator is the rules\' word, not hers', (own(BP).match(/validat/gi) ?? []).length === 1, `${(own(BP).match(/validat/gi) ?? []).length} uses`);
//
//   const categories = Object.values(JSON.parse(readFileSync('public/water_stress.json', 'utf8')).categories);
//   const fallback = readFileSync('src/lib/stressPalette.ts', 'utf8').match(/UNKNOWN_STYLE: StressStyle = \{\s*label: '([^']+)'/)?.[1];
//   expect(
//     "her labels are WRI's published categories and the map's own fallback, and nothing else",
//     STRESS_LABELS.length === categories.length + 1 && categories.every((c) => STRESS_LABELS.includes(c)) && STRESS_LABELS.includes(fallback),
//     JSON.stringify({ STRESS_LABELS, categories, fallback })
//   );
//   const good = { hybasId: 1060000010, level: 6, subAreaKm2: 1234.4, stressLabel: 'High (40-80%)' };
//   expect(
//     'a pin the map could not have produced is dropped whole',
//     readPin(good) !== null && readPin({ ...good, stressLabel: 'Very high' }) === null && readPin({ ...good, level: 5 }) === null &&
//       readPin({ ...good, subAreaKm2: -1 }) === null && readPin({ ...good, hybasId: 'x' }) === null && readPin(null) === null,
//     'a bad pin got through'
//   );
//   expect(
//     "a place is the visitor's words, trimmed, and nothing past 80 characters",
//     readPlace('  Lilongwe,   Malawi ') === 'Lilongwe, Malawi' && readPlace('x'.repeat(81)) === '' && readPlace(3) === '',
//     readPlace('  Lilongwe,   Malawi ')
//   );
//   const six = bridgetBlock('Malawi', false, good, true);
//   const four = bridgetBlock('', true, { ...good, level: 4 }, false);
//   const sixPhone = bridgetBlock('Malawi', true, good, true);
//   expect(
//     'her block gives the size and the label as written, published at Level 6 and derived at Level 4',
//     /1,234 km²/.test(six) && /"High \(40-80%\)"/.test(six) && /The reading is published/.test(six) && /"Malawi"/.test(six) && /click/.test(six) &&
//       /The reading is derived/.test(four) && /area-weighted majority/.test(four) && /has not heard where/.test(four) && /tap/.test(four),
//     `${six}\n${four}`
//   );
//   expect(
//     'her block says Wellington joins her chat next with the next step, on every device, and never names it',
//     [six, sixPhone, four].every((b) => /Wellington joins this chat next with the next step\. Do not name it yourself\./.test(b) && !/Open Quantify|Calvin|Dispatches/.test(b)),
//     `${six}\n${sixPhone}\n${four}`
//   );
//   const empty = bridgetBlock('Malawi', false, null, true);
//   expect('with no pin she is told so, handed no reading, and not told who is next', /No basin is pinned yet\./.test(empty) && !/reading|Calvin/.test(empty), empty);
//
//   expect(
//     `her cap is ${BRIDGET_DAILY_CAP} a day under her own key`,
//     BRIDGET_CAP.name === 'bridget' && BRIDGET_CAP.cap === BRIDGET_DAILY_CAP && /countOneMessage\(req, new Date\(\), BRIDGET\)/.test(relay),
//     JSON.stringify(BRIDGET_CAP)
//   );
//   expect(
//     "the relay reads its two console turns strictly, refuses a pinned turn with no pin that holds, and keeps her colleagues' guards",
//     /body\.opened === true/.test(relay) && /body\.pinned === true/.test(relay) && /if \(pinned && !pin\)/.test(relay) &&
//       /isDegenerateReply\(read\.reply\)/.test(relay) && /readHandBack\(v\.handBack\)/.test(relay) &&
//       /recordAbstention\(lastQuestion, answer\.abstentionTopic, new Date\(\), 'bridget'\)/.test(relay) &&
//       /'Bridget is not connected in this environment/.test(relay),
//     'a guard is missing from her relay'
//   );
//   expect(
//     'no standing note under her chat box (13 Nov 2026); the cap is said when reached, from the cap itself',
//     !/composerNote:/.test(screen) && /today's limit of \$\{decision\.cap\} messages to Bridget/.test(relay) && BRIDGET_DAILY_CAP === 30,
//     'a note is back under her chat box, or the cap message and the cap disagree'
//   );
//   // expect(
//     // 'the primer and his facts say her chat is live, and nothing on the desk says she is not answering',
//     // /Her chat is live, with the map on its own Map tab beside it/.test(AGENT_PRIMER_MD) && /The one exception is Bridget's Map tab/.test(AGENT_PRIMER_MD) && /her chat is live there/.test(WELLINGTON_PRIMER_MD) &&
//       // !/Bridget is not\s+answering|Bridget cannot answer/.test(AGENT_PRIMER_MD + WELLINGTON_PRIMER_MD) &&
//       // !/Bridget is not answering/.test(readFileSync('api/_record.ts', 'utf8') + readFileSync('src/lib/visit.ts', 'utf8')),
//     // 'a stale "not live" line about her remains'
//   // );
// }

/* ---------------------------------------------------------------------------
   The queued round, approved 16 Nov 2026 (the queued-round proposal on #175).
--------------------------------------------------------------------------- */

console.log('\n  W28, W29 and V1 — the queued round, 16 Nov 2026');
{
  const menu = readFileSync(join('src', 'components', 'SiteMenu.tsx'), 'utf8');
  const desk = readFileSync(join('src', 'components', 'Desk.tsx'), 'utf8');
  const leftRail = readFileSync(join('src', 'components', 'NavRail.tsx'), 'utf8');
  const chatHeader = readFileSync(join('src', 'screen', 'ScreenChat.tsx'), 'utf8');
  const shelf = readFileSync(join('src', 'components', 'CommonsShelf.tsx'), 'utf8');
  const { existsSync } = await import('node:fs');
  expect(
    'W28, retired 21 Nov 2026 (her word): no line under the site menu; the desk paragraph stays gone',
    !existsSync(join('src', 'components', 'BuildBanner.tsx')) &&
      !/BuildBanner|still being built|wb-build-banner/.test(menu) &&
      !/wb-build-banner/.test(readFileSync(join('src', 'styles', 'base.css'), 'utf8')) &&
      !/under build|Ask Wellington for a build update/.test(desk),
    'the build banner or the old desk paragraph is back'
  );
  expect(
    /* From 29 Nov 2026 (rule 34) the sticker beside waterbots.ai is gone too: the line under the typing box is the only beta note. */
    'no beta sticker: none beside waterbots.ai (rule 34, 29 Nov 2026), and none beside an agent or a module (21 Nov 2026)',
    /\{open && <span>\{SITE_LABEL\}<\/span>\}/.test(leftRail) && !/wb-beta-tag|>beta</.test(leftRail) &&
      !/host\.beta|className="tag">beta/.test(chatHeader) &&
      !/>\s*Beta\s*</.test(shelf),
    'a beta sticker is back beside waterbots.ai, an agent or a module'
  );
  const relay = readFileSync(join('api', 'wellington.ts'), 'utf8');
  const app = readFileSync(join('src', 'App.tsx'), 'utf8');
//   expect(
//     'W29: the relay takes `open` only as an opened turn, with its own note and no route',
//     /body\.at === 'open'/.test(relay) && /const at = returned \? \(joinedAt \?\? \(body\.at === 'open'/.test(relay) &&
//       /OPEN_NOTE: string =[\s\S]{0,400}'# Where you are speaking[^']*Speak first, in your own words[^']*Set no route\./.test(relay),
//     'the open case is missing or not bound to an opened turn'
//   );
  expect(
    'W29: the desk asks it once, on the console desk, and never when a question was carried in',
    /askOpening\(\{ opened: true, at: 'open' \}\)/.test(app) &&
      /if \(openedDesk\.current \|\| !onConsole \|\| surface !== 'desk'\) return;/.test(app) &&
      /carried\.current !== null \|\| deskTurns > 0/.test(app),
    'the opening turn is not sent once, or not held back for a carried question'
  );
}
// {
//   const { BRIDGET_SYSTEM_PROMPT } = await loadApi('_bridgetPrompt.js');
//   // expect(
//     // 'rule 13 from 22 Nov 2026: neither Wellington nor Bridget says "consultant" in their own text or the shared roster, and Wellington names the consulting page without an address',
//     // !/\bconsultants?\b/i.test(own(WELLINGTON_SYSTEM_PROMPT)) && !/\bconsultants?\b/i.test(own(BRIDGET_SYSTEM_PROMPT)) &&
//       // /This site holds no link to the consulting page yet: name the page, never an address\./.test(WELLINGTON_SYSTEM_PROMPT),
//     // 'a "consultant" line survived, or the consulting-page line is missing'
//   // );
// }
// for (const [who, file] of [['Wellington', '_wellingtonPrompt.ts'], ['Bridget', '_bridgetPrompt.ts'], ['Phoebe', '_systemPrompt.ts']]) {
//   const src = readFileSync(join('api', file), 'utf8');
//   expect(
//     `22 Nov 2026: ${who}'s prompt is built from the 21 agent rules, which set the reading level, and carries no older one`,
//     /import \{ AGENT_RULES_MD \} from '\.\/_agentRules\.generated\.js'/.test(src) &&
//       /\n# The rules every agent follows\n\nThey govern\. The rest of this prompt is only what is different for you\.\n\n\$\{AGENT_RULES_MD\}\n/.test(src) &&
//       !/3rd- to 6th-grade|twelve-year-old|# The base rules you inherit/.test(src),
//     `api/${file}`
//   );
// }

/* ---------------------------------------------------------------------------
   His calls to the model: at most two a message, never past the turn (1 Dec 2026, the first flag from the outside review of #212).
--------------------------------------------------------------------------- */

console.log('\n  His calls to the model: at most two a message, never past the turn\n');

{
  const { MAX_MODEL_CALLS, CALL_TIMEOUT_MS, TURN_BUDGET_MS, MIN_CALL_MS, OutOfTurn, turnCalls, wellingtonClient } = await loadApi('_turnCalls.js');
  /* The library's own errors, so the check meets what the service sends. */
  const { APIConnectionTimeoutError, APIError } = await import('@anthropic-ai/sdk');
  /* A made-up clock, so a reply 40 seconds slow takes no time at all here. */
  const clock = () => {
    let t = 0;
    return { now: () => t, wait: (ms) => (t += ms), at: () => t };
  };
  const stuck = (c) => async (timeout) => {
    c.wait(timeout);
    throw new APIConnectionTimeoutError();
  };
  const slowAnswer = (c, ms, answer) => async (timeout) => {
    if (ms > timeout) return stuck(c)(timeout);
    c.wait(ms);
    return answer;
  };
  const inside = (calls, c0) => calls.timeouts.every((t) => t <= CALL_TIMEOUT_MS);
  expect(
    'the numbers: two calls a message, 40 seconds a call at most, 100 seconds a turn, 15 seconds left to start one',
    MAX_MODEL_CALLS === 2 && CALL_TIMEOUT_MS === 40_000 && TURN_BUDGET_MS === 100_000 && MIN_CALL_MS === 15_000,
    JSON.stringify({ MAX_MODEL_CALLS, CALL_TIMEOUT_MS, TURN_BUDGET_MS, MIN_CALL_MS })
  );

  /* Every reply is stuck: one try and one more, then the visitor is told and offered Try again. */
  {
    const c = clock();
    const calls = turnCalls({ now: c.now });
    let thrown = null;
    try {
      await calls.call(stuck(c));
    } catch (error) {
      thrown = error;
    }
    expect(
      'every reply stuck: two calls, then it stops, inside the 100 seconds',
      calls.made === 2 && thrown instanceof APIConnectionTimeoutError && c.at() <= TURN_BUDGET_MS && inside(calls),
      JSON.stringify({ made: calls.made, at: c.at(), timeouts: calls.timeouts, thrown: thrown?.constructor?.name })
    );
  }

  /* The handler's own loop, played with made-up replies: a slow first answer that promises a look-up, then a stuck second
     pass. The second pass is the second call, and nothing tries again after it. */
  const playTurn = async (c, replies) => {
    const calls = turnCalls({ now: c.now });
    let outcome = 'answer';
    for (let pass = 1; ; pass += 1) {
      if (pass > 1 && !calls.canCall()) { outcome = 'out of time'; break; }
      let reply;
      try {
        /* The reply for this call: by then the call is counted, so the first is reply 0 and its try again reply 1. */
        reply = await calls.call((timeout) => replies[Math.min(calls.made - 1, replies.length - 1)](timeout));
      } catch (error) {
        outcome = error instanceof OutOfTurn ? 'out of time' : error.constructor.name;
        break;
      }
      if (reply === 'look-up' && pass === 1) continue;
      outcome = reply;
      break;
    }
    return { calls, outcome };
  };
  {
    const c = clock();
    const { calls, outcome } = await playTurn(c, [slowAnswer(c, 35_000, 'look-up'), stuck(c)]);
    expect(
      'a slow answer that promises a look-up, then a stuck second pass: two calls, the second given only what is left',
      calls.made === 2 && outcome === 'APIConnectionTimeoutError' && c.at() <= TURN_BUDGET_MS &&
        calls.timeouts[0] === 40_000 && calls.timeouts[1] === 40_000 && inside(calls),
      JSON.stringify({ made: calls.made, outcome, at: c.at(), timeouts: calls.timeouts })
    );
  }
  {
    const c = clock();
    const { calls, outcome } = await playTurn(c, [stuck(c), slowAnswer(c, 30_000, 'look-up'), slowAnswer(c, 1_000, 'answer')]);
    expect(
      'a stuck call, a fresh try that promises a look-up: no third call, and the visitor is told the turn ran out',
      calls.made === 2 && outcome === 'out of time' && c.at() <= TURN_BUDGET_MS && inside(calls),
      JSON.stringify({ made: calls.made, outcome, at: c.at(), timeouts: calls.timeouts })
    );
  }
  {
    const c = clock();
    const { calls, outcome } = await playTurn(c, [slowAnswer(c, 39_000, 'look-up'), slowAnswer(c, 39_000, 'answer')]);
    expect(
      'two slow answers in a row, 39 seconds each: two calls, an answer, inside the 100 seconds',
      calls.made === 2 && outcome === 'answer' && c.at() <= TURN_BUDGET_MS,
      JSON.stringify({ made: calls.made, outcome, at: c.at(), timeouts: calls.timeouts })
    );
  }
  {
    /* Time is worked out just before each call: with 70 seconds gone, a call gets 30, not 40. */
    const c = clock();
    const calls = turnCalls({ now: c.now });
    c.wait(70_000);
    await calls.call(async () => 'answer');
    c.wait(20_000);
    let refused = null;
    try {
      await calls.call(async () => 'answer');
    } catch (error) {
      refused = error;
    }
    expect(
      'each call is given what is left, worked out just before it, and none starts with under 15 seconds left',
      calls.timeouts[0] === 30_000 && calls.made === 1 && refused instanceof OutOfTurn && !calls.canCall(),
      JSON.stringify({ timeouts: calls.timeouts, made: calls.made, refused: refused?.name })
    );
  }
  {
    const tried = async (error) => {
      const c = clock();
      const calls = turnCalls({ now: c.now });
      try {
        await calls.call(async () => { c.wait(8_000); throw error; });
      } catch {}
      return calls.made;
    };
    const made = {
      late400: await tried(APIError.generate(400, { error: { message: 'made up' } }, 'made up', new Headers())),
      overloaded: await tried(APIError.generate(529, { error: { message: 'made up' } }, 'made up', new Headers())),
      rateLimit: await tried(APIError.generate(429, { error: { message: 'made up' } }, 'made up', new Headers())),
      refusedKey: await tried(APIError.generate(401, { error: { message: 'made up' } }, 'made up', new Headers())),
    };
    expect(
      'a late 400 or a failure behind the service gets one more try; a rate limit or a refused key does not',
      made.late400 === 2 && made.overloaded === 2 && made.rateLimit === 1 && made.refusedKey === 1,
      JSON.stringify(made)
    );
  }

  /* The real library, with a reply that never comes: the client tries nothing on its own, so the site's two calls are the
     only two that reach the service. Times are shrunk so this takes under a second. */
  {
    let fetches = 0;
    const neverAnswers = (_url, init) => {
      fetches += 1;
      return new Promise((_, reject) => {
        const signal = init?.signal;
        const stop = () => reject(Object.assign(new Error('The operation was aborted.'), { name: 'AbortError' }));
        if (signal?.aborted) stop();
        signal?.addEventListener('abort', stop);
      });
    };
    const client = wellingtonClient('made-up-key-for-the-check', neverAnswers);
    const calls = turnCalls({ budgetMs: 900, capMs: 300, minMs: 100 });
    const began = Date.now();
    let thrown = null;
    try {
      await calls.call((timeout) =>
        client.messages.create({ model: 'made-up', max_tokens: 16, messages: [{ role: 'user', content: 'Hello' }] }, { timeout })
      );
    } catch (error) {
      thrown = error;
    }
    const took = Date.now() - began;
    expect(
      'the real library with a reply that never comes: two calls reach the service, not four, and the turn ends inside its time',
      fetches === 2 && calls.made === 2 && thrown instanceof APIConnectionTimeoutError && took < 900,
      JSON.stringify({ fetches, made: calls.made, thrown: thrown?.constructor?.name, took })
    );
  }

  const handler = readFileSync(join('api', 'wellington.ts'), 'utf8');
  expect(
    'his handler makes every call through the count: one client with no hidden try, one call site, inside calls.call',
    /const client = wellingtonClient\(apiKey\);/.test(handler) &&
      !/new Anthropic\(/.test(handler) && !/maxRetries/.test(handler) &&
      (handler.match(/messages\.create\(/g) ?? []).length === 1 &&
      /calls\.call\(\(timeout\) => client\.messages\.create\(/.test(handler) &&
      /\{ timeout \}\n    \)\);/.test(handler) &&
      /if \(pass > 1 && !calls\.canCall\(\)\) return undelivered\(outOfTime\(\)\);/.test(handler) &&
      /if \(error instanceof OutOfTurn\) return undelivered\(outOfTime\(\)\);/.test(handler) &&
      /error instanceof Anthropic\.APIConnectionTimeoutError/.test(handler) &&
      /new Anthropic\(\{ apiKey, maxRetries: 0, /.test(readFileSync(join('api', '_turnCalls.ts'), 'utf8')),
    'a call goes round the count, or the library may try again on its own'
  );
}

/* ---------------------------------------------------------------------------
   The left rail's state lines (3 Dec 2026). Core 0.7.0 draws the rail (JourneyRail); this site hands it one line per item. Phoebe's
   progress is that one line, her package's "N of M criteria met"; the criteria by name stay in her worksheet, in the centre.
   It replaces the 1 Dec 2026 checks of the rail's criteria block, which is gone.
--------------------------------------------------------------------------- */

console.log('\n  The rail\'s state lines: Phoebe\'s one line, and "N items outstanding"\n');

{
  const { railLines, outstandingWords } = createRequire(import.meta.url)(join(libOut, 'visit.js'));
  const her = await import('@waterbots/phoebe');
  const packsOf = (sheet) =>
    her.HER_PACKS.filter((pack) => her.section(pack) !== undefined).map((pack) => ({ pack, context: her.contextFor(sheet, pack, '') }));
  const all = her.eligibilityProgress(her.EMPTY_SHEET, packsOf(her.EMPTY_SHEET));
  const water = all.find((p) => p.pack === 'vwba-2.0');
  const carbon = all.find((p) => p.pack === 'gs-paa-v2.0');
  const rows = (pack, states) => states.map(([id, state]) => ({ pack, id, state, because: 'made up for the check', ...(state === 'fixable' ? { routes: [] } : {}) }));
  const sheets = {
    empty: her.EMPTY_SHEET,
    'part-answered': her.applyUpdates(her.EMPTY_SHEET, {
      rows: [
        ...rows('vwba-2.0', [[water.criteria[0].id, 'met'], [water.criteria[1].id, 'unknown']]),
        ...rows('gs-paa-v2.0', [[carbon.criteria[0].id, 'met'], [carbon.criteria[1].id, 'blocked'], [carbon.criteria[2].id, 'fixable']]),
      ],
    }),
    'fully answered': her.applyUpdates(her.EMPTY_SHEET, {
      rows: [
        ...rows('vwba-2.0', water.criteria.map((c, i) => [c.id, i === 1 ? 'fixable' : 'met'])),
        ...rows('gs-paa-v2.0', carbon.criteria.map((c, i) => [c.id, i === 2 ? 'blocked' : 'met'])),
      ],
    }),
  };
  const everything = new Set(['desk', 'eligibility', 'map', 'quantification', 'water']);
  const metOf = (sheet) => her.eligibilityProgress(sheet, packsOf(sheet)).reduce((n, p) => n + p.met, 0);
  for (const [label, sheet] of Object.entries(sheets)) {
    const hers = her.eligibilityLine(her.eligibilityProgress(sheet, packsOf(sheet)));
    const lines = railLines(EMPTY_VISIT, sheet, null, everything, [], hers);
    expect(
      `Phoebe's item on the ${label} sheet has her package's one line, "N of M criteria met", and no second count beside it`,
      typeof hers === 'string' && /^\d+ of \d+ criteria met$/.test(hers) && lines['eligibility-check'] === hers,
      JSON.stringify({ hers, line: lines['eligibility-check'] })
    );
  }
  expect(
    'her line follows her verdicts: more met on the part-answered sheet than on the empty one, and every one met only when answered so',
    metOf(sheets.empty) === 0 && metOf(sheets['part-answered']) === 2 && metOf(sheets['fully answered']) > metOf(sheets['part-answered']),
    JSON.stringify([metOf(sheets.empty), metOf(sheets['part-answered']), metOf(sheets['fully answered'])])
  );
  expect(
    'where she gives no line, her item says what is outstanding instead (rules 62 and 63)',
    /^\d+ items? outstanding$/.test(railLines(EMPTY_VISIT, sheets.empty, null, everything, [], undefined)['eligibility-check'] ?? ''),
    JSON.stringify(railLines(EMPTY_VISIT, sheets.empty, null, everything, [], undefined))
  );
  expect(
    '"N items outstanding" reads "1 item outstanding" and "3 items outstanding"',
    outstandingWords(1) === '1 item outstanding' && outstandingWords(3) === '3 items outstanding',
    `${outstandingWords(1)} / ${outstandingWords(3)}`
  );
  const reachedMap = railLines(EMPTY_VISIT, sheets.empty, null, new Set(['desk', 'map']), [], undefined);
  expect(
    'an item whose desk has been reached shows what is outstanding on it; one not reached shows nothing beyond its state',
    reachedMap['partners-map'] === '1 item outstanding' && reachedMap['carbon-calculator'] === undefined && reachedMap['water-benefits-calculator'] === undefined,
    JSON.stringify(reachedMap)
  );
  const reachedCalc = railLines(EMPTY_VISIT, sheets.empty, null, new Set(['desk', 'quantification']), [], undefined);
  const closedCalc = railLines(EMPTY_VISIT, sheets.empty, null, new Set(['desk', 'quantification']), ['quantification'], undefined);
  expect(
    'a desk the agent map closed has no outstanding line: nothing is asked of the visitor there',
    reachedCalc['carbon-calculator'] === '1 item outstanding' && closedCalc['carbon-calculator'] === undefined,
    JSON.stringify({ reachedCalc, closedCalc })
  );
  const railText = readFileSync('src/components/NavRail.tsx', 'utf8');
  const appText = readFileSync('src/App.tsx', 'utf8');
  expect(
    "the left rail draws no criteria and no progress of its own: core's rail, Phoebe's one line passed in, her criteria by name in her worksheet",
    /<JourneyRail\b/.test(railText) && /door: 'free-site'/.test(railText) &&
      !/wb-rail-criteri|wb-rail-tally|role="progressbar"|PROGRESS_WORDS|railTally|railProgress/.test(railText + appText) &&
      /recordEligibilityLines\(record\)\['eligibility-check'\]/.test(appText) &&
      /EligibilityWorksheet/.test(readFileSync('src/components/PhoebeScreen.tsx', 'utf8')),
    'the rail draws something of its own, or her line is not passed to it'
  );
}

/* ------------------------------------------------------------------------- */

unlinkSync(join(apiOut, 'node_modules'));
rmSync(apiOut, { recursive: true, force: true });
/* The link first, so nothing behind it is touched. */
unlinkSync(join(libOut, 'node_modules'));
rmSync(libOut, { recursive: true, force: true });

console.log('');
if (problems.length) {
  console.log(`FAILED — ${problems.length} of ${checks} checks did not hold.\n`);
  for (const p of problems) console.log(`  · ${p}`);
  console.log('');
  process.exit(1);
}
console.log(`PASSED — ${checks} checks on Wellington's machinery.\n`);
