/**
 * THE JOURNEY TEST (core 0.8.0, 6 Dec 2026): a made-up project is walked through every agent on RECORDED answers, and the questions
 * are counted. Core's own `runWalk` does the walking, on core's own rules: the agent map says who is called, the fact table says who
 * asks what. Nothing here calls a model, so it costs nothing and runs on every pull request. A live run (the real models, on the one
 * test workspace capped at 20 dollars a month) happens only when the maintainer asks.
 *
 * WHAT IT HOLDS THIS SITE TO:
 *   - no fact is asked twice, by anyone;
 *   - the team lead asks where the water comes from first: from core 0.9.0 nobody is asked the type, which core works out from the facts;
 *   - nobody asks the project's name, and nobody asks the country when the pin gives it;
 *   - with no pin the carbon agent asks the country once;
 *   - what the visitor volunteered up front is never asked for again;
 *   - the walk reaches its end on the recorded answers.
 *
 * Run:  node scripts/check-journey.mjs
 */

import { countQuestions, runWalk } from '@waterbots/core/walk';

let failed = 0;
function expect(what, ok, detail = '') {
  if (ok) console.log(`  ok    ${what}`);
  else {
    failed += 1;
    console.log(`  FAIL  ${what}${detail ? ` — ${detail}` : ''}`);
  }
}


/* THE RECORDED ANSWERS: what a made-up visitor says to each question, by the fact it asks. */
const source = { by: 'phoebe', note: 'recorded' };
const likely = { reading: 'likely', reason: 'recorded', wouldChange: 'recorded', source };
const unlikely = { ...likely, reading: 'unlikely' };
/* Core's walk reads every pathway; this site reads two, and the others are recorded as not for this project. */
const readings = { carbon: likely, vwba: likely, wqba: unlikely, 'wash-ba': unlikely };
const answers = {
  name: { name: 'A made-up village borehole' },
  type: { type: 'C-11' },
  waterSource: { waterSource: 'new' },
  treatment: { treatment: 'none' },
  sourceSafe: { sourceSafe: true },
  homeUse: { homeUse: 'yes' },
  placeWords: { placeWords: 'Near Nakuru' },
  country: { country: 'KEN' },
  accessLevel: { accessLevel: 'full' },
  pumpPower: { pumpPower: 'solar' },
  lpcd: { lpcd: 20 },
  withoutProjectM3PerYear: { withoutProjectM3PerYear: 1500 },
  'population.served': { population: { mode: 'people', served: 2400 } },
  'population.mode': { population: { mode: 'people', served: 2400 } },
};
/* What the visitor says in their first words, before anyone asks. */
const volunteered = { does: 'Pipes a new borehole to a village', stage: 'paper', creditedUnderV1: false };
const pin = { id: 1, level: 4, areaKm2: 100, stressLabel: 'High', point: { lat: -1.0, lng: 36.0 } };

function report(label, result) {
  const counts = countQuestions(result.asked);
  console.log(`  ${label}: ${result.asked.length} questions — ${JSON.stringify(counts)}; asked: ${result.asked.map((a) => `${a.agent}:${a.fact}`).join(', ') || 'none'}`);
}

console.log('\nThe made-up project: a new borehole, piped to a village, with a pin');
const pinned = runWalk({ volunteered, answers, readings, pin });
report('with a pin', pinned);
expect('the walk reaches its end on the recorded answers', pinned.stuckOn === null, `stuck on ${pinned.stuckOn}`);
expect('no fact is asked twice', pinned.askedTwice.length === 0, pinned.askedTwice.join(', '));
/* From core 0.9.0 the type is never asked: core works it out from the source, the treatment and the home use (14 Dec 2026). */
/* From core 0.12.7 the team lead gathers the name, a decent description and people served first, on every project (F1.120, 25 Dec 2026). */
const leadAsks = pinned.asked.filter((a) => a.agent === 'wellington').map((a) => a.fact);
expect('the team lead asks the name and people served, then the source, and never the type', leadAsks[0] === 'name' && leadAsks[1] === 'population.served' && leadAsks[2] === 'waterSource' && !pinned.asked.some((a) => a.fact === 'type'), leadAsks.join(', '));
expect('what the visitor volunteered is never asked', !pinned.asked.some((a) => ['does', 'stage', 'creditedUnderV1'].includes(a.fact)));
expect('the country comes from the pin, so nobody asks it', !pinned.asked.some((a) => a.fact === 'country') && pinned.record.place.country !== undefined, `country: ${pinned.record.place.country?.value}`);
expect('Phoebe asks nothing the record holds', (countQuestions(pinned.asked).phoebe ?? 0) === 0);

