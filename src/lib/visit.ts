/**
 * The visit — everything this console knows about the project in front of it.
 *
 * ONE PLACE, HELD BY THE SHELL, KEPT FOR THIS VISIT ONLY. Nothing here is
 * written to storage. A reload starts over, and the page says so. That is the
 * no-memory-across-visits ruling of 21 Aug 2026, unchanged; what changed on
 * 2 Sep 2026 (item S11) is that the pieces the surfaces already held —
 * Phoebe's worksheet rows, the calculator's answers — now sit together with
 * the two new ones, the project context and the map pin, so that the desk can
 * read them and Wellington's rows derive from them.
 *
 * ROWS DERIVE. THEY ARE NEVER INVENTED. `deskRows` turns the visit into record
 * rows. `nextStepRows` is what the right rail shows: the current stage's one
 * invite first, then derived rows that never outrank it. Place-filled does not
 * put the map ahead of an Eligibility invite. Ruled 16 Sep 2026.
 *
 * ~~THE SAVE ACTION IS A DOOR, NOT A BRIDGE.~~ **THE SAVE ACTION IS THE
 * BRIDGE, from 8 Sep 2026.** Until then "Save this project and sign up"
 * opened waterbots.ai in a new window and carried nothing across — the
 * two-window fallback, maintainer's ruling of 2 Sep 2026. Now the click
 * seals the visit and moves the page to production's sign-up with a ticket
 * in the address (item S7; src/lib/handoff.ts). The row is still always
 * last and still derives nothing; what it carries is the visit and nothing
 * else, and this site keeps no copy.
 */

import { factsWithKind, type GivenKindFacts } from '@waterbots/core/projectKinds';
import { RECORD_TITLES } from '@waterbots/core/report';
import type { ProjectStage as ProjectStageId, ProjectTypeId } from '@waterbots/core/record';
import {
  HER_PACKS,
  classFor,
  contextFor,
  counts,
  nothingLeftToAsk as nothingLeftOn,
  onePathDone as onePathDoneOn,
  PATHWAY_LABEL,
  pathwayState,
  readiness,
  section,
  stateOf,
  verdictRows,
  worksheetTally,
  type TallyLine,
  type Sheet,
} from '@waterbots/phoebe';
import type { Surface } from './surfaces';

/* --------------------------------------------------------------------------
   The project context — what a visit says about its project.
   -------------------------------------------------------------------------- */

/**
 * THE TYPE AND THE STAGE, for "what kind" — item A16, 24 Sep 2026. The type
 * is the one standard project type Wellington matched the visitor's words to
 * and they confirmed, as an id from the shared file; a drinking-water project
 * also carries its class; the stage is on paper, being built, or already
 * running. Each is logged only on the visitor's yes, in his prompt, and each
 * is checked against the closed lists by the relay and again by the client.
 * "What kind" — water, carbon or unsure, the maintainer's brief of 2 Sep
 * 2026 — retired the same day: which pathway a project fits is Phoebe's to
 * find, never a field. The "standard of interest" chips died on 2 Sep 2026
 * and stay dead.
 */
export type ProjectType = '' | ProjectTypeId;
export type ProjectStage = '' | ProjectStageId;

/**
 * WHERE THE WATER COMES FROM, WHETHER IT IS TREATED AND WHERE, AND WHETHER IT IS SAFE (26 Nov 2026, core 0.4.0). Plain
 * facts, in core's words (`@waterbots/core/projectKinds`). Nobody is asked for a kind or a class: core works out how the
 * project is counted from these. Whoever the visitor tells, the last word they said stands, and every reading is worked
 * out again from it (RULINGS.md, section 4).
 */
export type KindFacts = GivenKindFacts;

/** The agents a visitor may tell a kind fact to. */
export type KindTeller = 'wellington' | 'calvin' | 'violet';

/**
 * Where a context field came from. Provenance stays honest on the card:
 * "typed" is the visitor's own entry on the form, "chat" is their own words to
 * Wellington, "pin" is the basin they clicked. Empty means empty.
 */
export type Provenance = '' | 'typed' | 'chat' | 'pin';

/**
 * PEOPLE SERVED — 27 Sep 2026, the maintainer's rulings on the people-served
 * proposal. The standard measure for a water supply project, as the visitor
 * said it. Households travel as households and are never converted on this
 * site; the conversion is Calvin's brief, from a household size with a source.
 * The relay checks it (api/_wellingtonAnswer.ts) and the client again.
 */
export type ServedUnit = 'people' | 'households';
export interface Served {
  count: number;
  unit: ServedUnit;
}

/** The two water supply types — the only ones Wellington asks people served of. */
export const WATER_SUPPLY_TYPES: readonly string[] = ['C-11', 'C-19'];

/** "2,400 households" — the count and the unit the visitor used, never converted. */
export function servedWords(served: Served): string {
  const unit = served.count === 1 ? (served.unit === 'people' ? 'person' : 'household') : served.unit;
  return `${served.count.toLocaleString('en-US')} ${unit}`;
}

/**
 * WHETHER PEOPLE USE THE WATER AT HOME — the agent map's one more fact for a new or alternative supply (C-11), asked once
 * the water path is in play (core 0.3.0, 25 Nov 2026). "not sure" is an answer. The words are core's.
 */
export type HomeUse = 'yes' | 'no' | 'not sure';
export const HOME_USE_TYPE = 'C-11';

/**
 * PROJECT FACTS THE VISITOR TOLD CALVIN OR VIOLET that Wellington's fields do not hold, for the shared record (agent rule
 * 10). The shapes are core's (GivenFacts, @waterbots/core/record), written out because this file is compiled alone.
 */
export interface Told {
  country?: string;
  population?: { served?: number; mode?: ServedUnit; householdSize?: number };
  pumpPower?: 'hand' | 'gravity' | 'solar' | 'diesel' | 'grid';
}
export type Teller = 'calvin' | 'violet';

