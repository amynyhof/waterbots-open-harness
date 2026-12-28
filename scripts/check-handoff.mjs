/**
 * Gate: the bridge seals what was ruled and nothing else, keeps it for an
 * hour, counts to ten, and fails closed where it must.
 *
 * WHY THIS EXISTS. The bridge (item S7) is the one place a visitor's work
 * leaves this site, and the contract says exactly what may cross: the four
 * record fields with their source tags, the pin as ids, the worksheet's
 * states and ways forward, each pack's answers with the pack's own word for
 * where it stands, and a timestamp. Never a computed number, never the
 * conversation. That line is enforced in api/_handoff.ts, and a line in code
 * is a claim until something checks it. This checks it, in a couple of
 * seconds, with the same files that deploy.
 *
 * IT RUNS THE REAL CODE AGAINST A STAND-IN STORE, the way check-cap.mjs does.
 * The stand-in answers the store commands the bridge uses — SET with an
 * expiry and no-overwrite, GETDEL, and the counter's INCR/DECR/EXPIRE — and
 * nothing it holds ever reaches a visitor. The sample seal below is a test
 * stand-in under the maintainer's ruling of 25 Aug 2026, not data shown to
 * anyone.
 *
 * WHAT IT CANNOT CHECK. That the real store answers SET ... NX and GETDEL the
 * way the stand-in does. The only proof of that is the deployed address.
 */

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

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

/* ---------------------------------------------------------------------------
   Compile the api folder as the platform would see it.
--------------------------------------------------------------------------- */

const out = mkdtempSync(join(tmpdir(), 'wb-api-'));

const compile = spawnSync(
  process.execPath,
  [
    join('node_modules', 'typescript', 'bin', 'tsc'),
    '-p',
    'tsconfig.api.json',
    '--noEmit',
    'false',
    '--outDir',
    out,
    '--composite',
    'false',
    '--declaration',
    'false',
  ],
  { encoding: 'utf8' }
);

if (compile.status !== 0) {
  console.error('\n  FAILED — api/ did not compile, so nothing below could be checked.\n');
  console.error(compile.stdout || compile.stderr);
  try { unlinkSync(join(out, 'node_modules')); } catch {}
rmSync(out, { recursive: true, force: true });
  process.exit(1);
}

writeFileSync(join(out, 'package.json'), '{"type":"module"}');
/* The seal's reader uses core's lists from 26 Nov 2026 (@waterbots/core 0.4.0), so the compiled folder sees this site's
   installed packages through a link, as check-calvin-package does. */
symlinkSync(join(process.cwd(), 'node_modules'), join(out, 'node_modules'), 'junction');
const load = (name) => import(pathToFileURL(join(out, name)).href);

/* ---------------------------------------------------------------------------
   The stand-in store.
--------------------------------------------------------------------------- */

const numbers = new Map();
const values = new Map();
const expiries = new Map();
let refuseNextSet = false;

const server = createServer((req, res) => {
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    let commands;
    try {
      commands = JSON.parse(body);
    } catch {
      res.statusCode = 400;
      res.end('[]');
      return;
    }
    const results = commands.map(([verb, key, ...args]) => {
      switch (verb) {
        case 'INCR':
          numbers.set(key, (numbers.get(key) ?? 0) + 1);
          return { result: numbers.get(key) };
        case 'DECR':
          numbers.set(key, (numbers.get(key) ?? 0) - 1);
          return { result: numbers.get(key) };
        case 'EXPIRE':
          expiries.set(key, Number(args[0]));
          return { result: 1 };
        case 'SET': {
          if (refuseNextSet) {
            refuseNextSet = false;
            return { error: 'the stand-in store refused this write on purpose' };
          }
          const [value, ...options] = args;
          const nx = options.includes('NX');
          const ex = options.indexOf('EX');
          if (nx && values.has(key)) return { result: null };
          values.set(key, value);
          if (ex >= 0) expiries.set(key, Number(options[ex + 1]));
          return { result: 'OK' };
        }
        case 'GETDEL': {
          const value = values.get(key) ?? null;
          values.delete(key);
          return { result: value };
        }
        default:
          return { error: `the stand-in store was asked for ${verb}, which it does not know` };
      }
    });
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(results));
  });
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

process.env.KV_REST_API_URL = `http://127.0.0.1:${port}`;
process.env.KV_REST_API_TOKEN = 'stand-in';
process.env.PHOEBE_VISITOR_SALT = 'a-test-secret-that-is-not-the-real-one';
delete process.env.VERCEL;

/* THE STAND-IN MAIL PROVIDER (item A18, 26 Sep 2026). A ticked box sends an
   email through the provider's one HTTPS address. Here that address is
   answered by this script, which records what would have been sent and never
   sends it; the key below is a stand-in, not the real one. */
const MAIL_KEY = 'a-test-mail-key-that-is-not-the-real-one';
process.env.RESEND_API_KEY = MAIL_KEY;
const mails = [];
let failNextMail = false;
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url) === 'https://api.resend.com/emails') {
    mails.push({ auth: init.headers.authorization, ...JSON.parse(init.body) });
    if (failNextMail) {
      failNextMail = false;
      return new Response('{"message":"the stand-in provider refused on purpose"}', { status: 500 });
    }
    return new Response('{"id":"stand-in"}', { status: 200 });
  }
  return realFetch(url, init);
};

const sealRoute = await load('handoff/index.js');
const { TICKET_PATTERN, TICKET_TTL_SECONDS, MAX_SEAL_BYTES, MAX_HUMAN_NOTE_CHARS, readSeal, sealKey } = await load('_handoff.js');
const { HANDOFF_DAILY_CAP } = await load('_cap.js');

/* THE SEAL IS CORE'S (core 0.8.0 and 0.8.1): written by core's `writeSeal`, read by core's `readSeal`. Core 0.8.1 loads under plain Node,
   so this check calls both directly. */
const { SEAL_SHAPE, SEAL_LIMITS, writeSeal, readSeal: readCoreSeal } = await import('@waterbots/core/seal');
const { newProjectRecord, addGivenFacts, WORKED_TYPE_NOTE } = await import('@waterbots/core/record');

/* ---------------------------------------------------------------------------
   A sample seal — a test stand-in, never shown to anyone. Made by core's own writer from a made-up record.
--------------------------------------------------------------------------- */

const madeUpRecord = () =>
  addGivenFacts(newProjectRecord(), 'wellington', {
    does: 'Protects a spring and pipes it to a village',
    type: 'C-19',
    stage: 'paper',
    name: 'Test spring',
    placeWords: 'Near Nakuru',
    population: { mode: 'households', served: 240 },
    waterSource: 'existing',
    treatment: 'none',
    sourceSafe: true,
  }).record;
const SAMPLE_PACK = {
  key: 'vwba-d3',
  name: 'VWBA 2.0 · D-3 Volume Provided',
  status: 'incomplete',
  workedExample: false,
  answers: { households: '120', litresPerDay: '40' },
};
const sample = () => writeSeal({ record: madeUpRecord(), sealedAt: '2026-12-06T09:00:00.000Z', packs: [SAMPLE_PACK] });

