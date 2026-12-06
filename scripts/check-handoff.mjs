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
const { SEAL_SHAPE, TICKET_PATTERN, TICKET_TTL_SECONDS, MAX_SEAL_BYTES, MAX_HUMAN_NOTE_CHARS, readSeal, sealKey } =
  await load('_handoff.js');
const { HANDOFF_DAILY_CAP } = await load('_cap.js');

/* ---------------------------------------------------------------------------
   A sample seal — a test stand-in, never shown to anyone.
--------------------------------------------------------------------------- */

const sample = () => ({
  record: {
    does: { value: 'Protects a spring and pipes it to a village', source: 'chat' },
    type: { value: 'C-19', source: 'chat' },
    stage: { value: 'paper', source: 'chat' },
    /* Derived from the type: C-19 is the one type both standards' lists name,
       so the word is "both". The save-door patch of 25 Sep 2026. */
    kind: { value: 'both', source: 'chat' },
    place: { value: 'HYBAS 1040021560 · Level 6 · High (40-80%)', source: 'pin' },
    name: { value: 'Test spring', source: 'typed' },
    /* People served, as said — households never converted. 27 Sep 2026. */
    served: { value: '240', unit: 'households', source: 'chat' },
  },
  /* SHAPE 2, 26 Nov 2026: no class; the kind facts the visitor gave, in core's screening-ticket shape, and from 5 Dec 2026 her saved
     ruling under `ruling` (null here: her check had not ended). Made up. */
  kindTicket: { waterSource: 'existing', treatment: 'none', sourceSafe: true, rules: 1, ruling: null },
  pin: {
    hybasId: 1040021560,
    pfafId: 142534,
    level: 6,
    stressLabel: 'High (40-80%)',
    subAreaKm2: 812.4,
    stressDerived: false,
  },
  worksheet: [
    { number: 1, state: 'met' },
    { number: 2, state: 'not-yet', routeForward: 'Show the basin has a published stress reading.' },
    { number: 3, state: 'unchecked' },
  ],
  packs: [
    {
      key: 'vwba-d3',
      name: 'VWBA 2.0 · D-3 Volume Provided',
      status: 'incomplete',
      workedExample: false,
      answers: { households: '120', litresPerDay: '40' },
    },
  ],
});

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
  'what is stored names its shape and carries a sealed-at timestamp written by the server',
  parsed.shape === SEAL_SHAPE && typeof parsed.sealedAt === 'string' && !Number.isNaN(Date.parse(parsed.sealedAt)),
  `got shape ${parsed.shape}, sealedAt ${parsed.sealedAt}`
);
expect(
  'what is stored is the visit as sent — the record with its source tags, the kind facts, the pin, the worksheet, the packs',
  JSON.stringify({ record: parsed.record, kindTicket: parsed.kindTicket, pin: parsed.pin, worksheet: parsed.worksheet, packs: parsed.packs }) ===
    JSON.stringify(sample()),
  'the stored seal differs from what was sent'
);
expect(
  'what is stored holds only the ruled parts and the shape name',
  Object.keys(parsed).sort().join(',') === 'kindTicket,packs,pin,record,sealedAt,shape,worksheet',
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

/* People served — 27 Sep 2026, ruling R4. A count and a unit, both or neither. */
{
  const withServed = (served) => {
    const s = sample();
    s.record.served = served;
    return s;
  };
  await refused('people served as a fraction is turned away', withServed({ value: '240.5', unit: 'households', source: 'chat' }), 400, 'record.served');
  await refused('people served above ten million is turned away', withServed({ value: '10000001', unit: 'people', source: 'chat' }), 400, 'record.served');
  await refused('a count with no unit is turned away', withServed({ value: '240', unit: '', source: 'chat' }), 400, 'record.served');
  await refused('an unknown unit is turned away', withServed({ value: '240', unit: 'families', source: 'chat' }), 400, 'record.served.unit');
}

await refused('a seal carrying the conversation is turned away', { ...sample(), messages: [{ role: 'user', content: 'hi' }] }, 400, '"messages"');
await refused(
  'a seal carrying a computed figure inside a pack is turned away',
  (() => {
    const s = sample();
    s.packs[0].figures = [{ value: 1234 }];
    return s;
  })(),
  400,
  '"figures"'
);
await refused(
  'a seal carrying a headline number is turned away',
  (() => {
    const s = sample();
    s.packs[0].headline = 1234;
    return s;
  })(),
  400,
  '"headline"'
);
await refused(
  'a pack answer that is a number, not the visitor’s text, is turned away',
  (() => {
    const s = sample();
    s.packs[0].answers.households = 120;
    return s;
  })(),
  400,
  'answers.households'
);
await refused(
  'a pack status outside the pack’s four words is turned away',
  (() => {
    const s = sample();
    s.packs[0].status = 'verified';
    return s;
  })(),
  400,
  'status'
);
await refused(
  'a type outside the closed set is turned away',
  (() => {
    const s = sample();
    s.record.type.value = 'other';
    return s;
  })(),
  400,
  'record.type.value'
);
await refused(
  'a class is never a type',
  (() => {
    const s = sample();
    s.record.type.value = 'CWS';
    return s;
  })(),
  400,
  'record.type.value'
);
/* From 26 Nov 2026 (shape 2) a class is not part of a seal at all: nobody is asked for one. */
await refused(
  'a class is turned away: it is not part of a seal',
  (() => {
    const s = sample();
    s.record.gsClass = { value: 'CWS', source: 'chat' };
    return s;
  })(),
  400,
  'gsClass'
);
await refused(
  'a stage outside the closed set is turned away',
  (() => {
    const s = sample();
    s.record.stage.value = 'soon';
    return s;
  })(),
  400,
  'record.stage.value'
);
await refused(
  'a kind outside the closed set is turned away',
  (() => {
    const s = sample();
    s.record.kind.value = 'unsure';
    return s;
  })(),
  400,
  'record.kind.value'
);
await refused(
  'a kind that does not match the type is turned away',
  (() => {
    const s = sample();
    /* C-19 derives "both". A sender that says "water" is not this site's. */
    s.record.kind.value = 'water';
    return s;
  })(),
  400,
  'record.kind.value'
);
await refused(
  'a seal with no kind at all is turned away, because production still reads it',
  (() => {
    const s = sample();
    delete s.record.kind;
    return s;
  })(),
  400,
  'record.kind'
);
await refused(
  'a source tag outside typed, chat, pin is turned away',
  (() => {
    const s = sample();
    s.record.name.source = 'guessed';
    return s;
  })(),
  400,
  'record.name.source'
);
await refused(
  'a Level 4 pin that does not say its label is derived is turned away',
  (() => {
    const s = sample();
    s.pin.level = 4;
    return s;
  })(),
  400,
  'stressDerived'
);
await refused(
  'a criterion state outside the three is turned away',
  (() => {
    const s = sample();
    s.worksheet[0].state = 'partly';
    return s;
  })(),
  400,
  'worksheet[0].state'
);
await refused(
  '"what it does" over the desk’s cap is refused, not cut',
  (() => {
    const s = sample();
    s.record.does.value = 'x'.repeat(281);
    return s;
  })(),
  400,
  'record.does.value'
);
await refused('a seal missing a part is turned away', { record: sample().record }, 400, 'missing');
await refused('a body that is not a seal at all is turned away', '"just a string"', 400, 'not an object');
await refused('an unreadable body is turned away', '{not json', 400, 'could not be read');
await refused('a body heavier than a seal can be is turned away', 'x'.repeat(MAX_SEAL_BYTES + 1), 413, 'more than');

/* THE DOOR TO A PERSON, item A18, 26 Sep 2026. Two keys, only together,
   only when the visitor ticked the box. */
await refused(
  'a seal that says it does not want a person is turned away — no is said by leaving the key out',
  { ...sample(), wantsHuman: false },
  400,
  'wantsHuman'
);
await refused(
  'a note with no ask for a person is turned away',
  { ...sample(), humanNote: 'Please call' },
  400,
  'humanNote is present without wantsHuman'
);
await refused(
  'a note over its cap is refused, not cut',
  { ...sample(), wantsHuman: true, humanNote: 'x'.repeat(MAX_HUMAN_NOTE_CHARS + 1) },
  400,
  'humanNote'
);
await refused(
  'a note that is not text is turned away',
  { ...sample(), wantsHuman: true, humanNote: 42 },
  400,
  'humanNote'
);

expect('none of those refusals stored anything', values.size === before, `the store grew from ${before} to ${values.size}`);


expect(
  'none of those refusals counted against anyone — shape is checked before the cap is charged',
  numbers.size === countersBefore,
  `the counters grew from ${countersBefore} to ${numbers.size}`
);

/* From 5 Dec 2026 (core 0.7.4) her saved ruling crosses with the screening as saved, without its revision: that belongs to the record it was made on (core 0.8.0); one that is not a ruling of this rule's version is turned away.
   Posted after the refusal blocks, which prove refusals store and count nothing. */
const { ruleOn, readRuling } = await import(pathToFileURL(join(process.cwd(), 'node_modules/@waterbots/core/dist/agentMap.js')).href);
const { newProjectRecord } = await import(pathToFileURL(join(process.cwd(), 'node_modules/@waterbots/core/dist/record.js')).href);
const ruled = ruleOn(newProjectRecord());
const withRuling = (ruling) => {
  const s = sample();
  s.kindTicket.ruling = ruling;
  return s;
};
const rulingBody = await (await post(withRuling(ruled), '203.0.113.41')).json();
const rulingStored = JSON.parse(values.get(sealKey(rulingBody.ticketId)) ?? '{}');
expect(
  'her saved ruling is stored with the screening exactly as sent',
  readRuling(rulingStored.kindTicket?.ruling) !== null && JSON.stringify(rulingStored.kindTicket.ruling) === JSON.stringify((({ revision, ...rest }) => rest)(ruled)),
  'the stored ruling differs from the one sent'
);
await refused('a ruling of another version is turned away', withRuling({ ...ruled, version: 99 }), 400, 'kindTicket.ruling');
await refused('something that is not a ruling is turned away', withRuling({ pathways: 'all' }), 400, 'kindTicket.ruling');
await refused('a ruling made up of anything else is turned away', withRuling('in play'), 400, 'kindTicket.ruling');
const noRuling = sample();
delete noRuling.kindTicket.ruling;
const noRulingBody = await (await post(noRuling, '203.0.113.42')).json();
const noRulingStored = JSON.parse(values.get(sealKey(noRulingBody.ticketId)) ?? '{}');
expect('a screening sent with no ruling is stored as having none', noRulingStored.kindTicket?.ruling === null, 'it was not stored as null');

/* People served, accepted: blank, and absent from an older sender. Posted
   after the refusal block, which proves refusals store nothing. */
{
  const blank = sample();
  blank.record.served = { value: '', unit: '', source: '' };
  expect('a blank people served is accepted', (await post(blank, '198.51.100.21')).status === 200, 'a blank was refused');
  const older = sample();
  delete older.record.served;
  const read = readSeal(older);
  expect(
    'a seal from before people served is accepted, the field blank',
    'seal' in read && read.seal.record.served.value === '' && read.seal.record.served.unit === '',
    JSON.stringify(read)
  );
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
    Object.keys(askedStored).sort().join(',') === 'humanNote,kindTicket,packs,pin,record,sealedAt,shape,wantsHuman,worksheet',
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
    /Where: HYBAS 1040021560/.test(mails[0]?.text ?? '') &&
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
        join('src', 'lib', 'methodPacks.ts'),
        join('src', 'lib', 'gsSdws.ts'),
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
const { EMPTY_VISIT, typedContext, learnedContext, pinnedContext } = requireLib(join(libOut, 'visit.js'));
/* The retired word's rule lives with the seal's reader from 26 Nov 2026; the type list it read is core's. */
const { pathwayKind } = await load('_handoff.js');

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
const pin = { hybasId: 1040041430, pfafId: 1, level: 4, stressLabel: 'Arid and Low Water Use', subAreaKm2: 87466 };
let context = typedContext(EMPTY_VISIT.context, 'name', 'Test spring');
context = learnedContext(context, { does: 'Protects a spring and pipes it to a village', type: 'C-11', stage: 'running' });
context = pinnedContext(context, pin);
const visit = {
  context,
  pin,
  water: madeUpWater,
};
/* The worksheet as the shell holds it from 25 Sep 2026: rows keyed by pack and
   by the row's own id, in five states. The seal maps them onto the three words
   production reads, which is the mapping this file checks below. */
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
/* The record after her check, as the desk makes it. Made up: a new record, with her ruling saved on it. */
const { newProjectRecord: newRecord } = await import(pathToFileURL(join(process.cwd(), 'node_modules/@waterbots/core/dist/record.js')).href);
const afterHerCheck = { ...newRecord(), ruling: ruleOn(newRecord()) };
const built = buildSeal(visit, sheet, afterHerCheck);
const reading = readSeal(built);

expect(
  'the seal the desk builds carries her saved ruling as saved, and one made before her check ended says none',
  JSON.stringify(built.kindTicket.ruling) === JSON.stringify((({ revision, ...rest }) => rest)(afterHerCheck.ruling)) && buildSeal(visit, sheet, newRecord()).kindTicket.ruling === null,
  JSON.stringify(built.kindTicket)
);

expect('the seal the desk builds is one the server accepts', 'seal' in reading, JSON.stringify(reading));
/* THE SAVE-DOOR PATCH, 25 Sep 2026. Production's receiver still reads
   `record.kind`, and a seal without it arrived there as an empty record. The
   word is derived from the type, and this is the table it is derived by. */
expect(
  'the seal carries the retired kind word, derived from the type',
  built.record.kind.value === 'water' && built.record.kind.source === 'chat',
  JSON.stringify(built.record.kind)
);
expect(
  'the word is derived from the type and from nothing else',
  pathwayKind('') === '' &&
    pathwayKind('C-19') === 'both' &&
    pathwayKind('C-11') === 'water' &&
    pathwayKind('NONE') === 'neither' &&
    pathwayKind('CWS') === '' &&
    pathwayKind('not-a-type') === '',
  [pathwayKind(''), pathwayKind('C-19'), pathwayKind('C-11'), pathwayKind('NONE'), pathwayKind('CWS')].join(' / ')
);
expect(
  'the record carries its source tags — typed, chat, pin',
  built.record.name.source === 'typed' && built.record.does.source === 'chat' && built.record.place.source === 'pin',
  JSON.stringify(built.record)
);
expect('a Level 4 pin says its label is derived', built.pin.level === 4 && built.pin.stressDerived === true, JSON.stringify(built.pin));
expect(
  'the worksheet says each criterion by the manual’s number, with the way forward where there is one',
  built.worksheet.length === 6 &&
    built.worksheet[1].number === 2 &&
    built.worksheet[1].routeForward.startsWith('Show') &&
    built.worksheet[0].routeForward === undefined,
  JSON.stringify(built.worksheet)
);
/* THE FIVE STATES MAP ONTO PRODUCTION'S THREE, and nothing untrue crosses:
   Fixable and Unknown are "not yet" with her sentence, Blocked is "not yet"
   with none, because a blocked row has no way forward to give. The per-pathway
   rows and the readiness read are owed to production as one carry (item O14). */
expect(
  'a fixable row crosses as not yet with her sentence, and a blocked row with none',
  built.worksheet[1].state === 'not-yet' &&
    built.worksheet[3].number === 4 &&
    built.worksheet[3].state === 'not-yet' &&
    built.worksheet[3].routeForward === undefined,
  JSON.stringify(built.worksheet)
);
expect(
  'a row nobody looked at crosses as unchecked, never as a failure',
  built.worksheet[2].state === 'unchecked' && built.worksheet[4].state === 'unchecked',
  JSON.stringify(built.worksheet)
);
const D3_ID = 'vwba-2.0-d3-volume-provided';
expect(
  'the water estimate crosses as one entry under its old key, whole, never a worked example',
  built.packs.length === 1 && built.packs[0].key === D3_ID && built.packs[0].status === 'complete' &&
    built.packs[0].workedExample === false,
  JSON.stringify(built.packs)
);
expect(
  'the water answers carry what the visitor set and not people served, which travel on the record',
  built.packs[0]?.answers.daysOfAccessPerYear === '300' && built.packs[0]?.answers.withoutProjectM3PerYear === '0' &&
    !Object.keys(built.packs[0]?.answers ?? {}).some((k) => /population|served/i.test(k)),
  JSON.stringify(built.packs[0]?.answers)
);
{
  const partWay = buildSeal({ ...visit, water: { ...madeUpWater, result: { ...madeUpWater.result, vwbM3PerYear: null } } }, sheet, afterHerCheck);
  expect('a water estimate still waiting on a value crosses as incomplete', partWay.packs[0]?.status === 'incomplete', JSON.stringify(partWay.packs));
}
const builtText = JSON.stringify(built);
expect(
  'the seal carries no figure, no headline and no conversation',
  !/"figures"|"headline"|"messages"|"value":\s*\d/.test(builtText),
  'a computed number or the conversation was found in the seal'
);
expect(
  'every pack answer is the visitor’s text as typed',
  built.packs.every((p) => Object.values(p.answers).every((v) => typeof v === 'string')),
  JSON.stringify(built.packs)
);
expect(
  'an unticked box sends neither door key, so an ordinary save is the shape production reads today',
  !('wantsHuman' in built) && !('humanNote' in built),
  Object.keys(built).join(', ')
);
const ticked = buildSeal(visit, sheet, afterHerCheck, { wanted: true, note: '  Please look at criterion 4.  ' });
expect(
  'a ticked box sends the ask and the note, trimmed at its ends, and the server accepts it',
  ticked.wantsHuman === true && ticked.humanNote === 'Please look at criterion 4.' && 'seal' in readSeal(ticked),
  JSON.stringify({ wantsHuman: ticked.wantsHuman, humanNote: ticked.humanNote })
);
const tickedBlank = buildSeal(visit, sheet, afterHerCheck, { wanted: true, note: '   ' });
expect(
  'a ticked box with an empty note sends the ask alone',
  tickedBlank.wantsHuman === true && !('humanNote' in tickedBlank) && 'seal' in readSeal(tickedBlank),
  JSON.stringify(tickedBlank.humanNote)
);
const rowsForTeam = teamRows(sheet);
const waterForTeam = rowsForTeam.find((p) => p.pack === 'vwba-2.0');
expect(
  'the page sends every row’s state for the team, and a reason only on the Blocked row',
  waterForTeam?.states['2'] === 'fixable' &&
    waterForTeam?.states['4'] === 'blocked' &&
    Object.keys(waterForTeam?.blocked ?? {}).join() === '4',
  JSON.stringify(rowsForTeam)
);
mails.length = 0;
const tickedThrough = await post({ ...ticked, forTeam: rowsForTeam }, '192.0.2.98');
expect(
  'the desk’s ticked save goes through the route and the team gets its email',
  tickedThrough.status === 200 && mails.length === 1 && /Volumetric water benefits: Unlikely\./.test(mails[0].text),
  `got ${tickedThrough.status}: ${mails[0]?.text}`
);
const noteUnticked = buildSeal(visit, sheet, afterHerCheck, { wanted: false, note: 'typed, then unticked' });
expect(
  'a note typed and then unticked is not sent',
  !('wantsHuman' in noteUnticked) && !('humanNote' in noteUnticked),
  Object.keys(noteUnticked).join(', ')
);
const untouched = buildSeal(EMPTY_VISIT, { rows: {}, sorts: {} }, newRecord());
expect(
  'an empty visit seals as empty fields, a null pin, six unchecked criteria and no packs — never invented',
  'seal' in readSeal(untouched) && untouched.pin === null && untouched.packs.length === 0 &&
    untouched.worksheet.every((c) => c.state === 'unchecked') && untouched.record.name.value === '',
  JSON.stringify(untouched)
);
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
    JSON.stringify({ record: claimed.record, kindTicket: claimed.kindTicket, pin: claimed.pin, worksheet: claimed.worksheet, packs: claimed.packs }) === JSON.stringify(built),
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