export interface VisitContext {
  /**
   * What the project does, in the visitor's own words to Wellington. The
   * first thing his interview asks, because it is the first thing Phoebe
   * needs. Never typed on a form; only heard. Added 4 Sep 2026.
   */
  does: string;
  /** What the visitor calls the project. Empty until they say. */
  name: string;
  /** Where it is, in their words — or the pinned basin's, if they left it blank. */
  place: string;
  type: ProjectType;
  /** The source, the treatment and whether the water is safe, as the visitor said them. Empty until they say. */
  kindFacts: KindFacts;
  /** Who each kind fact was said to, for the record's source. Left out: Wellington. */
  kindFactsBy?: Partial<Record<keyof KindFacts, KindTeller>>;
  stage: ProjectStage;
  /** People served, as the visitor said it. Null until they say. */
  served: Served | null;
  /** A new or alternative supply only: whether people use the water at home. Absent until they say. */
  homeUse?: HomeUse;
  /**
   * A fact Phoebe's readings rest on changed after the visitor first gave it (core 0.5.0, 26 Nov 2026): the source, the
   * treatment, another kind fact, or home use. Her readings are off the record until her next turn, which works every row
   * and pathway out again; then it clears. As core's `changeFacts` does on a record.
   */
  readingsOff?: boolean;
  provenance: {
    does: Provenance;
    name: Provenance;
    place: Provenance;
    type: Provenance;
    stage: Provenance;
    served: Provenance;
  };
}

/**
 * True once anything is on the record: a fact the visitor gave, or a pinned
 * basin. The save button waits for it — the maintainer's walk of 13 Nov 2026:
 * on landing there is nothing to save, so the site menu's Sign up is the door.
 */
export function somethingOnRecord(visit: { context: VisitContext; pin: unknown }): boolean {
  const c = visit.context;
  return (
    Boolean(visit.pin) ||
    c.served !== null ||
    Object.keys(c.kindFacts).length > 0 ||
    [c.does, c.name, c.place, c.type, c.stage].some((v) => String(v).trim() !== '')
  );
}

export const EMPTY_CONTEXT: VisitContext = {
  does: '',
  name: '',
  place: '',
  type: '',
  kindFacts: {},
  stage: '',
  served: null,
  provenance: { does: '', name: '', place: '', type: '', stage: '', served: '' },
};

/** What Wellington learned this turn, from the visitor's own words and their yes. */
export interface Learned extends KindFacts {
  does?: string;
  name?: string;
  place?: string;
  type?: ProjectTypeId;
  stage?: ProjectStageId;
  served?: Served;
  homeUse?: HomeUse;
}

/**
 * The visitor typed a field on the form. Their entry, their provenance.
 * A blank clears the field and its provenance.
 */
export function typedContext(context: VisitContext, field: 'name' | 'place', value: string): VisitContext {
  return {
    ...context,
    [field]: value,
    provenance: { ...context.provenance, [field]: value.trim() === '' ? '' : 'typed' },
  };
}

/**
 * Wellington learned something. ONE SOURCE OF TRUTH, TWO WRITERS, ONE RULE:
 * a typed entry is never overwritten by what he heard; a blank field, or one
 * he filled earlier, or one the pin filled, takes the visitor's words to him.
 * Only the visitor's own words fill a field — the relay and the client both
 * check that his context came back as stated, never inferred.
 */
export function learnedContext(context: VisitContext, learned: Learned): VisitContext {
  /* The kind facts first: a source or a treatment that changes takes the old line for what it does off, and a new line in
     the same answer takes its place (core 0.5.0). */
  let next = withKind(context, learned);
  const take = (field: 'does' | 'name' | 'place' | 'type' | 'stage', value: string) => {
    if (next.provenance[field] === 'typed') return;
    next = {
      ...next,
      [field]: value,
      provenance: { ...next.provenance, [field]: 'chat' },
    };
  };
  if (learned.does) take('does', learned.does);
  if (learned.name) take('name', learned.name);
  /* A more exact place the visitor gave Bridget is never undone by the shorter one he heard first (24 Nov 2026). */
  const heard = learned.place?.trim().toLowerCase() ?? '';
  const held = next.provenance.place === 'chat' ? next.place.trim().toLowerCase() : '';
  if (learned.place && !(held !== heard && held.includes(heard))) take('place', learned.place);
  if (learned.type) take('type', learned.type);
  if (learned.stage) take('stage', learned.stage);
  if (learned.served) {
    next = { ...next, served: learned.served, provenance: { ...next.provenance, served: 'chat' } };
  }
  /* A fact about a new or alternative supply and nothing else. */
  if (learned.homeUse && next.type === HOME_USE_TYPE) next = { ...next, homeUse: learned.homeUse, ...(next.homeUse && next.homeUse !== learned.homeUse ? { readingsOff: true } : {}) };
  else if (next.homeUse && next.type !== HOME_USE_TYPE) {
    const { homeUse: _gone, ...rest } = next;
    next = rest;
  }
  return next;
}

/** The kind facts a turn gave, in place of what the visit held: the last word the visitor said stands. */
export function withKind(context: VisitContext, given: KindFacts, by: KindTeller = 'wellington'): VisitContext {
  const said = Object.fromEntries(
    (['waterSource', 'treatment', 'sourceSafe', 'outThreeMonths', 'repairPlanned', 'noRepairThreeMonths', 'publicPiped', 'pipedShownUnsafe'] as const)
      .filter((key) => given[key] !== undefined)
      .map((key) => [key, given[key]])
  ) as KindFacts;
  if (Object.keys(said).length === 0 || Object.entries(said).every(([key, value]) => context.kindFacts[key as keyof KindFacts] === value)) return context;
  const kindFactsBy = { ...context.kindFactsBy };
  for (const key of Object.keys(said) as (keyof KindFacts)[]) {
    if (by === 'wellington') delete kindFactsBy[key];
    else kindFactsBy[key] = by;
  }
  /* A FACT THAT CHANGES, as core's `changeFacts` rules (core 0.5.0): one the visitor had given, now said otherwise. Every
     reading is worked out again, and what the project does was said about the old source and treatment, so it comes off. */
  const changed = (Object.keys(said) as (keyof KindFacts)[]).filter((key) => context.kindFacts[key] !== undefined && context.kindFacts[key] !== said[key]);
  const next: VisitContext = { ...context, kindFacts: { ...context.kindFacts, ...said }, kindFactsBy, ...(changed.length > 0 ? { readingsOff: true } : {}) };
  if (changed.includes('waterSource') || changed.includes('treatment')) return { ...next, does: '', provenance: { ...next.provenance, does: '' } };
  return next;
}