const post = (body, address = '203.0.113.7') =>
  sealRoute.POST(
    new Request('https://example.invalid/api/handoff', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-vercel-forwarded-for': address },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
  );

/* ---------------------------------------------------------------------------
   A good seal goes in.
--------------------------------------------------------------------------- */

console.log('\n  A good seal goes in\n');

const first = await post(sample());
const firstBody = await first.json();

expect('a good seal is accepted', first.status === 200, `got ${first.status}: ${JSON.stringify(firstBody)}`);
expect(
  'the ticket is 32 characters in the URL-safe alphabet, inside the 16 to 128 production accepts',
  typeof firstBody.ticketId === 'string' && firstBody.ticketId.length === 32 && TICKET_PATTERN.test(firstBody.ticketId),
  `got "${firstBody.ticketId}"`
);
expect(
  'the answer says when the seal expires, an hour from now',
  firstBody.expiresInSeconds === TICKET_TTL_SECONDS && typeof firstBody.expiresAt === 'string',
  `got ${JSON.stringify(firstBody)}`
);
expect('the answer is not cached anywhere on the way', first.headers.get('cache-control') === 'no-store', `got ${first.headers.get('cache-control')}`);

const storedKey = sealKey(firstBody.ticketId);
const stored = values.get(storedKey);
expect('the seal is stored under its ticket', typeof stored === 'string', `nothing under ${storedKey}`);
expect('the store is told to forget it after an hour', expiries.get(storedKey) === TICKET_TTL_SECONDS, `got ${expiries.get(storedKey)}`);

const parsed = stored ? JSON.parse(stored) : {};
expect(
  'what is stored names core’s shape and carries a sealed-at timestamp written by the server',
  parsed.shape === SEAL_SHAPE && typeof parsed.sealedAt === 'string' && !Number.isNaN(Date.parse(parsed.sealedAt)) && parsed.sealedAt !== sample().sealedAt,
  `got shape ${parsed.shape}, sealedAt ${parsed.sealedAt}`
);
expect(
  'what is stored is the seal as sent — the facts, the ticket, the pin, her rows, the packs',
  JSON.stringify({ ...parsed, sealedAt: '' }) === JSON.stringify({ ...sample(), sealedAt: '' }),
  'the stored seal differs from what was sent'
);
expect(
  'what is stored holds only the keys core’s seal holds',
  Object.keys(parsed).sort().join(',') === 'eligibility,facts,packs,pin,sealedAt,shape,ticket',
  `got ${Object.keys(parsed).join(', ')}`
);

/* ---------------------------------------------------------------------------
   Anything beyond the contract is refused whole.
--------------------------------------------------------------------------- */

console.log('\n  Anything beyond the contract is refused whole\n');

const before = values.size;
const countersBefore = numbers.size;

const refused = async (label, body, expectedStatus, mention) => {
  const response = await post(body, '198.51.100.20');
  const payload = await response.json();
  expect(
    label,
    response.status === expectedStatus && String(payload.error).includes(mention),
    `got ${response.status}: ${payload.error}`
  );
};

/* CORE'S READER REFUSES WHOLE (core 0.8.0): a key its shape does not list at any depth, a seal past a limit, a shape it does not know, a body
   that is not a seal. This site holds no field list of its own, so these checks hold the site to core's refusals, not to a list here. */
await refused('a seal carrying the conversation is turned away', { ...sample(), messages: [{ role: 'user', content: 'hi' }] }, 400, 'seal.messages');
await refused(
  'a seal carrying a computed figure inside a pack is turned away',
  (() => {
    const s = sample();
    s.packs[0].figures = [{ value: 1234 }];
    return s;
  })(),
  400,
  'figures'
);
await refused(
  'a seal carrying a headline number is turned away',
  (() => {
    const s = sample();
    s.packs[0].headline = 1234;
    return s;
  })(),
  400,
  'headline'
);
await refused('a retired word in the facts is turned away: no kind, no class', { ...sample(), facts: { ...sample().facts, kind: 'water' } }, 400, 'facts.kind');
await refused('a seal of another shape is turned away', { ...sample(), shape: 'not-a-shape' }, 400, 'shape');
await refused('a seal with no facts is turned away', { shape: SEAL_SHAPE }, 400, 'no facts');
await refused('a body that is not a seal at all is turned away', '"just a string"', 400, 'not a seal');
await refused('an unreadable body is turned away', '{not json', 400, 'could not be read');
await refused('a body heavier than a seal can be is turned away', 'x'.repeat(MAX_SEAL_BYTES + 1), 413, 'more than');
await refused(
  'too many packs is refused, not cut',
  { ...sample(), packs: Array.from({ length: SEAL_LIMITS.packs + 1 }, (_, i) => ({ ...SAMPLE_PACK, key: `pack-${i}` })) },
  400,
  'longer or more'
);
await refused(
  'the seal this site sent before core held the shape is not taken',
  {
    shape: 'waterbots-open-harness/handoff/2',
    sealedAt: '2026-12-01T00:00:00.000Z',
    record: { does: { value: 'a', source: 'chat' }, type: { value: 'C-19', source: 'chat' }, stage: { value: 'paper', source: 'chat' }, kind: { value: 'both', source: 'chat' }, place: { value: 'p', source: 'typed' }, name: { value: 'n', source: 'typed' } },
    kindTicket: { rules: 1, ruling: null },
    pin: null,
    worksheet: [{ number: 1, state: 'met' }],
    packs: [],
  },
  400,
  'shape only'
);

/* THE DOOR TO A PERSON, item A18, 26 Sep 2026: a note over core's cap is refused, not cut. */
await refused(
  'a note over its cap is refused, not cut',
  { ...sample(), wantsHuman: true, humanNote: 'x'.repeat(MAX_HUMAN_NOTE_CHARS + 1) },
  400,
  'humanNote'
);

expect('none of those refusals stored anything', values.size === before, `the store grew from ${before} to ${values.size}`);


expect(
  'none of those refusals counted against anyone — shape is checked before the cap is charged',
  numbers.size === countersBefore,
  `the counters grew from ${countersBefore} to ${numbers.size}`
);

/* Her saved ruling crosses in the ticket as core's writer puts it, and core's reader decides what it is. One that is not a ruling of today's
   rule is turned away, because it means a sender that is not this site's. Posted after the refusal blocks, which prove refusals store and count nothing. */
const { ruleOn } = await import('@waterbots/core/agentMap');
const withRuling = (ruling) => {
  const s = sample();
  s.ticket.ruling = ruling;
  return s;
};
const ruled = ruleOn(newProjectRecord());
const rulingBody = await (await post(withRuling(ruled), '203.0.113.41')).json();
const rulingStored = JSON.parse(values.get(sealKey(rulingBody.ticketId)) ?? '{}');
expect(
  'her saved ruling is stored with the screening exactly as sent',
  JSON.stringify(rulingStored.ticket?.ruling) === JSON.stringify(ruled),
  'the stored ruling differs from the one sent'
);
await refused('a ruling of another version is turned away', withRuling({ ...ruled, version: 99 }), 400, 'ruling');
await refused('something that is not a ruling is turned away', withRuling({ pathways: 'all' }), 400, 'ruling');
await refused('a ruling made up of anything else is turned away', withRuling('in play'), 400, 'ruling');
/* A SEAL WITH A BAD VALUE IS REFUSED WHOLE (core 0.8.2, why "bad value"): a type outside the list, or a population that is not a number, is
   never dropped and read on; the person is told, and nothing is stored or counted. */
{
  const badType = sample();
  badType.facts.type = { value: 'C-999', source: badType.facts.type?.source ?? { by: 'wellington' } };
  const badRead = readSeal(badType);
  expect('a type outside core\'s list refuses the whole seal', 'problem' in badRead && /value/.test(badRead.problem), JSON.stringify(badRead).slice(0, 200));
  await refused('a seal carrying a type outside the list is turned away', badType, 400, 'value');
}
const noRulingBody = await (await post(sample(), '203.0.113.42')).json();
const noRulingStored = JSON.parse(values.get(sealKey(noRulingBody.ticketId)) ?? '{}');
expect('a screening sent with no ruling is stored as having none', noRulingStored.ticket?.ruling === null, 'it was not stored as null');

/* Her older rows and a pack cross on a second save (core 0.8.1: `olderRows` and `packs` are keys of the shape). */
{
  const withOlder = { ...sample(), olderRows: [{ number: 1, state: 'met' }, { number: 2, state: 'not-yet', routeForward: 'Show the basin has a published stress reading.' }] };
  const read = readSeal(withOlder);
  expect('a seal carrying older rows and a pack is accepted and the rows reach the record', 'seal' in read && read.record.olderRows?.length === 2 && read.record.packs?.length === 1, JSON.stringify(read).slice(0, 300));
  expect('the older rows go through the route and are stored as sent', (await post(withOlder, '198.51.100.22')).status === 200, 'a seal with older rows was refused');
}

/* The reader on its own, so the client's check can lean on it too. */
expect('readSeal accepts the sample', 'seal' in readSeal(sample()), JSON.stringify(readSeal(sample())));
expect('a null pin is a real answer', 'seal' in readSeal({ ...sample(), pin: null }), JSON.stringify(readSeal({ ...sample(), pin: null })));

const asked = await post({ ...sample(), wantsHuman: true, humanNote: 'The sponsor cannot change the design.' }, '203.0.113.30');
const askedBody = await asked.json();
const askedStored = JSON.parse(values.get(sealKey(askedBody.ticketId)) ?? '{}');
expect(
  'a seal asking for a person is accepted and stored with the ask and the note, and nothing else new',
  asked.status === 200 &&
    askedStored.wantsHuman === true &&
    askedStored.humanNote === 'The sponsor cannot change the design.' &&
    Object.keys(askedStored).sort().join(',') === 'eligibility,facts,humanNote,packs,pin,sealedAt,shape,ticket,wantsHuman',
  `got ${asked.status}: ${JSON.stringify(askedStored).slice(0, 200)}`
);
expect(
  'a request for a person sends one email to the team, in plain words',
  mails.length === 1 && mails[0].to.join() === 'hello@waterbots.ai' && mails[0].auth === `Bearer ${MAIL_KEY}`,
  JSON.stringify(mails)
);
expect(
  'the email carries the project, its type and stage, each pathway, and the note',
  /Project: Test spring/.test(mails[0]?.text ?? '') &&
    /Where: Near Nakuru/.test(mails[0]?.text ?? '') &&
    /Type: C-19, /.test(mails[0]?.text ?? '') &&
    /Stage: planning/.test(mails[0]?.text ?? '') &&
    /Volumetric water benefits: More to learn\./.test(mails[0]?.text ?? '') &&
    /Carbon credits: More to learn\./.test(mails[0]?.text ?? '') &&
    /The sponsor cannot change the design\./.test(mails[0]?.text ?? ''),
  mails[0]?.text
);
expect(
  'the email carries nothing else — not what it does, not the pin’s ids, not the ticket',
  !/Protects a spring/.test(mails[0]?.text ?? '') &&
    !/142534/.test(mails[0]?.text ?? '') &&
    !(mails[0]?.text ?? '').includes(askedBody.ticketId),
  mails[0]?.text
);
expect(
  'an ask with no note is a real ask',
  'seal' in readSeal({ ...sample(), wantsHuman: true }),
  JSON.stringify(readSeal({ ...sample(), wantsHuman: true }))
);

/* The rows for the team, and what happens when the email cannot go. */
console.log('\n  The email to the team\n');

const forTeam = () => [
  {
    pack: 'vwba-2.0',
    states: { W1: 'applies', W2: 'applies', '1': 'met', '4': 'blocked' },
    blocked: { '4': 'The permit requires this treatment by law, so it cannot be counted as additional.' },
    sorts: [],
  },
  { pack: 'gs-paa-v2.0', states: { T1: 'does-not-apply' }, blocked: {}, sorts: [] },
];
const person = () => ({ ...sample(), wantsHuman: true, humanNote: 'Could part of the treatment go beyond the permit?' });

mails.length = 0;
const withRows = await post({ ...person(), forTeam: forTeam() }, '203.0.113.31');
const withRowsBody = await withRows.json();
const withRowsStored = JSON.parse(values.get(sealKey(withRowsBody.ticketId)) ?? '{}');
const mailText = mails[0]?.text ?? '';
expect(
  'the read is worked out on the server from the rows: likely not, with the Blocked row and the card’s reason',
  withRows.status === 200 &&
    /Volumetric water benefits: Unlikely\./.test(mailText) &&
    /Blocked: .+ — The permit requires this treatment by law/.test(mailText),
  mailText
);
expect(
  'the email carries no visitor contact, and says the team replies from the paid site once they sign up',
  /will appear on the paid site once the visitor signs up, and the team replies from there/.test(mailText) &&
    !/@(?!waterbots\.ai)/.test(mailText),
  mailText
);
expect('a pathway that does not apply says so and nothing more', /Carbon credits: Does not apply\./.test(mailText), mailText);
expect(
  'the rows for the team are never stored — the seal production claims is unchanged',
  !('forTeam' in withRowsStored) && withRowsStored.wantsHuman === true,
  Object.keys(withRowsStored).join(', ')
);
if (process.env.SHOW_TEAM_MAIL) {
  console.log(`\n--- the email as captured ---\nTo: ${mails[0].to.join()}\nFrom: ${mails[0].from}\nSubject: ${mails[0].subject}\n\n${mailText}\n--- end ---\n`);
}

await refused('rows for the team without a tick are turned away', { ...sample(), forTeam: forTeam() }, 400, 'forTeam is present without wantsHuman');
await refused(
  'a row that is not on that pathway is turned away',
  { ...person(), forTeam: [{ pack: 'vwba-2.0', states: { '99': 'met' }, blocked: {}, sorts: [] }] },
  400,
  'row "99"'
);
await refused(
  'a reason on a row that is not Blocked is turned away',
  { ...person(), forTeam: [{ pack: 'vwba-2.0', states: { '4': 'met' }, blocked: { '4': 'x' }, sorts: [] }] },
  400,
  'not Blocked'
);
await refused(
  'a state that is not a state is turned away',
  { ...person(), forTeam: [{ pack: 'vwba-2.0', states: { '4': 'nearly' }, blocked: {}, sorts: [] }] },
  400,
  'is not a state'
);

mails.length = 0;
await post(sample(), '203.0.113.32');
expect('an unticked save sends no email', mails.length === 0, `${mails.length} sent`);

const storedBeforeFail = values.size;
failNextMail = true;
const mailFailed = await post({ ...person(), forTeam: forTeam() }, '203.0.113.33');
const mailFailedBody = await mailFailed.json();
expect(
  'when the email does not go, the save is taken back and the visitor is told nothing was saved',
  mailFailed.status === 502 && /nothing was saved/.test(mailFailedBody.error) && values.size === storedBeforeFail,
  `got ${mailFailed.status}: ${mailFailedBody.error}; store ${storedBeforeFail} → ${values.size}`
);
expect(
  'and that visitor’s count is given back',
  [...numbers.entries()].some(([k, n]) => k.startsWith('handoff:count:') && n === 0),
  'no refunded count found'
);

delete process.env.RESEND_API_KEY;
mails.length = 0;
const storedBeforeNoKey = values.size;
const noKey = await post({ ...person(), forTeam: forTeam() }, '203.0.113.34');
const noKeyBody = await noKey.json();
expect(
  'with no mail key, a ticked save is refused whole, says how to save without it, and sends nothing',
  noKey.status === 503 && /untick the box/.test(noKeyBody.error) && mails.length === 0 && values.size === storedBeforeNoKey,
  `got ${noKey.status}: ${noKeyBody.error}`
);
expect('with no mail key, an unticked save still works', (await post(sample(), '203.0.113.35')).status === 200, 'an unticked save was refused');
process.env.RESEND_API_KEY = MAIL_KEY;

/* ---------------------------------------------------------------------------
   Ten a day, under the bridge's own counter.
--------------------------------------------------------------------------- */

console.log(`\n  ${HANDOFF_DAILY_CAP} seals a day\n`);

const statuses = [];
for (let i = 0; i < HANDOFF_DAILY_CAP + 1; i += 1) {
  statuses.push((await post(sample(), '192.0.2.44')).status);
}
expect(
  `the first ${HANDOFF_DAILY_CAP} seals from one visitor are accepted`,
  statuses.slice(0, HANDOFF_DAILY_CAP).every((s) => s === 200),
  `got ${statuses.slice(0, HANDOFF_DAILY_CAP).join(', ')}`
);
expect(`seal ${HANDOFF_DAILY_CAP + 1} is refused`, statuses[HANDOFF_DAILY_CAP] === 429, `got ${statuses[HANDOFF_DAILY_CAP]}`);

const capKey = [...numbers.keys()].find((k) => k.startsWith('handoff:count:') && numbers.get(k) === HANDOFF_DAILY_CAP);
expect(
  'the counter lives under "handoff", with a day and a scramble and no address',
  /^handoff:count:\d{4}-\d{2}-\d{2}:[0-9a-f]{32}$/.test(capKey ?? '') && !String(capKey).includes('192.0.2.44'),
  `the key is "${capKey}"`
);
expect(
  'a stranger is unaffected by that visitor being capped',
  (await post(sample(), '192.0.2.45')).status === 200,
  'a stranger was refused because someone else had used up their day'
);
expect(
  "the chat counters are untouched — sealing is not a message to Phoebe or Wellington",
  ![...numbers.keys()].some((k) => k.startsWith('phoebe:') || k.startsWith('wellington:')),
  `found ${[...numbers.keys()].filter((k) => !k.startsWith('handoff:')).join(', ')}`
);

/* A write that fails on our side is given back. */
refuseNextSet = true;
const failed = await post(sample(), '192.0.2.46');
expect(
  'a seal the store refuses to write answers 503, keeps nothing, and gives the count back',
  failed.status === 503 && (await failed.json()).error.includes('Nothing was kept'),
  `got ${failed.status}`
);
expect(
  'that visitor’s count reads zero after the refund',
  [...numbers.entries()].some(([k, n]) => k.startsWith('handoff:count:') && n === 0),
  `counts read ${[...numbers.entries()].filter(([k]) => k.startsWith('handoff:count:')).map(([, n]) => n).join(', ')}`
);

/* ---------------------------------------------------------------------------
   Where there is no store.
--------------------------------------------------------------------------- */

console.log('\n  Where there is no store\n');

const storeUrl = process.env.KV_REST_API_URL;
delete process.env.KV_REST_API_URL;

const onLaptop = await post(sample(), '203.0.113.9');
const onLaptopBody = await onLaptop.json();
process.env.VERCEL = '1';
const onPlatform = await post(sample(), '203.0.113.9');
const onPlatformBody = await onPlatform.json();
delete process.env.VERCEL;
process.env.KV_REST_API_URL = storeUrl;

expect(
  'on a laptop the row says saving only works on the live site',
  onLaptop.status === 503 && onLaptopBody.error.includes('live site'),
  `got ${onLaptop.status}: ${onLaptopBody.error}`
);
expect(
  'on the platform a missing store is a configuration fault, said plainly',
  onPlatform.status === 503 && onPlatformBody.error.includes('problem on our side'),
  `got ${onPlatform.status}: ${onPlatformBody.error}`
);

/* Opening the address in a browser. */
const opened = await sealRoute.GET();
expect('a GET on the seal address is a plain 405, pointing at the claim', opened.status === 405, `got ${opened.status}`);

/* ---------------------------------------------------------------------------
   The client half: the seal the desk builds is one the server accepts, and
   it carries no figure.

   src/lib/handoff.ts is the one place the visit becomes a seal. It is
   compiled here with the real pack registry, a visit is built the way the
   desk builds one — a typed name, a heard place, a pin, two criteria moved,
   a pack's worked example — and what comes out is handed to the server's
   reader. If the two halves ever disagree about the shape, this is where it
   shows, not on the live site.
--------------------------------------------------------------------------- */

console.log('\n  The seal the desk builds\n');

/* FROM 26 NOV 2026 the seal and the visit read the agents' packages (@waterbots/core, @waterbots/phoebe), whose subpaths
   tsc's plain Node resolution cannot follow, so each file is turned into CommonJS on its own by esbuild, and the folder sees
   this site's installed packages through a link. The build type-checks these files in any case (tsc -b). */
const libOut = mkdtempSync(join(tmpdir(), 'wb-handoff-lib-'));
/* esbuild's own JavaScript interface, so it runs the same on every platform. */
const { buildSync } = await import('esbuild');
const compileLib = (() => {
  try {
    buildSync({
      entryPoints: [
        join('src', 'lib', 'handoff.ts'),
        join('src', 'lib', 'visit.ts'),
        join('src', 'lib', 'site.ts'),
        join('src', 'lib', 'projectRecord.ts'),
      ],
      outdir: libOut,
      bundle: true,
      packages: 'external',
      format: 'cjs',
      platform: 'node',
      target: 'es2022',
      logLevel: 'error',
      /* The site's release, as Vite writes it into the build (vite.config.ts); the seal carries it from core 0.9.0. */
      define: { __SITE_RELEASE__: JSON.stringify('open-site@check'), __SEAL_VERSIONS__: JSON.stringify({ '@waterbots/core': '0.11.0' }) },
    });
    return { status: 0, stdout: '', stderr: '' };
  } catch (error) {
    return { status: 1, stdout: '', stderr: String(error) };
  }
})();
symlinkSync(join(process.cwd(), 'node_modules'), join(libOut, 'node_modules'), 'junction');
if (compileLib.status !== 0) {
  console.error('\n  FAILED — src/lib/handoff.ts did not compile.\n');
  console.error(compileLib.stdout || compileLib.stderr);
  server.close();
  try { unlinkSync(join(out, 'node_modules')); } catch {}
rmSync(out, { recursive: true, force: true });
  try { unlinkSync(join(libOut, 'node_modules')); } catch {}
rmSync(libOut, { recursive: true, force: true });
  process.exit(1);
}
writeFileSync(join(libOut, 'package.json'), '{"type":"commonjs"}');
const requireLib = createRequire(import.meta.url);
const { buildSeal, handoffAddress, teamRows } = requireLib(join(libOut, 'handoff.js'));
const { EMPTY_VISIT } = requireLib(join(libOut, 'visit.js'));
const { projectRecord, siteMap } = requireLib(join(libOut, 'projectRecord.js'));
const { emptyRecord } = await import('@waterbots/core/record');
const { writeRecordRow } = await import('@waterbots/core/recordRows');
const { addPhoebeFacts } = await import('@waterbots/phoebe');
const { calculatorsShown, turnButtons } = await import('@waterbots/core/consoleCalls');
const { violetPack } = await import('@waterbots/violet/screen');
/* ONE CONSOLE, ROUND 2 (14 Dec 2026): the record is the one the shell holds, written by core's form and by core's own writers; the visit
   keeps only the pin, Violet's screen and the walk. These build it the same ways. */
/** The record as the person wrote it on core's form, each row through core's own write. */
const written = (rows, from = emptyRecord()) => Object.entries(rows).reduce((record, [key, value]) => writeRecordRow(record, { key, value }).record, from);
/** What she heard, put on the record by her package's own writer. */
const toldPhoebe = (record, learned) => addPhoebeFacts(record, learned).record;
/** The water estimate as the save door seals it: Violet's own pack. */
const waterPack = (water) => (water ? [violetPack(water.input)] : []);
/** Violet's calculator, as core shows it. */
const violetShown = (map) => calculatorsShown(map).find((c) => c.agent === 'violet');
const { readPhoebeAnswer } = await import('@waterbots/phoebe');
const { readRuling } = await import('@waterbots/core/agentMap');

/* THE WATER ESTIMATE IN THE SEAL, from 22 Nov 2026: Violet's D-3 screen hands the
   site what the visitor set and what her engine gave back. A MADE-UP estimate
   stands in here, round numbers and no real project: only its shape matters. */
const madeUpWater = {
  input: {
    view: 'ex-ante',
    option: 'beneficiaries',
    withoutProjectM3PerYear: 0,
    accessLevel: 'full',
    daysOfAccessPerYear: 300,
    population: { mode: 'people', served: 100 },
  },
  result: { status: 'Draft — pending expert review', vwbM3PerYear: 1500, awaiting: [] },
};
/* The pin carries its point from 6 Dec 2026: the country is worked out from it (core's `addPinCountry`), never guessed from place words. */
const pin = { hybasId: 1040041430, pfafId: 1, level: 4, stressLabel: 'Arid and Low Water Use', subAreaKm2: 87466, point: { lat: -1, lng: 36 } };
/* The type is never typed: core works it out from the source, the treatment and the home use (core 0.8.4). */
const held = written({ name: 'Test spring', does: 'Protects a spring and pipes it to a village', stage: 'running', waterSource: 'new', treatment: 'central', homeUse: 'yes' });
const visit = { ...EMPTY_VISIT, pin, water: madeUpWater, eligibilityHanded: true };
/* Her worksheet as the shell holds it: rows keyed by pack and by the row's own id. */
const sheet = {
  rows: {
    'vwba-2.0': {
      '1': { state: 'met', because: 'the volume is counted against the without-project case' },
      '2': { state: 'fixable', because: 'Show the basin has a published stress reading.', routes: ['R-2'] },
      '4': { state: 'blocked', because: 'the sponsor is under a compliance order to do this work' },
    },
  },
  sorts: {},
};
/* The record after her check, as the desk makes it from the visit and her worksheet. */
const afterHerCheck = projectRecord({ held, visit, sheet });
const built = buildSeal(afterHerCheck, waterPack(visit.water));
const reading = readSeal(built);

expect('the seal the desk builds is core’s seal: core’s shape, and the server accepts it', built.shape === SEAL_SHAPE && 'seal' in reading, JSON.stringify(reading));
expect(
  'the seal is written by core alone: no retired word, no field list of this site, no three-state worksheet',
  /* From core 0.9.0 the seal names the site's release that ran the screening; from core 0.11.0 it carries the finished screening jobs and the
     exact version of each package the screening ran with; from core 0.12.15 it carries her readings with their reasons (core F1.153). */
  Object.keys(built).sort().join(',') === 'eligibility,facts,finished,packs,pin,readings,release,sealedAt,shape,ticket,versions' && built.release === 'open-site@check' && !('kind' in built.facts) && !('worksheet' in built) && !('record' in built),
  Object.keys(built).join(', ')
);
expect(
  'the seal carries her saved ruling as saved, and one made before her check ended says none',
  afterHerCheck.ruling !== undefined && readRuling(built.ticket.ruling) !== null && buildSeal(projectRecord({ held, visit: { ...visit, eligibilityHanded: false }, sheet }), []).ticket.ruling === null,
  JSON.stringify(built.ticket)
);
expect(
  'a crossing ruling carries no revision: the receiving record stamps its own (core 0.8.2)',
  built.ticket.ruling !== null && !('revision' in built.ticket.ruling),
  JSON.stringify(built.ticket.ruling)
);
expect(
  'the facts are the visitor’s: the typed name, what it does, its type and stage',
  built.facts.name === 'Test spring' && built.facts.type === 'C-11' && built.facts.stage === 'running' && built.facts.does?.startsWith('Protects'),
  JSON.stringify(built.facts)
);
expect(
  'the country crosses as its own fact, worked out from the pin by core',
  built.facts.country === 'KEN',
  JSON.stringify(built.facts.country)
);
expect(
  'the pin crosses as core’s basin, with its point, so the country is worked out again on arrival',
  built.pin?.id === pin.hybasId && built.pin.level === 4 && built.pin.point?.lat === -1 && built.pin.point?.lng === 36,
  JSON.stringify(built.pin)
);
{
  const arrived = readCoreSeal(built);
  expect('on arrival core gives the record its country from the pin', arrived.ok && arrived.record.place.country?.value === 'KEN', JSON.stringify(arrived.ok ? arrived.record.place : arrived));
  const noCountry = readCoreSeal({ ...built, facts: { ...built.facts, country: undefined } });
  expect('a seal with a pin and no country still gets the country, worked out from the pin', noCountry.ok && noCountry.record.place.country?.value === 'KEN', JSON.stringify(noCountry.ok ? noCountry.record.place : noCountry));
}
expect(
  'her rows cross as core’s eligibility sheet, in core’s seven row states, with the way forward where she gave one',
  built.eligibility['vwba-2.0']?.rows['1']?.state === 'met' &&
    built.eligibility['vwba-2.0']?.rows['2']?.state === 'fixable' &&
    built.eligibility['vwba-2.0']?.rows['2']?.because.startsWith('Show') &&
    built.eligibility['vwba-2.0']?.rows['4']?.state === 'blocked',
  JSON.stringify(built.eligibility)
);
/* FROM 14 DEC 2026 the water pack is Violet's own (`violetPack`, her package): this site writes none of its answers. */
expect(
  'the water estimate crosses as one pack, Violet’s own, whole, never a worked example',
  built.packs.length === 1 && built.packs[0].key === 'violet' && built.packs[0].status === 'complete' && built.packs[0].workedExample === false,
  JSON.stringify(built.packs)
);
expect(
  'the water answers are what the visitor set, as her package writes them',
  built.packs[0]?.answers.daysOfAccessPerYear === '300' &&
    built.packs[0]?.answers.withoutProjectM3PerYear === '0' &&
    JSON.stringify(built.packs[0]?.answers) === JSON.stringify(violetPack(madeUpWater.input).answers),
  JSON.stringify(built.packs[0]?.answers)
);
{
  const partWay = buildSeal(afterHerCheck, [violetPack({ ...madeUpWater.input, population: undefined })]);
  expect('a water estimate still waiting on a value crosses as incomplete', partWay.packs[0]?.status === 'incomplete', JSON.stringify(partWay.packs));
}
expect(
  'the seal carries no figure, no headline and no conversation',
  !/"figures"|"headline"|"messages"/.test(JSON.stringify(built)),
  'a computed number or the conversation was found in the seal'
);
expect(
  'every pack answer is the visitor’s text as typed',
  built.packs.every((p) => Object.values(p.answers).every((v) => typeof v === 'string')),
  JSON.stringify(built.packs)
);
expect(
  'an unticked box sends neither door key',
  !('wantsHuman' in built) && !('humanNote' in built),
  Object.keys(built).join(', ')
);
const ticked = buildSeal(afterHerCheck, waterPack(visit.water), { wanted: true, note: '  Please look at criterion 4.  ' });
expect(
  'a ticked box sends the ask and the note, trimmed at its ends, and the server accepts it',
  ticked.wantsHuman === true && ticked.humanNote === 'Please look at criterion 4.' && 'seal' in readSeal(ticked),
  JSON.stringify({ wantsHuman: ticked.wantsHuman, humanNote: ticked.humanNote })
);
const tickedBlank = buildSeal(afterHerCheck, waterPack(visit.water), { wanted: true, note: '   ' });
expect(
  'a ticked box with an empty note sends the ask alone',
  tickedBlank.wantsHuman === true && (tickedBlank.humanNote ?? '') === '' && 'seal' in readSeal(tickedBlank),
  JSON.stringify(tickedBlank.humanNote)
);
const rowsForTeam = teamRows(sheet);
const waterForTeam = rowsForTeam.find((p) => p.pack === 'vwba-2.0');
expect(
  'the page sends every row’s state for the team, and a reason only on the Blocked row',
  waterForTeam?.states['2'] === 'fixable' && waterForTeam?.states['4'] === 'blocked' && Object.keys(waterForTeam?.blocked ?? {}).join() === '4',
  JSON.stringify(rowsForTeam)
);
mails.length = 0;
const tickedThrough = await post({ ...ticked, forTeam: rowsForTeam }, '192.0.2.98');
expect(
  'the desk’s ticked save goes through the route and the team gets its email',
  tickedThrough.status === 200 && mails.length === 1 && /Volumetric water benefits: Unlikely\./.test(mails[0].text),
  `got ${tickedThrough.status}: ${mails[0]?.text}`
);
const noteUnticked = buildSeal(afterHerCheck, waterPack(visit.water), { wanted: false, note: 'typed, then unticked' });
expect('a note typed and then unticked is not sent', !('wantsHuman' in noteUnticked) && !('humanNote' in noteUnticked), Object.keys(noteUnticked).join(', '));
const untouched = buildSeal(projectRecord({ held: emptyRecord(), visit: EMPTY_VISIT, sheet: { rows: {}, sorts: {} } }), []);
expect(
  'an empty visit seals as no facts, a null pin, no rows met and no packs — never invented',
  'seal' in readSeal(untouched) &&
    untouched.pin === null &&
    untouched.packs.length === 0 &&
    Object.keys(untouched.facts).length === 0 &&
    Object.values(untouched.eligibility).every((sheet) => Object.keys(sheet.rows).length === 0),
  JSON.stringify(untouched)
);
/* WHAT THE VISITOR TELLS PHOEBE (core 0.8.3, the paid walk of 7 Dec): her package holds each fact to their words, and this site
   puts it on the one record, where the start date fills the stage and an unsafe source brings Violet in. Made-up words. */
const said = {
  reply: 'Thank you. Is the work beyond what the law asks?',
  context: { startDate: '2023', sourceSafe: false },
  heard: [{ fact: 'startDate', words: 'they started running in early 2023' }, { fact: 'sourceSafe', words: "the water isn't safe at the source" }],
};
const herWords = ["they started running in early 2023, and the water isn't safe at the source"];
const heardAnswer = readPhoebeAnswer(said, { messages: herWords });
expect('with the visitor’s own words her facts are kept, and with none, nothing is', heardAnswer?.context?.startDate === '2023' && heardAnswer.context.sourceSafe === false && readPhoebeAnswer(said)?.context === undefined, JSON.stringify(heardAnswer?.context));
/* From core 0.12.7 the team lead gathers the name, a decent description and people served before any hand-over (F1.120), so the
   made-up project gives them. */
const pumps = writeRecordRow(written({ name: 'A made-up hand pump project', does: 'Doses chlorine at hand pumps', waterSource: 'existing', treatment: 'central', homeUse: 'yes' }), { key: 'population', value: '600', unit: 'people' }).record;
const pumpVisit = { ...EMPTY_VISIT, eligibilityHanded: true };
const waterSheet = { rows: {}, sorts: {}, pathways: { 'vwba-2.0': { applies: { state: 'applies', because: 'recorded' } } } };
const toldHer = toldPhoebe(pumps, heardAnswer.context);
const told = projectRecord({ held: toldHer, visit: pumpVisit, sheet: waterSheet });
expect(
  'what she heard is on the record as given to her: the start date, the stage it fills, and the unsafe source',
  told.facts.startDate?.value === '2023' && told.facts.stage?.value === 'running' && told.facts.sourceSafe?.value === false && /phoebe/i.test(JSON.stringify([told.facts.startDate.source, told.facts.sourceSafe.source])),
  JSON.stringify({ stage: told.facts.stage, startDate: told.facts.startDate, sourceSafe: told.facts.sourceSafe })
);
expect('a start date already on the record is not replaced by another she heard', toldPhoebe(toldHer, { startDate: '2020' }).facts.startDate?.value === '2023', JSON.stringify(toldPhoebe(toldHer, { startDate: '2020' }).facts.startDate));
expect('a stage the visitor already gave is not replaced by what she heard', toldPhoebe(written({ stage: 'paper' }, pumps), { stage: 'running' }).facts.stage?.value === 'paper', 'the stage moved');
/* THE TYPE, WORKED OUT BY CORE (core 0.8.4): home use is kept whatever the type, so with the source and the treatment core names the
   type and marks it; the site works out nothing. Made-up words. */
const untyped = written({ does: 'A new borehole with chlorine at the tap', waterSource: 'new', treatment: 'central', homeUse: 'yes' });
const workedRecord = projectRecord({ held: untyped, visit: EMPTY_VISIT, sheet: waterSheet });
expect(
  'with no type said, the source, the treatment and home use give core’s worked-out type, with its note',
  untyped.facts.homeUse?.value === 'yes' && workedRecord.facts.type?.value === 'C-11' && workedRecord.facts.type.source.note === WORKED_TYPE_NOTE,
  JSON.stringify({ homeUse: untyped.facts.homeUse, type: workedRecord.facts.type })
);
const dated = buildSeal(told, []);
expect('the start date crosses in the seal, and the server accepts it', dated.facts.startDate === '2023' && 'seal' in readSeal(dated), JSON.stringify(dated.facts));

/* THE FACT THAT DECIDES THE WATER METHOD (core 0.8.3): after her check, a blank safety of the source is Wellington's to ask from
   core's one list, with no way on until it is answered; heard by her, it gives the method and the way on is to the next step. */
const likelyWater = { rows: { 'vwba-2.0': Object.fromEntries(['W1', 'W2', '1', '2', '3', '4', '5', '6'].map((id) => [id, { state: 'met', because: 'recorded' }])) }, sorts: {} };
const blank = projectRecord({ held: pumps, visit: pumpVisit, sheet: likelyWater });
const unsafe = projectRecord({ held: toldPhoebe(pumps, { sourceSafe: false }), visit: pumpVisit, sheet: likelyWater });
/* From core 0.9.0 the way on is core's `turnButtons`: nothing while a needed fact is blank. */
expect('left blank, the safety of the source is asked before anyone is sent on', turnButtons(blank, siteMap(blank)) === null && siteMap(blank).ask !== null, JSON.stringify([turnButtons(blank, siteMap(blank)), siteMap(blank).ask]));
expect(
  'said unsafe to her, the water method is worked out and Violet waits only for her turn in the journey',
  unsafe.ruling?.pathways.vwba.methods.includes('vwba-d3') && turnButtons(unsafe, siteMap(unsafe))?.kind === 'next' && violetShown(siteMap(unsafe))?.state !== 'closed',
  JSON.stringify([unsafe.ruling?.pathways.vwba, turnButtons(unsafe, siteMap(unsafe)), violetShown(siteMap(unsafe))])
);
/* WHO JOINS (core 0.8.5, the maintainer, 10 Dec): "more to learn" brings the calculator in as "likely" does; only "unlikely" keeps it out. */
const unsure = { rows: { 'vwba-2.0': Object.fromEntries(['W1', 'W2', '1', '2', '3', '4', '5', '6'].map((id) => [id, id === '4' ? { state: 'unknown', because: 'not said yet' } : { state: 'met', because: 'recorded' }])) }, sorts: {} };
const unsureRecord = projectRecord({ held: toldPhoebe(pumps, { sourceSafe: false }), visit: pumpVisit, sheet: unsure });
const unsureMap = siteMap(unsureRecord);
const unsurePath = unsureMap.pathways.find((p) => p.pathway === 'vwba');
expect(
  'a water pathway that reads "more to learn" is in play, and Violet joins it',
  unsurePath?.reading === 'more to learn' && unsurePath.inPlay === true && unsurePath.agent === 'violet' && violetShown(unsureMap)?.state !== 'closed',
  JSON.stringify([unsurePath, violetShown(unsureMap)])
);
/* THE COACH'S WALK OF 11 DEC, STEP 4: water "more to learn", carbon "unlikely". Quantify lists Violet's calculator and no carbon one, and
   the closed carbon page reads the same ruling (its heading is "Calvin: unlikely for this project", from `map.pathways`, with core's reason). */
{
  const { railView, gatherBrings } = await import('@waterbots/core/journey');
  const brings = gatherBrings(
    { phoebe: (await import('@waterbots/phoebe')).PHOEBE_BRINGS, bridget: (await import('@waterbots/bridget')).BRIDGET_BRINGS, calvin: (await import('@waterbots/calvin')).CALVIN_BRINGS, violet: (await import('@waterbots/violet')).VIOLET_BRINGS },
    { expect: ['phoebe', 'bridget', 'calvin', 'violet'] }
  );
  const walked = {
    rows: {
      'vwba-2.0': { W1: { state: 'applies' }, W2: { state: 'applies' }, ...Object.fromEntries(['1', '2', '3', '4', '5', '6'].map((id) => [id, id === '4' ? { state: 'unknown', because: 'not said yet' } : { state: 'met', because: 'recorded' }])) },
      'gs-paa-v2.0': { T1: { state: 'does-not-apply', because: 'no carbon' } },
    },
    sorts: {},
  };
  const walkRecord = projectRecord({ held: toldPhoebe(pumps, { sourceSafe: false }), visit: pumpVisit, sheet: walked });
  const walkMap = siteMap(walkRecord);
  const quantify = railView(walkRecord, 'quantify', { door: 'free-site', brings }).rail.find((p) => p.id === 'quantify');
  const carbon = walkMap.pathways.find((p) => p.pathway === 'carbon');
  const listed = quantify.listed.items.map((i) => i.id);
  expect(
    'on the walk’s project the rail lists Violet’s calculator and no carbon one, and the closed carbon page reads "unlikely" with core’s reason',
    listed.includes('water-benefits-calculator') && !listed.includes('carbon-calculator') && carbon?.reading === 'unlikely' && carbon.inPlay === false &&
      walkMap.tellVisitor.some((t) => t.pathway === 'carbon' && t.reason !== ''),
    JSON.stringify([listed, carbon, walkMap.tellVisitor])
  );
  /* A BLANK FACT DOES NOT KEEP A CALCULATOR OUT (core 0.8.6, the ruling of 10 Dec): the walk's project with the source not yet said. */
  const noSource = written({ does: 'Doses chlorine at hand pumps', treatment: 'central', homeUse: 'yes' });
  const blankRecord = projectRecord({ held: noSource, visit: pumpVisit, sheet: walked });
  const blankListed = railView(blankRecord, 'quantify', { door: 'free-site', brings }).rail.find((p) => p.id === 'quantify').listed.items.map((i) => i.id);
  const blankWater = siteMap(blankRecord).pathways.find((p) => p.pathway === 'vwba');
  expect(
    'with the source left blank, water "more to learn" still lists Violet’s calculator under Quantify',
    blankWater?.reading === 'more to learn' && blankListed.includes('water-benefits-calculator') && !blankListed.includes('carbon-calculator'),
    JSON.stringify([blankWater, blankListed])
  );
}
/* Written on the form instead (core 0.8.4; from 14 Dec 2026 Wellington writes no fact): the ruling that waited for the fact is completed by
   core, so nobody sends Phoebe anything. */
const toldHim = projectRecord({ held: written({ sourceSafe: 'no' }, pumps), visit: pumpVisit, sheet: likelyWater });
expect(
  'written unsafe on the form after her check, the method is worked out with no message to her, and Violet waits only for her turn',
  toldHim.ruling?.pathways.vwba.methods.includes('vwba-d3') && turnButtons(toldHim, siteMap(toldHim))?.kind === 'next' && violetShown(siteMap(toldHim))?.state !== 'closed',
  JSON.stringify([toldHim.ruling?.pathways.vwba, turnButtons(toldHim, siteMap(toldHim)), violetShown(siteMap(toldHim))])
);

/* THE SAME NUMBERS (one console, round 2, 14 Dec 2026; core's V14): each of core's made-up projects, filled in on the form, is sealed by this
   site's own save and read back by core as the paid site reads it. Calvin and Violet must read the same numbers from the record on both sides. */
{
  const { SAME_NUMBERS_PROJECTS, sameNumbersRecord } = await import('@waterbots/core/sameNumbers');
  const { calvinProjectFromRecord } = await import('@waterbots/calvin/agent');
  const { d3InputFromRecord, d3Run } = await import('@waterbots/violet');
  const waterNumbers = (record) => JSON.stringify(d3Run({ ...d3InputFromRecord(record), view: 'ex-ante' }).result ?? null);
  const differ = SAME_NUMBERS_PROJECTS.flatMap((project) => {
    const before = sameNumbersRecord(project);
    const arrived = readCoreSeal(buildSeal(before, []));
    if (!arrived.ok) return [`${project.name}: the seal was refused`];
    const after = arrived.record;
    return [
      ...(JSON.stringify(calvinProjectFromRecord(before)) === JSON.stringify(calvinProjectFromRecord(after)) ? [] : [`${project.name}: Calvin's numbers`]),
      ...(waterNumbers(before) === waterNumbers(after) ? [] : [`${project.name}: Violet's numbers`]),
    ];
  });
  expect(`the same numbers: core's ${SAME_NUMBERS_PROJECTS.length} made-up projects, sealed by this site and read back, give Calvin and Violet the same numbers`, SAME_NUMBERS_PROJECTS.length > 0 && differ.length === 0, differ.join('; '));
}

expect(
  'the address carries only the ticket, on production’s welcome page',
  handoffAddress('abc_DEF-123456789012') === 'https://www.waterbots.ai/welcome?handoff=abc_DEF-123456789012',
  handoffAddress('abc_DEF-123456789012')
);

/* And the whole way through: the desk's seal into the route. */
const throughRoute = await post(built, '192.0.2.99');
expect('the desk’s seal goes through the route and comes back with a ticket', throughRoute.status === 200, `got ${throughRoute.status}: ${JSON.stringify(await throughRoute.clone().json())}`);
const throughTicket = (await throughRoute.json()).ticketId;

/* ---------------------------------------------------------------------------
   The claim: once, behind the key, then gone.

   Production calls GET /api/handoff/<ticketId> with
   `Authorization: Bearer <BRIDGE_KEY>` from its server. The answers are the
   contract's three: 200 with the seal once, 404 for unknown, expired or
   already claimed, 401 for a wrong key.
--------------------------------------------------------------------------- */

console.log('\n  The claim: once, behind the key, then gone\n');

const KEY = 'a-test-bridge-key-that-is-not-the-real-one';
process.env.BRIDGE_KEY = KEY;
const claimRoute = await load('handoff/[ticketId].js');
const claim = (ticket, auth) =>
  claimRoute.GET(
    new Request(`https://example.invalid/api/handoff/${ticket}`, {
      method: 'GET',
      headers: { accept: 'application/json', ...(auth === undefined ? {} : { authorization: auth }) },
    })
  );

const won = await claim(throughTicket, `Bearer ${KEY}`);
const wonText = await won.text();
expect('the right key claims the seal, 200', won.status === 200, `got ${won.status}: ${wonText}`);
expect('what comes back is JSON and is not to be cached', won.headers.get('content-type') === 'application/json' && won.headers.get('cache-control') === 'no-store', `${won.headers.get('content-type')} / ${won.headers.get('cache-control')}`);
let claimed = {};
try {
  claimed = JSON.parse(wonText);
} catch {
  /* the expectation below reports it */
}
expect(
  'the body is the seal as stored — shape, sealed-at, and the visit the desk built',
  claimed.shape === SEAL_SHAPE && typeof claimed.sealedAt === 'string' &&
    JSON.stringify({ ...claimed, sealedAt: '' }) === JSON.stringify({ ...built, sealedAt: '' }),
  wonText.slice(0, 200)
);
expect('the seal is gone from the store once claimed', !values.has(sealKey(throughTicket)), 'the seal is still in the store');

const again = await claim(throughTicket, `Bearer ${KEY}`);
expect('a second claim on the same ticket is 404', again.status === 404, `got ${again.status}`);

expect('a wrong key is 401', (await claim(firstBody.ticketId, 'Bearer not-the-key')).status === 401, 'a wrong key was not refused');
expect('a missing key is 401', (await claim(firstBody.ticketId)).status === 401, 'a missing key was not refused');
expect('a key of the wrong shape is 401', (await claim(firstBody.ticketId, KEY)).status === 401, 'a bare key without Bearer was accepted');
expect('a refused claim leaves the seal where it was', values.has(sealKey(firstBody.ticketId)), 'a refused claim removed the seal');
expect('a wrong key names the scheme it wanted', (await claim(firstBody.ticketId, 'Bearer nope')).headers.get('www-authenticate') === 'Bearer', 'no www-authenticate header');

expect('an unknown ticket is 404', (await claim('ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ', `Bearer ${KEY}`)).status === 404, 'an unknown ticket was not 404');
expect('a ticket that is not shaped like one is 404, not 400', (await claim('short', `Bearer ${KEY}`)).status === 404, 'a malformed ticket was not 404');
expect('a ticket with characters outside the alphabet is 404', (await claim('abc%2Fdef' + 'x'.repeat(20), `Bearer ${KEY}`)).status === 404, 'a ticket with a slash was not 404');
expect('a POST on the claim is 405', (await claimRoute.POST()).status === 405, 'a POST was not refused');

/* Without the key set, nothing is answered — and the key is checked before
   the store, so a caller without it learns nothing. */
delete process.env.BRIDGE_KEY;
const unset = await claim(firstBody.ticketId, `Bearer ${KEY}`);
expect('with BRIDGE_KEY unset, the claim is 503 and names the setting', unset.status === 503 && (await unset.json()).error.includes('BRIDGE_KEY'), `got ${unset.status}`);
process.env.BRIDGE_KEY = KEY;

const claimStoreUrl = process.env.KV_REST_API_URL;
delete process.env.KV_REST_API_URL;
expect('with no store, a right key gets 503', (await claim(firstBody.ticketId, `Bearer ${KEY}`)).status === 503, 'no store did not answer 503');
expect('with no store, a wrong key still gets 401 — the key is checked first', (await claim(firstBody.ticketId, 'Bearer nope')).status === 401, 'a wrong key learned the store was down');
process.env.KV_REST_API_URL = claimStoreUrl;

/* The full round trip, once more, from the desk's seal to production's hands. */
const roundTripIn = await post(built, '192.0.2.100');
const roundTripTicket = (await roundTripIn.json()).ticketId;
const roundTripOut = await claim(roundTripTicket, `Bearer ${KEY}`);
expect('seal, claim, gone: the whole bridge in one pass', roundTripOut.status === 200 && (await claim(roundTripTicket, `Bearer ${KEY}`)).status === 404, 'the round trip did not end with the seal gone');

/* ---------------------------------------------------------------------------
   Done.
--------------------------------------------------------------------------- */

server.close();
try { unlinkSync(join(out, 'node_modules')); } catch {}
rmSync(out, { recursive: true, force: true });
try { unlinkSync(join(libOut, 'node_modules')); } catch {}
rmSync(libOut, { recursive: true, force: true });

console.log('');
if (problems.length > 0) {
  for (const problem of problems) console.error(`  ${problem}`);
  console.error(`\nFAILED — ${problems.length} of ${checks} checks did not pass.\n`);
  process.exit(1);
}
console.log(`PASSED — ${checks} checks: the bridge seals what was ruled, keeps it an hour, counts to ${HANDOFF_DAILY_CAP}, hands it over once behind the key, and fails closed.\n`);
