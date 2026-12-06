/**
 * The seal — what crosses the bridge to the paid site, and nothing else.
 *
 * THE BRIDGE IS ITEM S7, and its contract was ruled on 7 Sep 2026 from
 * production's proposal, carried by the maintainer's hand. When a visitor
 * clicks "Save this project and sign up", the visit in front of them is
 * sealed under a random ticket for one hour, the visitor goes to production's
 * sign-up with only the ticket in the address, and production claims the seal
 * once, server to server, behind a shared key. This file is the shape of that
 * seal and the check that refuses anything else.
 *
 * WHAT THE SEAL HOLDS, as ruled:
 *
 *   - the record fields — what it does, its type, its stage, where it is,
 *     what it is called — each with its source tag: typed, told Wellington,
 *     or from the pin (type and stage for "what kind" from 24 Sep 2026, item
 *     A16; told to production once, item O14); people served as the visitor
 *     said it, a count and "people" or "households", never converted, from
 *     27 Sep 2026 (ruling R4 of the people-served proposal; production
 *     ignores it until the maintainer carries its storage);
 *   - `kind`, the retired word, derived from the type and asked of nobody.
 *     PRODUCTION'S RECEIVER STILL READS IT. A seal sent without it arrived
 *     there as an empty record — the maintainer's live test of 25 Sep 2026,
 *     where a full desk conversation crossed and the visitor was told their
 *     screening had not made it across. So the word rides alongside the three
 *     new fields until her carry updates production's side, and it retires
 *     here on that day. Item O14. Where it comes from, and why it is a hint
 *     and never a verdict, is written above `pathwayKind` below;
 *   - FROM 26 NOV 2026, SHAPE 2 (core 0.4.0): no class. `kindTicket` carries the
 *     project's kind facts as plain values, in core's own shape and words
 *     (`kindTicket` in @waterbots/core/record): where the water comes from,
 *     where it is treated, whether it is safe, and the yes-or-no facts asked
 *     only where they apply, with the version of the rules they were given
 *     under. Each is there only where the visitor said it; a blank is left out,
 *     never filled. The paid site reads it back with core's `addScreeningTicket`
 *     and works the kind out itself. From 5 Dec 2026 (core 0.7.4) it also holds her saved ruling, under `ruling`,
 *     which crosses as saved and is read back by core's `readRuling`; null where her check had not ended. A visitor is never asked for a kind;
 *   - the basin pin as ids: the HydroSHEDS and Pfafstetter ids, the level,
 *     the stress label, the published area;
 *   - Phoebe's worksheet: each criterion's state and its way forward;
 *   - each calculator pack's answers, with the pack's own word for where it
 *     stands — complete, incomplete, pending or blocked (the maintainer's
 *     ruling of 8 Sep 2026: the pack's own word, a label and never a figure)
 *     — and flagged worked-example where that is what they are;
 *   - a sealed-at timestamp, written here on the server;
 *   - ONLY WHEN THE VISITOR TICKED THE BOX: `wantsHuman`, always true where it
 *     is present, and `humanNote`, a short note in their own words. The door
 *     to a person, item A18, built 26 Sep 2026: on a project with a Blocked
 *     row, the visitor may ask for the WaterBots team to look at it. A save
 *     without the tick carries neither key, so an ordinary save is the shape
 *     production already reads. The two keys are owed to production as a
 *     carry on item O14, and until that lands nobody there is reading them.
 *
 * NEVER A COMPUTED NUMBER. NEVER THE CONVERSATION'S TURNS. That line is not
 * only drawn in the client that builds the seal; it is enforced here, where
 * the seal is read. Every object is checked against the keys it may carry and
 * A KEY THAT IS NOT ON THE LIST REFUSES THE WHOLE SEAL. A body carrying
 * `messages`, `figures` or `headline` is not trimmed to fit; it is turned
 * away, so that the only way across is the way that was ruled.
 *
 * STRINGS ARE THE VISITOR'S OWN AND ARE CAPPED WHERE THE DESK CAPS THEM.
 * A field over its cap refuses the seal rather than being cut, for the same
 * reason the record relay drops one whole: a cut sentence is not the
 * visitor's sentence. The pin's numbers are the dataset's published ids and
 * area, which are not computed here and are the one place a number is a
 * fact rather than a result.
 *
 * Two things production should know, recorded in item S7 and repeated here
 * because this is the file they read: a pack's status is a classification
 * the pack makes and not a number, and a Level 4 pin's stress label is
 * derived from its Level 6 basins, which `stressDerived` says outright.
 */