/**
 * THE CLASS PHOEBE'S ROWS ARE SORTED BY, in her packs' word, from the facts as they stand: her package's own reading of the
 * kind core works out (`classFor`). "" while the facts name none. Nobody is asked for it.
 */
export function herClass(visit: { context: Pick<VisitContext, 'kindFacts'> }): string {
  return classFor({ facts: factsWithKind(visit.context.kindFacts) });
}

/**
 * A more exact place, in the visitor's own words to Bridget — the maintainer's ruling of 24 Nov 2026. It goes in front of
 * what Wellington heard, so the country they gave is kept: "Kitui" beside "Kenya" is "Kitui, Kenya". Words that name a
 * country themselves stand alone. A typed place is never overwritten.
 */
export function placedContext(context: VisitContext, place: string, namesACountry: (text: string) => boolean): VisitContext {
  const text = place.trim();
  if (text === '' || context.provenance.place === 'typed') return context;
  const had = context.provenance.place === 'pin' ? '' : context.place.trim();
  if (had.toLowerCase().includes(text.toLowerCase())) return context;
  const next = had === '' || namesACountry(text) ? text : `${text}, ${had}`;
  return { ...context, place: next, provenance: { ...context.provenance, place: 'chat' } };
}

/**
 * The pin filled the place, or cleared what it had filled. Never touches a
 * typed place, and never a place the visitor told Wellington.
 */
export function pinnedContext(context: VisitContext, pin: MapPin | null): VisitContext {
  const wrote = context.provenance.place === 'pin';
  if (pin === null) {
    return wrote ? { ...context, place: '', provenance: { ...context.provenance, place: '' } } : context;
  }
  if (context.provenance.place === 'typed' || context.provenance.place === 'chat') return context;
  return { ...context, place: describePin(pin), provenance: { ...context.provenance, place: 'pin' } };
}

/* --------------------------------------------------------------------------
   The map pin — the one basin this visit is about.
   -------------------------------------------------------------------------- */

export interface MapPin {
  /** HydroSHEDS identifiers, as published. */
  hybasId: number;
  pfafId: number;
  /** Which layer it was pinned from. Level 4 stress is derived; Level 6 is WRI's. */
  level: 4 | 6;
  /** WRI's exact published stress label for the basin, or the honest fallback. */
  stressLabel: string;
  /** Sub-basin area in km², as published. */
  subAreaKm2: number;
}

/** One line naming the basin the way the map's tooltip does. */
export function describePin(pin: MapPin): string {
  return `HYBAS ${pin.hybasId} · Level ${pin.level} · ${pin.stressLabel}`;
}

/* --------------------------------------------------------------------------
   The whole visit.
   -------------------------------------------------------------------------- */

/**
 * Where this visit is in the free screening loop. Console-owned, this visit
 * only. Place-filled never moves the stage to Partners — that wait is Phoebe
 * finishing, then Wellington inviting the map. Ruled 16 Sep 2026.
 */
export type ScreeningStage = 'learn' | 'eligibility' | 'partners' | 'quantify';

/**
 * THE WATER ESTIMATE — Violet's D-3 screen, the open core's, from 22 Nov 2026
 * (her word on #189). What the visitor set and what her engine gave back, kept
 * as her screen hands it over; this site works none of it out. Null until the
 * visitor changes something on her screen.
 *
 * ONLY THE PARTS THIS SITE READS are written here. Her package's own types,
 * D3Input and D3Result in @waterbots/violet/engine, are wider and fit this
 * shape; they are not imported, so the checks that compile this file alone,
 * with plain Node resolution, need not reach the package.
 */
export interface WaterEstimate {
  input: {
    view: string;
    option: string;
    withoutProjectM3PerYear?: number;
    accessLevel?: string;
    meteredM3PerYear?: number;
    flowM3PerHour?: number;
    operatingHoursPerYear?: number;
    litresPerPersonPerDay?: { value: number; source: string };
    daysOfAccessPerYear?: number;
    population?: { mode?: string; served?: number; householdSize?: number };
  };
  result: {
    /** Her module's standing, "Draft — pending expert review". */
    status: string;
    /** The volumetric water benefit, m³ a year; null until every value it needs is known. */
    vwbM3PerYear: number | null;
    /** The labels of every value still awaited. */
    awaiting: string[];
  };
}

/** The method's name, as Calvin's water chip, the report and the save call it. */
export const WATER_METHOD_NAME = 'VWBA 2.0 · D-3 Volume Provided';

/** The method's key in the save, kept from this site's own pack so the paid site's receiver reads the same key. */
export const WATER_METHOD_ID = 'vwba-2.0-d3-volume-provided';

export interface Visit {
  context: VisitContext;
  pin: MapPin | null;
  /** The water estimate from Violet's screen, or null before the visitor touched it. */
  water: WaterEstimate | null;
  stage: ScreeningStage;
  /** Wellington's real Eligibility invite, copied onto Phoebe's thread once. */
  eligibilityInvite: string;
  /** His line to Bridget, copied onto her thread once — "Wellington comes to you", 14 Nov 2026. */
  partnersInvite: string;
  /** His lines to Calvin and Violet, at the head of their desks — the same hand-off for every agent, 24 Nov 2026. */
  quantifyInvite: string;
  waterInvite: string;
  /** Bridget has handed the visitor on without a basin: her step does not hold them (24 Nov 2026). */
  partnersDone?: boolean;
  /** Phoebe has handed the visitor on with a path done or closed: what she has not read is "more to learn" (24 Nov 2026). */
  eligibilityHanded?: boolean;
  /** What the visitor told Calvin and Violet about the project, for the shared record (25 Nov 2026). */
  told?: Partial<Record<Teller, Told>>;
  /** Their part of Step 3 is ended, with a figure that came from the visitor's answers (25 Nov 2026). Opening ends nothing. */
  calvinDone?: boolean;
  violetDone?: boolean;
  /** True once he has invited Partners while the stage is partners. */
  invitedPartners: boolean;
  /** True once he has invited Quantify. */
  invitedQuantify: boolean;
}

