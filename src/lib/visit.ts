/**
 * The visit — what this console keeps about the walk beside the record.
 *
 * ONE PLACE, HELD BY THE SHELL, KEPT FOR THIS VISIT ONLY. Nothing here is written to storage. A reload starts over, and the page says
 * so: the no-memory-across-visits ruling of 21 Aug 2026, unchanged.
 *
 * THE PROJECT'S FACTS ARE NOT HERE (one console, round 2, 14 Dec 2026). They are the record the shell holds, written by core's form
 * and by core's own writers (src/App.tsx). What is left here is the pin, Violet's screen, and how far each step of the walk has come.
 *
 * THE SAVE ACTION IS THE BRIDGE, from 8 Sep 2026: the click seals the record and moves the page to the paid site's sign-up with a
 * ticket in the address (item S7; src/lib/handoff.ts). This site keeps no copy.
 */

import { factsWithKind, kindFactsOf } from '@waterbots/core/projectKinds';
import type { ProjectFacts } from '@waterbots/core/record';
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

/**
 * True once anything is on the record: a fact the person gave or an agent's writer kept, or a pinned basin. Export and "Save and
 * sign up" wait for it (Q1 and Q4 of 12 Dec): on landing there is nothing to save, so the bar's button reads "Sign up".
 */
export function somethingOnRecord(record: { facts: ProjectFacts }, pin: unknown): boolean {
  return Boolean(pin) || Object.values(record.facts).some((fact) => fact !== undefined);
}

/**
 * THE CLASS PHOEBE'S ROWS ARE SORTED BY, in her packs' word, from the facts as they stand: her package's own reading of the
 * kind core works out (`classFor`). "" while the facts name none. Nobody is asked for it.
 */
export function herClass(facts: ProjectFacts): string {
  return classFor({ facts: factsWithKind(kindFactsOf(facts)) });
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


/** The method's key in the save, kept from this site's own pack so the paid site's receiver reads the same key. */
export const WATER_METHOD_ID = 'vwba-2.0-d3-volume-provided';

export interface Visit {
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
  /** Their part of Step 3 is ended, with a figure that came from the visitor's answers (25 Nov 2026). Opening ends nothing. */
  calvinDone?: boolean;
  violetDone?: boolean;
  /** True once he has invited Partners while the stage is partners. */
  invitedPartners: boolean;
  /** True once he has invited Quantify. */
  invitedQuantify: boolean;
}

export const EMPTY_VISIT: Visit = {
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
export function eligibilityDone(facts: ProjectFacts, sheet: Sheet): boolean {
  return onePathDoneOn(sheet, herClass(facts));
}

/** One path she reads is done or closed: her package's rule. */
export const onePathDone = onePathDoneOn;

/**
 * HER PART IS DONE, as the agent map reads it (J4, 23 Nov 2026): `eligibilityDone`, and she has looked at every
 * pathway she reads. Without the second half, closing the first path counted as the end of her step, and the other
 * path was never asked about at all.
 */
export function phoebeDone(facts: ProjectFacts, sheet: Sheet): boolean {
  const packs = HER_PACKS.filter((pack) => section(pack) !== undefined);
  return eligibilityDone(facts, sheet) && packs.every((pack) => Object.keys(sheet.rows[pack] ?? {}).length > 0);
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
  const next = { ...visit, pin };
  if (pin !== null && visit.stage === 'partners' && canQuantify) {
    return { ...next, stage: 'quantify', invitedQuantify: true };
  }
  return next;
}

/** When every criterion has a verdict, Eligibility is done and the loop returns to Wellington. */
export function applyEligibilityProgress(visit: Visit, facts: ProjectFacts, sheet: Sheet): Visit {
  if ((visit.stage === 'learn' || visit.stage === 'eligibility') && eligibilityDone(facts, sheet)) {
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
export function pathStatus(facts: ProjectFacts, sheet: Sheet, pack: string, rulingDue = false): 'likely' | 'unlikely' | 'more to learn' | 'not started' {
  const context = contextFor(sheet, pack, herClass(facts));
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