import { randomBytes } from 'node:crypto';
import { KIND_FACTS, PROJECT_RULES, TREATMENTS, WATER_SOURCES, YES_NO_FACTS } from '@waterbots/core/projectKinds';
import { readRuling, type ScreeningTicket } from '@waterbots/core/agentMap';
import { DRINKING_WATER_TYPE, PROJECT_STAGES, PROJECT_TYPE_IDS, type ProjectStage, type ProjectTypeId } from '@waterbots/core/record';

/**
 * The name of this shape, so production can tell a seal from anything else, and one shape from the other. Shape 1 carried
 * the class; shape 2, from 26 Nov 2026, carries the kind facts in its place (`kindTicket`).
 */
export const SEAL_SHAPE = 'waterbots-open-harness/handoff/2';

/** The retired word, derived from the type and asked of nobody. Production's receiver still reads it. */
export const PATHWAY_KINDS = ['', 'water', 'carbon', 'both', 'neither'] as const;
export type PathwayKind = (typeof PATHWAY_KINDS)[number];

/**
 * The word for a type. Every type on the guidebook's list is a water stewardship type, so "water"; the drinking-water
 * type is also the safe-water carbon method's whole subject, so "both"; "none of these" means no type on the list matched,
 * not that no pathway applies, so "neither". No type yields "carbon" today; production reads the word. Blank for no type.
 */
export function pathwayKind(type: string): PathwayKind {
  if (type === '') return '';
  if (type === DRINKING_WATER_TYPE) return 'both';
  if (type === 'NONE') return 'neither';
  return (PROJECT_TYPE_IDS as readonly string[]).includes(type) ? 'water' : '';
}

/** One hour, as ruled. After this the store forgets the seal on its own. */
export const TICKET_TTL_SECONDS = 60 * 60;

/**
 * The most a seal may weigh on the wire. Four short fields, one pin, six
 * criteria and three packs of short answers come to well under two
 * kilobytes; sixteen leaves room for long ways forward and refuses a body
 * that is something else.
 */
export const MAX_SEAL_BYTES = 16 * 1024;

/* The desk's own caps. "What it does" is capped at 280 on the desk; the rail's
   name and place inputs at 160. A way forward is Phoebe's sentence or two. */
const MAX_DOES_CHARS = 280;
const MAX_NAME_CHARS = 160;
const MAX_PLACE_CHARS = 160;
const MAX_LABEL_CHARS = 80;
const MAX_ROUTE_CHARS = 600;
const MAX_ANSWER_CHARS = 200;
const MAX_CRITERIA = 12;
const MAX_PACKS = 10;
const MAX_ANSWERS_PER_PACK = 40;
/* The note to a person is the same length as "what it does": a few sentences,
   in the visitor's own words, capped where the rail's box caps it. */
export const MAX_HUMAN_NOTE_CHARS = 280;

export type SealSource = '' | 'typed' | 'chat' | 'pin';
export type SealType = '' | ProjectTypeId;
export type SealStage = '' | ProjectStage;
/** The retired word, derived from the type. See `pathwayKind`. */
export type SealKind = PathwayKind;
export type SealCriterionState = 'unchecked' | 'met' | 'not-yet';
export type SealPackStatus = 'complete' | 'incomplete' | 'pending' | 'blocked';

const SOURCES: readonly SealSource[] = ['', 'typed', 'chat', 'pin'];
const TYPES: readonly SealType[] = ['', ...PROJECT_TYPE_IDS];
const STAGES_OF_PROJECT: readonly SealStage[] = ['', ...PROJECT_STAGES];
const KINDS: readonly SealKind[] = PATHWAY_KINDS;
const STATES: readonly SealCriterionState[] = ['unchecked', 'met', 'not-yet'];
const STATUSES: readonly SealPackStatus[] = ['complete', 'incomplete', 'pending', 'blocked'];

export interface SealField {
  value: string;
  source: SealSource;
}

export interface SealRecord {
  does: SealField;
  type: SealField & { value: SealType };
  stage: SealField & { value: SealStage };
  kind: SealField & { value: SealKind };
  place: SealField;
  name: SealField;
  /**
   * People served, as the visitor said it — 27 Sep 2026, ruling R4. The count
   * as digits, or blank; the unit beside it, or blank with a blank count.
   * Households are never converted here. Production's receiver ignores a
   * field it does not know; storing it there is the maintainer's carry.
   */
  served: SealField & { unit: SealServedUnit };
}