export const EMPTY_VISIT: Visit = {
  context: EMPTY_CONTEXT,
  pin: null,
  water: null,
  stage: 'learn',
  eligibilityInvite: '',
  partnersInvite: '',
  quantifyInvite: '',
  waterInvite: '',
  invitedPartners: false,
  invitedQuantify: false,
};

/**
 * Every row she asks has a verdict, on at least one pathway she reads.
 *
 * A pathway whose own test says it does not apply is done too: there is nothing
 * left to ask there, and holding the visit open for rows that do not exist would
 * be a wait for something that is never coming.
 */
export function eligibilityDone(visit: Visit, sheet: Sheet): boolean {
  return onePathDoneOn(sheet, herClass(visit));
}

/** One path she reads is done or closed: her package's rule. */
export const onePathDone = onePathDoneOn;

/**
 * HER PART IS DONE, as the agent map reads it (J4, 23 Nov 2026): `eligibilityDone`, and she has looked at every
 * pathway she reads. Without the second half, closing the first path counted as the end of her step, and the other
 * path was never asked about at all.
 */
export function phoebeDone(visit: Visit, sheet: Sheet): boolean {
  const packs = HER_PACKS.filter((pack) => section(pack) !== undefined);
  return eligibilityDone(visit, sheet) && packs.every((pack) => Object.keys(sheet.rows[pack] ?? {}).length > 0);
}

/**
 * Every question she asks has an answer, on every pathway still open. Stricter than `phoebeDone`: with this, there is
 * nothing left for her to ask, so Wellington comes whether or not her answer handed back (24 Nov 2026).
 */
export const nothingLeftToAsk = nothingLeftOn;

/** Opening Eligibility during learn starts that stage. Later stages stay put. */
export function openedEligibility(visit: Visit): Visit {
  if (visit.stage === 'learn') return { ...visit, stage: 'eligibility' };
  return visit;
}

/**
 * Wellington's route field advances the loop, and never skips Eligibility.
 * His Eligibility reply is stored as-is so Phoebe's thread can copy it.
 */
export function applyWellingtonRoute(
  visit: Visit,
  route: 'none' | 'eligibility' | 'quantification' | 'water' | 'map' | 'paid',
  reply: string
): Visit {
  const text = reply.trim();
  if (route === 'eligibility' && (visit.stage === 'learn' || visit.stage === 'eligibility')) {
    return {
      ...visit,
      stage: 'eligibility',
      eligibilityInvite: text || visit.eligibilityInvite,
    };
  }
  /* His line to Bridget is kept whenever he routes to her, so it heads her
     chat however the visitor got there (14 Nov 2026); the invite itself still
     waits for the Partners stage. */
  if (route === 'map') {
    return {
      ...visit,
      invitedPartners: visit.invitedPartners || visit.stage === 'partners',
      partnersInvite: text || visit.partnersInvite,
    };
  }
  /* Calvin's desk and, from 23 Nov 2026, Violet's: both are the Quantify step. His line to each heads their desk,
     as it does Phoebe's and Bridget's pages (24 Nov 2026). */
  if (route === 'quantification' || route === 'water') {
    const next = handedOver(visit, route, text);
    return visit.stage === 'partners' || visit.stage === 'quantify' ? { ...next, stage: 'quantify', invitedQuantify: true } : next;
  }
  return visit;
}

/** Where each desk's hand-off line is kept. */
const INVITE_OF = {
  eligibility: 'eligibilityInvite',
  map: 'partnersInvite',
  quantification: 'quantifyInvite',
  water: 'waterInvite',
} as const satisfies Partial<Record<Surface, keyof Visit>>;

/** Wellington's hand-off line for a desk, or '' before he has given one. His own desk has none. */
export function inviteFor(visit: Visit, surface: Surface): string {
  return surface === 'desk' ? '' : visit[INVITE_OF[surface]];
}

/** His hand-off line put at the head of a desk. Nothing else about the visit moves. */
export function handedOver(visit: Visit, surface: Surface, line: string): Visit {
  const text = line.trim();
  return surface === 'desk' || text === '' ? visit : { ...visit, [INVITE_OF[surface]]: text };
}

/**
 * A pin is the Partners step's work, so a pin while the visit is at Partners
 * finishes it — Bridget's step, A22, 30–31 Oct 2026. Where a pathway read allows
 * Quantify the visit moves there, so Wellington's next answer points on to
 * Quantify and never back to the map; that is the invite the rail already
 * showed after a pin (ruled 30 Sep 2026), now written into the stage he reads.
 * Where none allows it the stage stays, and nothing is invited past it.
 */
export function pinnedVisit(visit: Visit, pin: MapPin | null, canQuantify: boolean): Visit {
  const next = { ...visit, pin, context: pinnedContext(visit.context, pin) };
  if (pin !== null && visit.stage === 'partners' && canQuantify) {
    return { ...next, stage: 'quantify', invitedQuantify: true };
  }
  return next;
}

/** When every criterion has a verdict, Eligibility is done and the loop returns to Wellington. */
export function applyEligibilityProgress(visit: Visit, sheet: Sheet): Visit {
  if ((visit.stage === 'learn' || visit.stage === 'eligibility') && eligibilityDone(visit, sheet)) {
    return { ...visit, stage: 'partners' };
  }
  return visit;
}

/* --------------------------------------------------------------------------
   The dispatch rows.
   -------------------------------------------------------------------------- */

/** Who a row comes from. The desk shows the sender's face on the row. */
export type RowSender = 'phoebe' | 'bridget' | 'calvin' | 'violet' | 'wellington';

