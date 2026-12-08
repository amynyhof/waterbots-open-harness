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
 * NOTHING HERE IS INVENTED. What the visit holds is what the visitor said or did; the left rail and the record read it, and the rows the
 * right rail once showed went with the old crew rail (core 0.7.x).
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
import type { ProjectStage as ProjectStageId, ProjectTypeId } from '@waterbots/core/record';
import {
  HER_PACKS,
  classFor,
  contextFor,
  nothingLeftToAsk as nothingLeftOn,
  onePathDone as onePathDoneOn,
  pathwayState,
  readiness,
  section,
  stateOf,
  verdictRows,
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
export type KindTeller = 'wellington' | 'phoebe' | 'calvin' | 'violet';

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
  /** Set when the stage was heard by Phoebe, for the record's source. Left out: Wellington. */
  stageBy?: 'phoebe';
  /** When it started running, a year or a year and month, and who heard it (core 0.8.3). Absent until said. */
  startDate?: { value: string; by: 'wellington' | 'phoebe' };
  /** People served, as the visitor said it. Null until they say. */
  served: Served | null;
  /** A new or alternative supply only: whether people use the water at home. Absent until they say. */
  homeUse?: HomeUse;
  /** A country the person named exactly to Wellington, as its three-letter code (core 0.8.2): never from a city or a region. */
  country?: string;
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
  startDate?: string;
  served?: Served;
  homeUse?: HomeUse;
  country?: string;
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
  if (learned.stage) {
    take('stage', learned.stage);
    if (next.stageBy) {
      const { stageBy: _was, ...rest } = next;
      next = rest;
    }
  }
  /* A start date says the project is running: a blank stage is filled with it, as core's record does (core 0.8.3). */
  if (learned.startDate) {
    next = { ...next, startDate: { value: learned.startDate, by: 'wellington' } };
    if (next.stage === '') take('stage', 'running');
  }
  if (learned.served) {
    next = { ...next, served: learned.served, provenance: { ...next.provenance, served: 'chat' } };
  }
  /* A country the person named exactly (core 0.8.2): their own words, so it stands until they say another. */
  if (learned.country) next = { ...next, country: learned.country };
  /* A fact about a new or alternative supply and nothing else. */
  if (learned.homeUse && next.type === HOME_USE_TYPE) next = { ...next, homeUse: learned.homeUse };
  else if (next.homeUse && next.type !== HOME_USE_TYPE) {
    const { homeUse: _gone, ...rest } = next;
    next = rest;
  }
  return next;
}

/**
 * WHAT THE VISITOR TOLD PHOEBE (Phoebe 0.10.3, core 0.8.3): her package has already held it to their own words. A kind fact they
 * change is changed; the stage and the start date fill only a blank. `heardByPhoebe` counts the writes, so her held ruling is read
 * again with them. The visit comes back as it was when nothing is new.
 */
export function heardByHer(visit: Visit, learned: KindFacts & { stage?: ProjectStageId; startDate?: string }): Visit {
  let context = withKind(visit.context, learned, 'phoebe');
  const date = learned.startDate && !context.startDate ? learned.startDate : undefined;
  if (date) context = { ...context, startDate: { value: date, by: 'phoebe' } };
  const stage = learned.stage ?? (date ? 'running' : undefined);
  if (stage && context.stage === '') context = { ...context, stage, stageBy: 'phoebe', provenance: { ...context.provenance, stage: 'chat' } };
  return context === visit.context ? visit : { ...visit, context, heardByPhoebe: (visit.heardByPhoebe ?? 0) + 1 };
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
  /* A FACT THAT CHANGES, as core's `changeFacts` rules (core 0.5.0): one the visitor had given, now said otherwise. What the project
     does was said about the old source and treatment, so it comes off. Her ruling is read again by the map (core 0.8.0). */
  const changed = (Object.keys(said) as (keyof KindFacts)[]).filter((key) => context.kindFacts[key] !== undefined && context.kindFacts[key] !== said[key]);
  const next: VisitContext = { ...context, kindFacts: { ...context.kindFacts, ...said }, kindFactsBy };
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
  /** Where the visitor pinned it, in degrees. Core works the country out from it (core 0.8.0). */
  point?: { lat: number; lng: number };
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
  /** How many times Phoebe has written a fact the visitor told her (core 0.8.3). */
  heardByPhoebe?: number;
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
   Where a funding path stands.
   -------------------------------------------------------------------------- */

/**
 * Where one funding path stands, in rule 14's three words: likely, more to learn,
 * unlikely (RULINGS.md, section 3; the screens' older words went on 23 Nov 2026).
 * A path that does not apply and a path with a Blocked row are both unlikely.
 */
export function pathStatus(visit: Visit, sheet: Sheet, pack: string, rulingDue = false): 'likely' | 'unlikely' | 'more to learn' | 'not started' {
  const context = contextFor(sheet, pack, herClass(visit));
  /* A fact her ruling reads was changed by someone else: no old reading stands until she has ruled again (core 0.8.0). */
  if (rulingDue) {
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