export type SealServedUnit = '' | 'people' | 'households';
const SERVED_UNITS: readonly SealServedUnit[] = ['', 'people', 'households'];
/** The relay's own ceiling for a count (api/_wellingtonAnswer.ts). */
const MAX_SERVED = 10_000_000;

export interface SealPin {
  hybasId: number;
  pfafId: number;
  level: 4 | 6;
  stressLabel: string;
  subAreaKm2: number;
  /** True at Level 4, where the label is an area-weighted reading of Level 6. */
  stressDerived: boolean;
}

export interface SealCriterion {
  number: number;
  state: SealCriterionState;
  routeForward?: string;
}

export interface SealPack {
  key: string;
  name: string;
  status: SealPackStatus;
  workedExample: boolean;
  answers: Record<string, string>;
}

/** What the client sends. The server adds the shape name and the timestamp. */
export interface SealBody {
  record: SealRecord;
  /** The kind facts the visitor gave, as core's save ticket holds them (shape 2). */
  kindTicket: ScreeningTicket;
  pin: SealPin | null;
  worksheet: SealCriterion[];
  packs: SealPack[];
  /** Present only when the visitor ticked the box; never false. */
  wantsHuman?: true;
  /** Their note to the team, only beside `wantsHuman`. May be empty. */
  humanNote?: string;
}

/** What is stored, and what production receives. */
export interface Seal extends SealBody {
  shape: typeof SEAL_SHAPE;
  sealedAt: string;
}

/** A refusal names the field, so the client's message can too. */
export type SealReading = { seal: SealBody } | { problem: string };

/* --------------------------------------------------------------------------
   Reading a seal off a request body.
   -------------------------------------------------------------------------- */

class Refused extends Error {}

function refuse(message: string): never {
  throw new Refused(message);
}

function object(value: unknown, where: string, allowed: readonly string[]): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    refuse(`${where} is not an object`);
  }
  const record = value as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (!allowed.includes(key)) refuse(`${where} carries "${key}", which is not part of a seal`);
  }
  return record;
}

function text(value: unknown, where: string, max: number): string {
  if (typeof value !== 'string') refuse(`${where} is not text`);
  if (value.length > max) refuse(`${where} is longer than ${max} characters`);
  return value;
}

function oneOf<T extends string>(value: unknown, where: string, allowed: readonly T[]): T {
  if (typeof value !== 'string' || !(allowed as readonly string[]).includes(value)) {
    refuse(`${where} is not one of ${allowed.map((a) => `"${a}"`).join(', ')}`);
  }
  return value as T;
}

function wholeNumber(value: unknown, where: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    refuse(`${where} is not a whole number`);
  }
  return value;
}

function finite(value: unknown, where: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    refuse(`${where} is not a number`);
  }
  return value;
}

function field(value: unknown, where: string, max: number): SealField {
  const v = object(value, where, ['value', 'source']);
  return {
    value: text(v.value, `${where}.value`, max),
    source: oneOf(v.source, `${where}.source`, SOURCES),
  };
}

/** Blank, or a whole count from 1 to ten million with a unit; the two blank together. */
function readServed(value: unknown): SealRecord['served'] {
  if (value === undefined) return { value: '', unit: '', source: '' };
  const v = object(value, 'record.served', ['value', 'unit', 'source']);
  const count = text(v.value, 'record.served.value', 8);
  const unit = oneOf(v.unit, 'record.served.unit', SERVED_UNITS);
  const source = oneOf(v.source, 'record.served.source', SOURCES);
  if (count === '' && unit === '') return { value: '', unit: '', source };
  const n = /^[1-9][0-9]*$/.test(count) ? Number(count) : NaN;
  if (!(n >= 1 && n <= MAX_SERVED) || unit === '') {
    refuse('record.served is not a whole count from 1 to 10,000,000 with "people" or "households"');
  }
  return { value: count, unit, source };
}