export type RowAction =
  | { kind: 'surface'; label: string; surface: Surface }
  | { kind: 'link'; label: string; href: string };

export interface DeskRow {
  key: string;
  from: RowSender;
  /** One complete sentence. */
  sentence: string;
  action: RowAction;
  /**
   * The stage invite — the one filled-blue primary. Derived rows never
   * take this. Ruled 16 Sep 2026: one primary, on the rail, not also on
   * "Next phase".
   */
  primary?: boolean;
}

const group = (n: number) => n.toLocaleString('en-GB');

/** Each funding path by its plain name, as Phoebe says it in chat (14 Nov 2026). */
const PLAIN_PATH: Record<string, string> = { water: 'Volumetric water benefits', carbon: 'Carbon credits' };

/** What each read means, in a visitor's words, for the right panel (14 Nov 2026). */
const PLAIN_READ: Record<string, string> = {
  'likely-eligible': 'look likely so far',
  'likely-not': 'look unlikely for now',
  'not-enough-known': 'need a few more answers',
};

/**
 * The rows, derived from the visit and from nothing else.
 *
 * Phoebe's row exists once any criterion has moved. Bridget's once a place is
 * known — typed, heard by Wellington, or pinned — and a pinned basin fills it
 * (slice 2, maintainer's ruling of 7 Sep 2026; before that, only a pin made
 * her row). Calvin's once a pack has a with-project figure — and it says whether
 * the benefit is complete or still waiting on the without-project volume,
 * because a row that named a number while the benefit was incomplete would be
 * claiming more than the worksheet does. The save row is always last.
 */
/** One funding path's progress on Phoebe's worksheet, for the left rail: how many of its criteria are met, of how many. */
export interface RailTally {
  pack: string;
  /** The pathway's name, every time the same (rule 53): "Volumetric water benefits", "Carbon credits". */
  name: string;
  met: number;
  of: number;
  /** Her pathway test says this path does not fit the project: her package's word for it, in place of the count. */
  closed?: string;
}

/**
 * PROGRESS IN THE LEFT RAIL, NOT THE CHAT (the shared console page of 26 Nov 2026, rule 2): Phoebe's tally, as data,
 * drawn from her verdicts and never her prose.
 *
 * FROM 1 DEC 2026 (rules 57 and 59, the walks of 30 Nov): every pathway she reads shows FROM THE MOMENT SHE STARTS, not
 * only once she has looked at one of its rows, so her progress takes the record's place at once; and each reads in full
 * words, "2 of 4 criteria met". The met count and the criteria are her package's (`worksheetTally`, `verdictRows`); the
 * words are this site's rail. The criteria listed by name under each path wait for her package's next release.
 */
export function railTally(visit: Visit, sheet: Sheet): RailTally[] {
  const lines = new Map<string, TallyLine>(
    worksheetTally(sheet, HER_PACKS.map((pack) => ({ pack, context: contextFor(sheet, pack, herClass(visit)) }))).map((line) => [line.pack, line])
  );
  return HER_PACKS.filter((pack) => section(pack) !== undefined).map((pack) => {
    const context = contextFor(sheet, pack, herClass(visit));
    const line = lines.get(pack);
    const met = line?.states.find((s) => s.state === 'met')?.count ?? 0;
    const closed = pathwayState(sheet, pack, context) === 'does-not-apply' ? PATHWAY_LABEL['does-not-apply'] : undefined;
    return { pack, name: PLAIN_PATH[section(pack)!.sectionId] ?? section(pack)!.sectionName, met, of: line?.rows ?? verdictRows(pack, context).length, ...(closed ? { closed } : {}) };
  });
}

/** "2 of 4 criteria met", in full words (rule 59). One criterion is "1 of 1 criterion met". */
export function tallyWords(t: RailTally): string {
  return t.closed ?? `${t.met} of ${t.of} ${t.of === 1 ? 'criterion' : 'criteria'} met`;
}

/** The rail's progress beyond Phoebe's tally (rule 40): how many of the three steps have closed, and each one's line. */
export interface RailProgress {
  done: number;
  of: number;
  lines: string[];
}

/** A figure as the screening report prints it: up to one decimal, in the report's own number style. */
const figureWords = (n: number) => n.toLocaleString('en-GB', { maximumFractionDigits: 1 });

/**
 * PROGRESS FOLLOWS EACH STEP AS IT CLOSES (the shared console page, rule 40; the maintainer's walk of 29 Nov 2026, when
 * nothing moved for Bridget's step and Calvin's figure never showed). The bar counts the steps the journey bar marks done
 * (`journeyProgress`); the lines say what each closed step found: Bridget's basin, in her crew line's words, and each
 * calculator's first figure as soon as it is worked out, in the report's words and units. Drawn from the visit alone.
 */
export function railProgress(visit: Visit, sheet: Sheet, carbon: CarbonFigure | null): RailProgress {
  const steps = journeyProgress(visit, sheet, carbon);
  const lines: string[] = [];
  if (visit.pin) lines.push(crewStatus(visit, sheet, carbon).map);
  if (carbon) lines.push(`${PLAIN_PATH.carbon}: ${figureWords(carbon.er)} tCO₂e a year`);
  const m3 = visit.water?.result.vwbM3PerYear;
  if (m3 !== null && m3 !== undefined) lines.push(`${PLAIN_PATH.water}: ${figureWords(m3)} m³ a year`);
  return { done: Object.values(steps).filter(Boolean).length, of: Object.keys(steps).length, lines };
}

