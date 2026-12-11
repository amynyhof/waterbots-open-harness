/**
 * WHAT THE BROWSER CARRIES ABOUT THE PROJECT, read on the server — the visit and Phoebe's worksheet, for the relays of
 * Wellington, Phoebe and Bridget.
 *
 * THE VISIT IS READ ON TO CORE'S RECORD (26 Nov 2026, core 0.4.0). The browser sends the visitor's own words about the
 * project; each is read here through core's one fact check (`addGivenFacts`) on to a new record (`newProjectRecord`),
 * so a value off core's lists, a text too long or a count out of range is left out whole, never cut and never guessed.
 * The agents' packages read that record. Nobody is asked for a kind or a class: the source, the treatment and whether
 * the water is safe cross as plain facts, and core works out the rest.
 *
 * THE WORKSHEET IS READ AGAINST HER TOOL FILES. A row, a state, a route or a sorting word that is not on her package's
 * lists is dropped. What Phoebe found is worked out from the rows, by her package's own reads, never from her sentences.
 *
 * Nothing here is stored. The visit still ends with the page.
 */

import { readChangeLog, type ChangeLog } from '@waterbots/core/changes';
import { readHandoff, type Handoff } from '@waterbots/core/handoff';
import { KIND_FACTS } from '@waterbots/core/projectKinds';
import { addScreeningTicket } from '@waterbots/core/agentMap';
import { addGivenFacts, HOME_USES, newProjectRecord, projectExists, PROJECT_STAGES, PROJECT_TYPE_IDS, START_DATE, type Basin, type GivenFacts, type ProjectRecord } from '@waterbots/core/record';
import {
  HER_PACKS,
  PATHWAY_STATE_IDS,
  ROW_STATE_IDS,
  classFor,
  contextFor,
  pathwayState,
  readiness,
  section,
  stateOf,
  verdictRows,
  pathwayName,
  type RowStatus,
  type Sheet,
} from '@waterbots/phoebe';
import type { FoundPathway } from '@waterbots/wellington';

/** The longest sentence a row may carry, as core's record holds it. */
export const MAX_BECAUSE_CHARS = 500;