function readRecord(value: unknown): SealRecord {
  const v = object(value, 'record', ['does', 'type', 'stage', 'kind', 'place', 'name', 'served']);
  const type = field(v.type, 'record.type', MAX_LABEL_CHARS);
  const stage = field(v.stage, 'record.stage', MAX_LABEL_CHARS);
  const kind = field(v.kind, 'record.kind', MAX_LABEL_CHARS);
  const typeValue = oneOf(type.value, 'record.type.value', TYPES);
  /* The pair has to agree. `kind` is derived from the type and nothing else,
     so a seal whose two fields disagree was not built by this site's sender
     and is turned away rather than passed on. The source tag is not held to
     the type's: the word derives from the type, and how the type came to be
     known is a separate fact. */
  const kindValue = oneOf(kind.value, 'record.kind.value', KINDS);
  const derived = pathwayKind(typeValue);
  if (kindValue !== derived) {
    refuse(
      `record.kind.value is "${kindValue}" but the type "${typeValue}" derives "${derived}"`
    );
  }
  return {
    does: field(v.does, 'record.does', MAX_DOES_CHARS),
    type: { value: typeValue, source: type.source },
    stage: { value: oneOf(stage.value, 'record.stage.value', STAGES_OF_PROJECT), source: stage.source },
    kind: { value: kindValue, source: kind.source },
    place: field(v.place, 'record.place', MAX_PLACE_CHARS),
    name: field(v.name, 'record.name', MAX_NAME_CHARS),
    served: readServed(v.served),
  };
}

/**
 * The kind facts, as core's save ticket holds them. Only core's own keys, a word on core's list or a yes or no for each, and
 * the version of the rules: anything else refuses the seal, as every other part does.
 */
function readScreeningTicket(value: unknown): ScreeningTicket {
  const v = object(value, 'kindTicket', [...KIND_FACTS, 'rules', 'ruling']);
  const ticket: Omit<ScreeningTicket, "ruling"> & { ruling?: ScreeningTicket["ruling"] } = {};
  if (v.waterSource !== undefined) ticket.waterSource = oneOf(v.waterSource, 'kindTicket.waterSource', WATER_SOURCES);
  if (v.treatment !== undefined) ticket.treatment = oneOf(v.treatment, 'kindTicket.treatment', TREATMENTS);
  for (const key of YES_NO_FACTS) {
    if (v[key] === undefined) continue;
    if (typeof v[key] !== 'boolean') refuse(`kindTicket.${key} is not true or false`);
    ticket[key] = v[key] as boolean;
  }
  if (v.rules !== undefined) {
    if (!Number.isInteger(v.rules) || (v.rules as number) < 1 || (v.rules as number) > PROJECT_RULES) refuse(`kindTicket.rules is not a version from 1 to ${PROJECT_RULES}`);
    ticket.rules = v.rules as number;
  }
  /* HER SAVED RULING, as the screening carries it (core 0.7.4): null when her check had not ended. Anything that is not a ruling of this
     rule's version refuses the seal; a ruling is copied exactly as core reads it, and never ruled again here. */
  const ruling = v.ruling === undefined || v.ruling === null ? null : readRuling(v.ruling);
  if (v.ruling !== undefined && v.ruling !== null && ruling === null) refuse('kindTicket.ruling is not a ruling of the version this site reads');
  return { ...ticket, ruling };
}

function readPin(value: unknown): SealPin | null {
  if (value === null) return null;
  const v = object(value, 'pin', ['hybasId', 'pfafId', 'level', 'stressLabel', 'subAreaKm2', 'stressDerived']);
  const level = v.level;
  if (level !== 4 && level !== 6) refuse('pin.level is not 4 or 6');
  const derived = v.stressDerived;
  if (typeof derived !== 'boolean') refuse('pin.stressDerived is not true or false');
  if (derived !== (level === 4)) refuse('pin.stressDerived does not match pin.level');
  return {
    hybasId: wholeNumber(v.hybasId, 'pin.hybasId'),
    pfafId: wholeNumber(v.pfafId, 'pin.pfafId'),
    level,
    stressLabel: text(v.stressLabel, 'pin.stressLabel', MAX_LABEL_CHARS),
    subAreaKm2: finite(v.subAreaKm2, 'pin.subAreaKm2'),
    stressDerived: derived,
  };
}

function readWorksheet(value: unknown): SealCriterion[] {
  if (!Array.isArray(value)) refuse('worksheet is not a list');
  if (value.length > MAX_CRITERIA) refuse(`worksheet has more than ${MAX_CRITERIA} criteria`);
  return value.map((entry, i) => {
    const where = `worksheet[${i}]`;
    const v = object(entry, where, ['number', 'state', 'routeForward']);
    const criterion: SealCriterion = {
      number: wholeNumber(v.number, `${where}.number`),
      state: oneOf(v.state, `${where}.state`, STATES),
    };
    if (v.routeForward !== undefined) {
      criterion.routeForward = text(v.routeForward, `${where}.routeForward`, MAX_ROUTE_CHARS);
    }
    return criterion;
  });
}