export function deskRows(visit: Visit, sheet: Sheet): DeskRow[] {
  const rows: DeskRow[] = [];

  /* Phoebe — one row per pathway she has worked, and the pathway's own reading
     on it. Never one merged verdict for the project: a project can be likely
     eligible on water and not enough known on carbon, and saying one word for
     both would be a claim neither pathway made. */
  for (const pack of HER_PACKS) {
    const part = section(pack);
    if (!part) continue;
    const context = contextFor(sheet, pack, herClass(visit));
    const state = pathwayState(sheet, pack, context);
    const tally = counts(sheet, pack, context);
    const looked = verdictRows(pack, context).filter(
      (row) => stateOf(sheet, pack, row.id).state !== 'unchecked'
    ).length;

    /* PLAIN WORDS, the maintainer's word of 14 Nov 2026 on #173: the line
       named the pathway and its read in the worksheet's own words ("The water
       pathway reads not enough known yet"). It now says the funding path and
       what the read means, as Phoebe does in chat. The read itself is still
       worked out from the rows and never from prose. */
    const name = PLAIN_PATH[part.sectionId] ?? part.sectionName;
    let sentence = '';
    if (state === 'does-not-apply') {
      sentence = `${name} do not fit this project. Phoebe's worksheet says why.`;
    } else if (looked > 0) {
      const open = [
        tally.fixable ? `${tally.fixable} can be fixed` : '',
        tally.unknown ? `${tally.unknown} to find out` : '',
        tally.blocked ? `${tally.blocked} cannot be fixed` : '',
      ].filter(Boolean);
      const read = PLAIN_READ[readiness(sheet, pack, context)];
      /* A Blocked row has no fix to show, only the card's reason, so where one
         stands the line says "or why it cannot". Corrected 26 Sep 2026. */
      const carries = tally.blocked
        ? 'The worksheet shows what would change each, or why it cannot.'
        : 'The worksheet shows what would change each.';
      sentence = open.length
        ? `${name} ${read}: ${tally.met} in place, ${open.join(', ')}. ${carries}`
        : `${name} ${read}, with ${tally.met} of the questions asked here in place. This is a first screening, not an official decision.`;
    }
    if (!sentence) continue;
    rows.push({
      key: `phoebe-${pack}`,
      from: 'phoebe',
      sentence,
      action: { kind: 'surface', label: 'Open the Eligibility worksheet', surface: 'eligibility' },
    });
  }

  /* Bridget — the place, then the pinned basin. Her row appears once a place
     is known, from wherever it came, and asks for the pin; the pin fills it
     with the basin's published reading. A row with no place would have
     nothing real to say, so there is none. */
  const place = visit.context.place.trim();
  if (visit.pin) {
    const pin = visit.pin;
    const derived = pin.level === 4 ? ' The Level 4 reading is derived from its Level 6 basins.' : '';
    rows.push({
      key: 'bridget',
      from: 'bridget',
      sentence: `The pinned basin is HYBAS ${pin.hybasId}, ${group(Math.round(pin.subAreaKm2))} km², reading ${pin.stressLabel} for water stress.${derived}`,
      action: { kind: 'surface', label: 'Open the map', surface: 'map' },
    });
  } else if (place !== '') {
    rows.push({
      key: 'bridget',
      from: 'bridget',
      sentence: `The project is in ${place}. Pin its basin on the map, and this row will carry the basin's water-stress reading.`,
      action: { kind: 'surface', label: 'Open the map', surface: 'map' },
    });
  }

  /* Violet — the water estimate, once the visitor has worked on it. Under Calvin until 23 Nov 2026.
     The figure and the words for what is missing are her engine's; the row
     carries her result's own status, a draft until an outside expert checks it. */
  if (visit.water) {
    const { result } = visit.water;
    if (result.vwbM3PerYear !== null) {
      const figure = result.vwbM3PerYear.toLocaleString('en-GB', { maximumFractionDigits: 0 });
      rows.push({
        key: `violet-${WATER_METHOD_ID}`,
        from: 'violet',
        sentence: `${WATER_METHOD_NAME} screens at ${figure} m³ a year of water provided — a screening estimate. ${result.status}. This is a first screening, not an official decision.`,
        action: { kind: 'surface', label: 'Open Violet’s desk', surface: 'water' },
      });
    } else {
      rows.push({
        key: `violet-${WATER_METHOD_ID}`,
        from: 'violet',
        sentence: `${WATER_METHOD_NAME} is part-way through and still needs: ${result.awaiting.join(', ')}.`,
        action: { kind: 'surface', label: 'Open Violet’s desk', surface: 'water' },
      });
    }
  }

  /* The save door is no longer a row. Look pass, 8 Sep 2026: the bridge's
     button sits at the foot of the crew rail, always in view, and the rows
     here are only what the visit produced. */
  return rows;
}

/**
 * The current invite — one row, the stage's next step, in Wellington's loop.
 * Learn has none yet. After Eligibility is done, the invite is back to
 * Dispatches until he invites Partners.
 */
export function currentInvite(visit: Visit, canQuantify = false): DeskRow | null {
  if (visit.stage === 'eligibility') {
    return {
      key: 'invite-eligibility',
      from: 'wellington',
      sentence: 'Phoebe can take this on the Eligibility step.',
      action: { kind: 'surface', label: 'Open Eligibility', surface: 'eligibility' },
      primary: true,
    };
  }
  if (visit.stage === 'partners' && !visit.invitedPartners) {
    return {
      key: 'invite-desk',
      from: 'phoebe',
      sentence: 'Phoebe has finished this visit. Wellington is on Dispatches.',
      action: { kind: 'surface', label: 'Open Dispatches', surface: 'desk' },
      primary: true,
    };
  }
  /* THE MAP ROW IS TAKEN ONCE A BASIN IS PINNED. Pinning is the step's work, so
     the row goes; what lands next is Wellington's invite to Quantify, and only
     where a pathway read allows it (the rule his own route to Quantify keeps,
     item A17). When none allows it the rail shows nothing until the next agent
     says they are ready. Maintainer's ruling, 30 Sep 2026. */
  if (visit.stage === 'partners' && visit.pin !== null) {
    return canQuantify ? quantifyInvite() : null;
  }
  if (visit.stage === 'partners') {
    return {
      key: 'invite-partners',
      from: 'wellington',
      sentence: 'Pin the basin on the Partners step, with Bridget.',
      action: { kind: 'surface', label: 'Open the map', surface: 'map' },
      primary: true,
    };
  }
  if (visit.stage === 'quantify') return quantifyInvite();
  return null;
}