function text(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

const PUMPS = ['hand', 'gravity', 'solar', 'diesel', 'grid'] as const;
const ACCESS = ['full', 'limited'] as const;
/** The longest "what changed" line a request may carry. */
const MAX_AGAIN_CHARS = 600;

function plainObject(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

const finite = (value: unknown): number | undefined => (typeof value === 'number' && Number.isFinite(value) ? value : undefined);

/**
 * The facts of the one record as the browser carries them (src/lib/carry.ts), held to their kinds before core's own check sees
 * them: a text is a text, a word is on its list, a number is a number. Core's `addGivenFacts` then holds each to its lists and
 * limits and leaves a value that fails out whole, never cut and never guessed.
 */
function givenFrom(value: unknown): GivenFacts {
  const f = plainObject(value);
  const given: GivenFacts = {};
  if (!f) return given;
  const name = text(f.name);
  const does = text(f.does);
  const place = text(f.placeWords);
  const type = PROJECT_TYPE_IDS.find((id) => id === f.type);
  const stage = PROJECT_STAGES.find((id) => id === f.stage);
  const homeUse = HOME_USES.find((id) => id === f.homeUse);
  const pump = PUMPS.find((id) => id === f.pumpPower);
  const access = ACCESS.find((id) => id === f.accessLevel);
  if (name) given.name = name;
  if (does) given.does = does;
  if (place) given.placeWords = place;
  if (type) given.type = type;
  if (stage) given.stage = stage;
  if (typeof f.startDate === 'string' && START_DATE.test(f.startDate)) given.startDate = f.startDate;
  if (homeUse) given.homeUse = homeUse;
  if (pump) given.pumpPower = pump;
  if (access) given.accessLevel = access;
  if (typeof f.country === 'string' && /^[A-Z]{3}$/.test(f.country)) given.country = f.country;
  if (typeof f.creditedUnderV1 === 'boolean') given.creditedUnderV1 = f.creditedUnderV1;
  const lpcd = finite(f.lpcd);
  if (lpcd !== undefined) given.lpcd = lpcd;
  const without = finite(f.withoutProjectM3PerYear);
  if (without !== undefined) given.withoutProjectM3PerYear = without;
  const pop = plainObject(f.population);
  if (pop) {
    const served = finite(pop.served);
    const mode = pop.mode === 'people' || pop.mode === 'households' ? pop.mode : undefined;
    const householdSize = finite(pop.householdSize);
    given.population = { ...(served !== undefined ? { served } : {}), ...(mode ? { mode } : {}), ...(householdSize !== undefined ? { householdSize } : {}) };
    if (Object.keys(given.population).length === 0) delete given.population;
  }
  return given;
}

/** The pin as core's basin, or nothing: whole numbers and a label only, the point only when it is a place on the globe. */
function basinFrom(value: unknown): Basin | undefined {
  const b = plainObject(value);
  if (!b) return undefined;
  const id = finite(b.id);
  const areaKm2 = finite(b.areaKm2);
  const label = text(b.stressLabel);
  if (id === undefined || areaKm2 === undefined || !label || (b.level !== 4 && b.level !== 6)) return undefined;
  const at = plainObject(b.point);
  const lat = finite(at?.lat);
  const lng = finite(at?.lng);
  const point = lat !== undefined && lng !== undefined && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { point: { lat, lng } } : {};
  return { id, level: b.level, areaKm2, stressLabel: label, ...point };
}

/**
 * THE ONE RECORD OFF A REQUEST BODY, on to core's record (core 0.8.0). The browser carries the whole record by core's own parts
 * (src/lib/carry.ts): its facts, its kind facts with her saved ruling, and the pin. Each is read through core's one fact check
 * (`addGivenFacts`, `addScreeningTicket`), so a value off core's lists, a text too long or a count out of range is left out whole.
 * Null when it holds nothing. While she is due to rule again, her part says a fact her readings rest on changed.
 */
export function readCarried(value: unknown): ProjectRecord | null {
  const v = plainObject(value);
  if (!v) return null;
  const given = givenFrom(v.facts);
  const basin = basinFrom(v.pin);
  if (basin) given.basin = basin;
  let record = addGivenFacts(newProjectRecord(), 'wellington', given).record;
  record = addScreeningTicket(record, v.ticket).record;
  if (!projectExists(record) && Object.keys(given).length === 0 && !KIND_FACTS.some((key) => record.facts[key] !== undefined)) return null;
  if (carriedAgain(v) !== null) record.agents.phoebe = { ...record.agents.phoebe, factsChanged: true };
  return record;
}

/**
 * WHAT AN AGENT OPENS FROM, read off a request body (core 0.8.0): who handed it the project, and what others changed since its last
 * turn. Both are read by core (`readHandoff`, `readChangeLog`), which drops anything that is not its own shape.
 */
export function readOpening(value: unknown): { handoff: Handoff | null; changes?: ChangeLog; lastSeen?: number } {
  const v = plainObject(value);
  const handoff = readHandoff(v?.handoff);
  const seen = finite(v?.lastSeen);
  const log = Array.isArray(v?.changes) ? readChangeLog({ entries: (v?.changes as unknown[]).slice(0, 60) }) : undefined;
  return { handoff, ...(log && seen !== undefined && Number.isInteger(seen) && seen >= 0 ? { changes: log, lastSeen: seen } : {}) };
}

/** The one line that says what changed since her ruling, while she is due to rule again; null otherwise. */
export function carriedAgain(value: unknown): string | null {
  const again = plainObject(value)?.again;
  return typeof again === 'string' && again.trim() !== '' && again.length <= MAX_AGAIN_CHARS ? text(again) : null;
}

/**
 * Her worksheet off a request body, held to her tool files, or null when nothing usable came. A row that is not in its
 * pack, a state off the list, a sentence over the limit or a route the row does not have is dropped.
 */
export function readSheet(value: unknown): Sheet | null {
  if (!Array.isArray(value)) return null;
  const sheet: Sheet = { rows: {}, sorts: {} };
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue;
    const entry = raw as Record<string, unknown>;
    const pack = typeof entry.pack === 'string' ? entry.pack : '';
    const found = section(pack);
    if (!found) continue;
    const rows: Record<string, RowStatus> = {};
    for (const rawRow of Array.isArray(entry.rows) ? entry.rows : []) {
      if (typeof rawRow !== 'object' || rawRow === null) continue;
      const r = rawRow as Record<string, unknown>;
      const id = typeof r.id === 'string' ? r.id : '';
      const row = found.rows.find((candidate) => candidate.id === id);
      if (!row || rows[id]) continue;
      const state = [...ROW_STATE_IDS, ...PATHWAY_STATE_IDS].find((s) => s === r.state);
      if (!state) continue;
      const because = text(r.because);
      if (because.length > MAX_BECAUSE_CHARS) continue;
      const routes = Array.isArray(r.routes) ? r.routes.filter((rid): rid is string => typeof rid === 'string' && row.routes.includes(rid)) : [];
      rows[id] = { state: state as RowStatus['state'], ...(because ? { because } : {}), ...(routes.length ? { routes } : {}) };
    }
    const sorts = Array.isArray(entry.sorts)
      ? entry.sorts.filter(
          (word): word is string =>
            typeof word === 'string' && word !== 'all' && (found.appliesTo.some((w) => w.id === word) || found.versionFlags.some((w) => w.id === word))
        )
      : [];
    sheet.rows[pack] = rows;
    sheet.sorts[pack] = sorts;
  }
  return Object.keys(sheet.rows).length ? sheet : null;
}

/** Each pathway's plain name, as Wellington says it. */

/** Her package's read, in rule 14's three words. */
const READ_WORD = { 'likely-eligible': 'likely', 'not-enough-known': 'more to learn', 'likely-not': 'unlikely' } as const;

/**
 * WHAT PHOEBE FOUND, for Wellington's package (`FoundPathway`): each pathway's read, and the rows behind it by id and by
 * the title in her tool file. Worked out from the rows by her package's own reads; never her sentences. Null while she
 * has looked at nothing.
 */
export function foundPathways(sheet: Sheet | null, record: ProjectRecord | null): FoundPathway[] | null {
  if (!sheet) return null;
  const gsClass = record ? classFor(record) : '';
  const out: FoundPathway[] = [];
  for (const pack of HER_PACKS) {
    const part = section(pack);
    if (!part || !sheet.rows[pack]) continue;
    const context = contextFor(sheet, pack, gsClass);
    const rows = verdictRows(pack, context);
    const looked = rows.some((row) => stateOf(sheet, pack, row.id).state !== 'unchecked');
    const titled = (ids: string[]) => ids.map((id) => ({ id, title: rows.find((row) => row.id === id)?.title ?? id }));
    /* Her package's name for the path (phoebe 0.5.0; Wellington 0.3.1's FoundPathway.name). */
    const name = pathwayName(pack);
    if (pathwayState(sheet, pack, context) === 'does-not-apply') {
      out.push({ name, read: 'does not apply', looked: true, blocked: [], open: [] });
      continue;
    }
    out.push({
      name,
      read: READ_WORD[readiness(sheet, pack, context)],
      looked,
      blocked: titled(rows.filter((row) => stateOf(sheet, pack, row.id).state === 'blocked').map((row) => row.id)),
      open: titled(rows.filter((row) => !['met', 'blocked'].includes(stateOf(sheet, pack, row.id).state)).map((row) => row.id)),
    });
  }
  return out.some((p) => p.looked) ? out : null;
}