function readPacks(value: unknown): SealPack[] {
  if (!Array.isArray(value)) refuse('packs is not a list');
  if (value.length > MAX_PACKS) refuse(`packs has more than ${MAX_PACKS} entries`);
  return value.map((entry, i) => {
    const where = `packs[${i}]`;
    const v = object(entry, where, ['key', 'name', 'status', 'workedExample', 'answers']);
    if (typeof v.workedExample !== 'boolean') refuse(`${where}.workedExample is not true or false`);
    if (typeof v.answers !== 'object' || v.answers === null || Array.isArray(v.answers)) {
      refuse(`${where}.answers is not an object`);
    }
    const raw = v.answers as Record<string, unknown>;
    const keys = Object.keys(raw);
    if (keys.length > MAX_ANSWERS_PER_PACK) refuse(`${where}.answers has more than ${MAX_ANSWERS_PER_PACK} fields`);
    const answers: Record<string, string> = {};
    for (const key of keys) {
      text(key, `${where}.answers key`, MAX_LABEL_CHARS);
      answers[key] = text(raw[key], `${where}.answers.${key}`, MAX_ANSWER_CHARS);
    }
    return {
      key: text(v.key, `${where}.key`, MAX_LABEL_CHARS),
      name: text(v.name, `${where}.name`, MAX_LABEL_CHARS),
      status: oneOf(v.status, `${where}.status`, STATUSES),
      workedExample: v.workedExample,
      answers,
    };
  });
}

/**
 * Read a seal off a parsed request body, or say what was wrong with it.
 *
 * Nothing is repaired and nothing is trimmed. The body is the seal exactly,
 * or it is refused with the first problem found.
 */
export function readSeal(value: unknown): SealReading {
  try {
    const v = object(value, 'the seal', ['record', 'kindTicket', 'pin', 'worksheet', 'packs', 'wantsHuman', 'humanNote']);
    if (!('record' in v) || !('kindTicket' in v) || !('pin' in v) || !('worksheet' in v) || !('packs' in v)) {
      refuse('the seal is missing one of record, kindTicket, pin, worksheet, packs');
    }
    const seal: SealBody = {
      record: readRecord(v.record),
      kindTicket: readScreeningTicket(v.kindTicket),
      pin: readPin(v.pin),
      worksheet: readWorksheet(v.worksheet),
      packs: readPacks(v.packs),
    };
    /* The door to a person. `false` is said by leaving the key out, so a seal
       that carries it says only one thing; and a note without the ask is a
       note to nobody, so it is turned away rather than passed on. */
    if ('wantsHuman' in v) {
      if (v.wantsHuman !== true) refuse('wantsHuman is present but is not true');
      seal.wantsHuman = true;
      if ('humanNote' in v) seal.humanNote = text(v.humanNote, 'humanNote', MAX_HUMAN_NOTE_CHARS);
    } else if ('humanNote' in v) {
      refuse('humanNote is present without wantsHuman');
    }
    return { seal };
  } catch (error) {
    if (error instanceof Refused) return { problem: error.message };
    throw error;
  }
}

/** The seal as stored: the body, its shape name and the moment it was sealed. */
export function sealed(body: SealBody, now: Date): Seal {
  return { shape: SEAL_SHAPE, sealedAt: now.toISOString(), ...body };
}

/* --------------------------------------------------------------------------
   Tickets.
   -------------------------------------------------------------------------- */

/**
 * The ticket's shape, as production accepts it: 16 to 128 characters from
 * A–Z, a–z, 0–9, underscore and hyphen. Ours are 32.
 */
export const TICKET_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

/**
 * A fresh ticket: 24 random bytes, written in the URL-safe alphabet, which
 * comes to 32 characters and 192 bits. Nobody guesses one.
 */
export function newTicketId(): string {
  return randomBytes(24).toString('base64url');
}

export function isTicketId(value: unknown): value is string {
  return typeof value === 'string' && TICKET_PATTERN.test(value);
}

/** Where a seal lives in the store. */
export function sealKey(ticketId: string): string {
  return `handoff:seal:${ticketId}`;
}