function quantifyInvite(): DeskRow {
  return {
    key: 'invite-quantify',
    from: 'wellington',
    sentence:
      'The Quantify step can work out a screening figure.',
    action: { kind: 'surface', label: 'Open Quantify', surface: 'quantification' },
    primary: true,
  };
}

/**
 * SWITCHED OFF, 23 NOV 2026 (J4): the agent map decides who is called (src/lib/projectRecord.ts), and the
 * shell no longer asks this. Kept, not deleted.
 *
 * Whether any pathway she reads is one Calvin can screen: likely eligible, or
 * not enough known yet. Likely not, and a pathway that does not apply, are not.
 * The same rule Wellington's route to Quantify keeps (item A17, ruling R4).
 */
export function pathwayAllowsQuantify(visit: Visit, sheet: Sheet): boolean {
  return HER_PACKS.filter((pack) => section(pack) !== undefined).some((pack) => {
    const context = contextFor(sheet, pack, herClass(visit));
    if (pathwayState(sheet, pack, context) === 'does-not-apply') return false;
    const read = readiness(sheet, pack, context);
    return read === 'likely-eligible' || read === 'not-enough-known';
  });
}

/**
 * Only a row that SENDS the visitor somewhere clears when taken. That is the
 * stage's invite, and Bridget's ask for the pin. Every other row is a record
 * fact — Phoebe's readings, the pinned basin's water-stress reading, Calvin's
 * figures — and stays in the rail whether or not the visitor is on its step.
 * Maintainer's ruling, 30 Sep 2026.
 */
function sendsSomewhere(row: DeskRow, visit: Visit): boolean {
  return row.primary === true || (row.key === 'bridget' && visit.pin === null);
}

/**
 * A row that sends the visitor somewhere is taken when they are on that step,
 * or, for one that sends them to the map, once a basin is pinned. A taken row
 * leaves the rail; the shell draws what is left.
 */
export function rowTaken(row: DeskRow, surface: Surface, visit: Visit): boolean {
  if (row.action.kind !== 'surface' || !sendsSomewhere(row, visit)) return false;
  if (row.action.surface === surface) return true;
  return row.action.surface === 'map' && visit.pin !== null;
}

/**
 * What the right rail shows. The current invite is first. Derived rows may
 * follow and never outrank it. Bridget's pinned basin shows from Partners;
 * her ask for the pin only from Quantify, because at Partners the stage's own
 * invite asks for it, and two rows asking one thing is a repeated question
 * (A22, 30 Oct 2026). Calvin's figures wait until Quantify.
 */
export function nextStepRows(visit: Visit, sheet: Sheet): DeskRow[] {
  const invite = currentInvite(visit, pathwayAllowsQuantify(visit, sheet));
  const derived = deskRows(visit, sheet).filter((row) => {
    if (row.from === 'bridget') return visit.pin !== null ? visit.stage === 'partners' || visit.stage === 'quantify' : visit.stage === 'quantify';
    if (row.from === 'calvin' || row.from === 'violet') return visit.stage === 'quantify';
    if (row.from === 'phoebe') return visit.stage !== 'learn';
    return true;
  });
  return invite ? [invite, ...derived] : derived;
}

/** The surface the current invite opens, or null while still learning. */
export function inviteSurface(visit: Visit): Surface | null {
  const invite = currentInvite(visit);
  return invite?.action.kind === 'surface' ? invite.action.surface : null;
}

/* --------------------------------------------------------------------------
   What the journey bar fills in.
   -------------------------------------------------------------------------- */

/** Whether each of the three open phases has something from this visit. */
/* From 29 Nov 2026 (rule 40) Quantify is done when either calculator has its first figure: Calvin's counted too. */
export function journeyProgress(visit: Visit, sheet: Sheet, carbon: CarbonFigure | null = null): Record<'eligibility' | 'partners' | 'quantify', boolean> {
  return {
    eligibility: HER_PACKS.some((pack) =>
      verdictRows(pack, contextFor(sheet, pack, herClass(visit))).some(
        (row) => stateOf(sheet, pack, row.id).state !== 'unchecked'
      )
    ),
    partners: visit.pin !== null,
    quantify: visit.water !== null || carbon !== null,
  };
}

/* --------------------------------------------------------------------------
   THE CREW'S STATUS — the maintainer's word of 14 Nov 2026 (W27). The right
   panel is the crew, each with one plain line on where their part stands,
   worked out from the visit and the rows alone, never from anyone's prose:
   "Phoebe: water likely · carbon unlikely".
   -------------------------------------------------------------------------- */

/** Each funding path's short name in a status line. */
const SHORT_PATH: Record<string, string> = { water: 'Volumetric water benefits', carbon: 'Carbon credits' };

/**
 * Where one funding path stands, in rule 14's three words: likely, more to learn,
 * unlikely (RULINGS.md, section 3; the screens' older words went on 23 Nov 2026).
 * A path that does not apply and a path with a Blocked row are both unlikely.
 */
export function pathStatus(visit: Visit, sheet: Sheet, pack: string): 'likely' | 'unlikely' | 'more to learn' | 'not started' {
  const context = contextFor(sheet, pack, herClass(visit));
  /* A fact her readings rest on changed: no old reading stands until she has worked it out again (core 0.5.0). */
  if (visit.context.readingsOff) {
    const looked = verdictRows(pack, context).some((row) => stateOf(sheet, pack, row.id).state !== 'unchecked');
    return looked || pathwayState(sheet, pack, context) !== 'unchecked' ? 'more to learn' : 'not started';
  }
  if (pathwayState(sheet, pack, context) === 'does-not-apply') return 'unlikely';
  const read = readiness(sheet, pack, context);
  if (read === 'likely-not') return 'unlikely';
  if (read === 'likely-eligible') return 'likely';
  const looked = verdictRows(pack, context).some((row) => stateOf(sheet, pack, row.id).state !== 'unchecked');
  return looked || pathwayState(sheet, pack, context) === 'applies' ? 'more to learn' : 'not started';
}