console.log('\nThe same project with no pin');
const unpinned = runWalk({ volunteered, answers, readings });
report('with no pin', unpinned);
expect('the walk reaches its end', unpinned.stuckOn === null, `stuck on ${unpinned.stuckOn}`);
expect('with no pin the carbon agent asks the country, once', unpinned.asked.filter((a) => a.fact === 'country').length === 1 && unpinned.asked.find((a) => a.fact === 'country')?.agent === 'calvin');
expect('no fact is asked twice', unpinned.askedTwice.length === 0, unpinned.askedTwice.join(', '));

/* "A project that is not drinking water" was a type answered up front. From core 0.9.0 there is no type to answer: the source and the
   treatment are what core works the type out from, so they are asked of every project (14 Dec 2026). */

/* THE PROJECT OF THE PAID WALK OF 6 DEC 2026 (core 0.8.2): a source people already use, not safe before treatment, treated with chlorine where
   people collect the water (core's "central": in the community), and used for drinking. Her ruling is saved when her check is done, and a
   likely reading brings Violet in after it, with the source not safe counted (K4, F1.70). */
console.log('\nThe walk project: an existing source, not safe, chlorinated at community pumps, used for drinking');
const walkAnswers = {
  ...answers,
  waterSource: { waterSource: 'existing' },
  treatment: { treatment: 'central' },
  sourceSafe: { sourceSafe: false },
  homeUse: { homeUse: 'yes' },
  publicPiped: { publicPiped: false },
  pipedShownUnsafe: { pipedShownUnsafe: false },
  outThreeMonths: { outThreeMonths: false },
  repairPlanned: { repairPlanned: false },
  noRepairThreeMonths: { noRepairThreeMonths: false },
};
/* The person says the source is not safe in their first words, as they did on the walk. */
const walkVolunteered = { ...volunteered, sourceSafe: false };
const walked = runWalk({ volunteered: walkVolunteered, answers: walkAnswers, readings, pin });
report('the walk project', walked);
expect('the walk reaches its end', walked.stuckOn === null, `stuck on ${walked.stuckOn}`);
expect('no fact is asked twice', walked.askedTwice.length === 0, walked.askedTwice.join(', '));
expect('the source is the person\'s own word, never filled for them', walked.record.facts.waterSource?.value === 'existing');
expect('Violet joins after Phoebe\'s check', walked.called.includes('violet') && walked.called.indexOf('phoebe') !== -1 && walked.called.indexOf('violet') > walked.called.indexOf('phoebe'), `called: ${walked.called.join(', ')}`);
expect('Phoebe asks nothing the record holds', (countQuestions(walked.asked).phoebe ?? 0) === 0);
/* NOT SAID UP FRONT (core 0.8.3): the safety of the source decides the water method, so it is asked once and Violet then joins. */
const unsaid = runWalk({ volunteered, answers: walkAnswers, readings, pin });
report('safety not said', unsaid);
expect('left unsaid, the safety of the source is asked once', unsaid.asked.filter((a) => a.fact === 'sourceSafe').length === 1, unsaid.asked.map((a) => a.fact).join(', '));
expect('and Violet then joins, with no fact asked twice', unsaid.called.includes('violet') && unsaid.askedTwice.length === 0 && unsaid.stuckOn === null, `called: ${unsaid.called.join(', ')}; stuck on ${unsaid.stuckOn}`);
/* Her check ends with every pathway unlikely or none likely: nobody joins, and the way on is the report or the sign-up, not "no path". */
const noneLikely = runWalk({ volunteered: walkVolunteered, answers: walkAnswers, readings: { carbon: unlikely, vwba: unlikely, wqba: unlikely, 'wash-ba': unlikely }, pin });
expect('with no pathway likely no calculator joins', !noneLikely.called.includes('violet') && !noneLikely.called.includes('calvin'), `called: ${noneLikely.called.join(', ')}`);

if (failed > 0) {
  console.log(`\nFAILED — ${failed} journey checks did not hold.`);
  process.exit(1);
}
console.log('\nPASSED — the journey test on recorded answers.');
