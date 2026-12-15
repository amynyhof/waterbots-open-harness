/**
 * THE ONE PROJECT RECORD AND THE AGENT MAP, on this site — J3 and J4, 23 Nov 2026; on the agents' packages from 26 Nov 2026 (J5);
 * the facts held whole from 14 Dec 2026 (one console, round 2).
 *
 * THE FACTS ARE HELD, NOT REBUILT (the form ruling of 12 Dec 2026). The person writes every fact on core's record form, and the shell
 * keeps that record in memory: each write is core's (`writeRecordRow`), and the shell keeps what it gives back. The facts Phoebe's
 * package writes from what she heard, and the facts a calculator's own boxes take, are written into the same held record by their own
 * writers. Nothing here reads a fact out of a sentence, and nothing is kept between visits.
 *
 * WHAT IS LAID ON TOP each time the record is read: the pin (Bridget's basin, and the country core works out from it where the person
 * left it blank), Phoebe's results from her worksheet and her saved ruling, Calvin's figure and Violet's part. Each is its own agent's,
 * through its package or core; none is a fact the person gives, so none is held with the facts.
 *
 * THE MAP IS CORE'S (@waterbots/core/agentMap), and Wellington reads it through his package (`mapNote`). What comes next, the buttons
 * under a turn, which calculators show and the crew are core's calls too (`handOffFor`, `turnButtons`, `calculatorsShown`,
 * `crewShown`, `journeySteps`); this file works none of them out.
 */

import type { ChangeLog } from '@waterbots/core/changes';
import { addPinCountry } from '@waterbots/core/country';
import { agentMap, type AgentMap } from '@waterbots/core/agentMap';
import { addGivenFacts, AGENTS, carbonAnswer, setAgentResults, waterAnswer, type AgentId, type ProjectRecord } from '@waterbots/core/record';
import type { StandardId } from '@waterbots/core/standards';
import { READ_HERE as HER_READS, addPhoebeResults, type Sheet } from '@waterbots/phoebe';
import { addVioletFacts, addVioletResults, violetGivenFacts } from '@waterbots/violet';
import type { D3Input, D3Result } from '@waterbots/violet/engine';
import { GS4GG_CALCULATOR_VERSION } from '@waterbots/calvin/engine';
import { mapNote, type MapNote } from '@waterbots/wellington';
import type { Surface } from './surfaces';
import type { CarbonFigure, Visit } from './visit';

/** The pathways this site reads: one for each pack Phoebe works (her package's list). */
export const READ_HERE: readonly StandardId[] = HER_READS;

export interface RecordInput {
  /** The record as the person and the agents' own writers left it: the facts, held by the shell. */
  held: ProjectRecord;
  visit: Visit;
  sheet: Sheet;
  /** Calvin's figure, once his screen shows it. */
  carbon?: CarbonFigure | null;
  /** The record's revision, kept with the change list (src/lib/keptRecord.ts). */
  revision?: number;
  /**
   * HER SAVED RULING, held from her last turn (core 0.8.0). While it is held it is the ruling, as saved: a fact changed by someone
   * else does not change it, and the map calls her once more (`rulingAgain`). Absent until her check has ended once.
   */
  ruling?: ProjectRecord['ruling'];
}

/** The record as every agent reads it: the held facts, with the pin, her results and the calculators' parts on top. */
export function projectRecord({ held, visit, sheet, carbon = null, revision = 0, ruling }: RecordInput): ProjectRecord {
  let record = held;
  /* BRIDGET. The basin, in core's own place for it, and the country core works out from it: never near a border, and never over a
     country the person picked (core 0.8.0). */
  if (visit.pin) {
    record = addGivenFacts(record, 'bridget', {
      basin: { id: visit.pin.hybasId, level: visit.pin.level, areaKm2: visit.pin.subAreaKm2, stressLabel: visit.pin.stressLabel, ...(visit.pin.point ? { point: visit.pin.point } : {}) },
    }).record;
    record = addPinCountry(record);
  }
  /* PHOEBE, by her package's own helper, once every fact is on the record, so her saved ruling reads them all. */
  record = addPhoebeResults(record, sheet, { handedOn: visit.eligibilityHanded === true });
  record = ruling ? { ...record, ruling } : record;
  /* Bridget's step is done with a basin, or once she has handed the visitor on without one: we are guides, not gates. */
  if (visit.pin || visit.partnersDone) record = setAgentResults(record, 'bridget', { done: true });
  /* CALVIN. The figure is his engine's; this file only writes it down, and only while core says his method counts the project. */
  const version = carbon?.version === 'paa' ? '2026' : '2021';
  if (carbon && carbonAnswer(record.facts, version).says === 'counted') {
    record = setAgentResults(record, 'calvin', {
      estimate: { figure: carbon.er, unit: 'tCO₂e a year', method: carbon.version === 'paa' ? 'carbon-v2.0' : 'carbon-v1.0', engineVersion: GS4GG_CALCULATOR_VERSION },
      /* Opening his calculator ends nothing: a figure the visitor's answers gave does (25 Nov 2026). */
      done: visit.calvinDone === true,
    });
  }
  /* VIOLET, by her own package's helpers. People served are the record's, from the form. */
  if (visit.water) {
    const input = visit.water.input as unknown as D3Input;
    const result = visit.water.result as unknown as D3Result;
    record = addVioletFacts(record, { ...violetGivenFacts(input), population: undefined }).record;
    if (waterAnswer(record.facts).says === 'counted') record = addVioletResults(record, { input, result, done: result.vwbM3PerYear !== null && visit.violetDone === true });
  }
  return { ...record, revision, ...(record.ruling && !ruling ? { ruling: { ...record.ruling, revision } } : {}) };
}

/* --------------------------------------------------------------------------
   The map.
   -------------------------------------------------------------------------- */

/** The agent behind each step, so a step the visitor has been to counts as an agent they have met. */
const AGENT_AT: Record<Surface, AgentId> = { desk: 'wellington', eligibility: 'phoebe', map: 'bridget', quantification: 'calvin', water: 'violet' };

export function metFrom(reached: ReadonlySet<Surface>): AgentId[] {
  return [...reached].map((s) => AGENT_AT[s]);
}

/** Core's map for this site: the two pathways Phoebe reads here, and the five agents this site has. */
export function siteMap(record: ProjectRecord, met: readonly AgentId[] = [], changes?: ChangeLog): AgentMap {
  return agentMap({ place: 'free-site', record, met, reads: READ_HERE, crew: AGENTS, ...(changes ? { changes } : {}) });
}

/** Wellington's reading of the map, as his package gives it. */
export function mapForWellington(record: ProjectRecord, map: AgentMap): MapNote {
  const note = mapNote(record, map, { reads: READ_HERE });
  if (!note) throw new Error('The agent map was run for the lobby chat, which this site does not have.');
  return note;
}

export type { MapNote };