/** Calvin's carbon headline, from the open core's engine, once the visitor has opened Quantify. */
export interface CarbonFigure {
  /** Emission reductions, tCO₂e a year, as the engine returned them. */
  er: number;
  /** "legacy" (V1.0) or "paa" (V2.0). */
  version: string;
}

/**
 * THE WORDS, FROM 21 NOV 2026 — the maintainer's word: each line says what
 * the agent is ready to do, then what they found, so it never reads as if the
 * visitor had fallen behind ("not started", "not done yet" are gone). The
 * "ready" line is the agent's offer; anything else is news.
 */
const READY: Record<Surface, string> = {
  desk: 'Ready to hear about your project',
  eligibility: 'Ready to check funding',
  map: 'Ready to find your basin',
  quantification: 'Ready to estimate',
  water: 'Ready to estimate',
};

/** A funding path's state, as the crew line says it. */
const PATH_WORDS: Record<ReturnType<typeof pathStatus>, string> = {
  likely: 'likely',
  unlikely: 'unlikely',
  'more to learn': 'more to learn',
  'not started': 'next',
};

/** One line per crew member, keyed by the step each one opens. */
export function crewStatus(
  visit: Visit,
  sheet: Sheet,
  carbon: CarbonFigure | null = null
): Record<Surface, string> {
  const c = visit.context;
  const asked = [c.does, c.type, c.stage, c.place.trim(), ...(WATER_SUPPLY_TYPES.includes(c.type) ? [c.served ? 'x' : ''] : [])];
  const known = asked.filter(Boolean).length;
  /* NO COUNT IN THE RIGHT RAIL (rule 56, the walks of 30 Nov 2026): "Knows 4 of 5 details" went. How much is left shows in
     the record itself, where every fact is listed and the empty ones say "not given yet". */
  const wellington = known === 0 ? READY.desk : known === asked.length ? 'Has your project' : 'Hearing about your project';

  const paths = HER_PACKS.filter((pack) => section(pack) !== undefined).map((pack) => ({
    name: SHORT_PATH[section(pack)!.sectionId] ?? section(pack)!.sectionName,
    status: pathStatus(visit, sheet, pack),
  }));
  const phoebe = paths.every((p) => p.status === 'not started')
    ? READY.eligibility
    : paths.map((p) => `${p.name[0].toUpperCase() + p.name.slice(1)}: ${PATH_WORDS[p.status]}`).join(" · ");

  const bridget = visit.pin ? `Basin found: ${visit.pin.stressLabel.toLowerCase()} water stress` : READY.map;

  /* Each has a line of their own from 23 Nov 2026 (J5); Violet's estimate was on Calvin's line until then. */
  /* Ready once their part is done: opening a desk is not an estimate (25 Nov 2026). */
  const calvin = !carbon ? READY.quantification : visit.calvinDone ? 'Carbon estimate ready' : 'Estimate started';
  const violet = !visit.water ? READY.water : visit.water.result.vwbM3PerYear !== null && visit.violetDone ? 'Water estimate ready' : 'Estimate started';
  return { desk: wellington, eligibility: phoebe, map: bridget, quantification: calvin, water: violet };
}

/**
 * WHAT IS STILL OPEN WITH EACH AGENT, in plain words (rules 62 and 63, the walks of 30 Nov 2026), worked out from the
 * visit and the worksheet alone, never from anyone's prose:
 * - Wellington: each fact of the record he asks for that is not given yet, by the record's own title.
 * - Phoebe: each criterion she has still to ask about, or could not settle, on a path still in play, by her package's
 *   own title for it. A path that does not fit the project, or reads unlikely, has nothing open.
 * - Bridget: the basin, until it is pinned.
 * - Calvin and Violet: their estimate, until a figure from the visitor's answers ends their part.
 * The shell shows these only for an agent the visitor has met and moved on from.
 */
export function stillOpen(visit: Visit, sheet: Sheet): Record<Surface, string[]> {
  const c = visit.context;
  const facts: [string, boolean][] = [
    [RECORD_TITLES.does, c.does !== ''],
    [RECORD_TITLES.type, c.type !== ''],
    [RECORD_TITLES.stage, c.stage !== ''],
    ...(WATER_SUPPLY_TYPES.includes(c.type) ? [[RECORD_TITLES.served, c.served !== null] as [string, boolean]] : []),
    [RECORD_TITLES.location, c.place.trim() !== '' || visit.pin !== null],
  ];
  const criteria: string[] = [];
  for (const pack of HER_PACKS) {
    const part = section(pack);
    if (!part) continue;
    const context = contextFor(sheet, pack, herClass(visit));
    if (pathwayState(sheet, pack, context) === 'does-not-apply' || readiness(sheet, pack, context) === 'likely-not') continue;
    const name = PLAIN_PATH[part.sectionId] ?? part.sectionName;
    for (const row of verdictRows(pack, context)) {
      const state = stateOf(sheet, pack, row.id).state;
      if (state === 'unchecked' || state === 'unknown') criteria.push(`${name}: ${row.title}`);
    }
  }
  return {
    desk: facts.filter(([, given]) => !given).map(([title]) => `${title}: not given yet`),
    eligibility: criteria,
    map: visit.pin ? [] : ['The basin is not pinned on the map yet'],
    quantification: visit.calvinDone ? [] : ['The carbon estimate is not finished yet'],
    water: visit.violetDone ? [] : ['The water estimate is not finished yet'],
  };
}

/** A crew card's line for open items (rule 63): "1 item outstanding", "3 items outstanding". */
export function outstandingWords(n: number): string {
  return `${n} ${n === 1 ? 'item' : 'items'} outstanding`;
}

/**
 * Which lines are news — anything but the agent's "ready" offer. The crew
 * shows a member's line only when it is news or that member's step is in
 * view, so the first screen is lighter (the maintainer's word, 21 Nov 2026).
 */
export function crewNews(status: Record<Surface, string>): Record<Surface, boolean> {
  return {
    desk: status.desk !== READY.desk,
    eligibility: status.eligibility !== READY.eligibility,
    map: status.map !== READY.map,
    quantification: status.quantification !== READY.quantification,
    water: status.water !== READY.water,
  };
}
