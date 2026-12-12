/**
 * THE ONE RECORD, AS IT TRAVELS TO AN AGENT'S RELAY (core 0.8.0, 6 Dec 2026).
 *
 * Until now three trimmed copies of the project went to the relays: one for Wellington, one for Phoebe and Bridget, and a still smaller
 * one for Calvin and Violet. Each left out facts the record held (home use, the pin, a country, what the visitor told a calculator),
 * so an agent asked again for what the visitor had already said. There is one carry now, made from the record itself by core's own
 * functions: the facts as `sealFacts` reads them (the country, home use, the people served with their unit and every fact a
 * calculator was told), the kind facts with her saved ruling as `screeningTicket` holds them, and the pin as core's basin.
 *
 * The relay reads it back with core's `addGivenFacts` and `addScreeningTicket` (api/_record.ts), which hold each fact to core's lists
 * and limits, so a value off a list or past a cap is left out whole. Nothing is a verdict or a figure.
 *
 * `again` is the one line that says what changed since her ruling (core's `changeWords`), sent only while she is due to rule again.
 * This file is imported by the screens only: it reads core's seal module, which loads in the browser and not in plain Node.
 */

import { screeningTicket, type ScreeningTicket } from '@waterbots/core/agentMap';
import type { ChangeEntry } from '@waterbots/core/changes';
import type { Handoff } from '@waterbots/core/handoff';
import { KIND_FACTS } from '@waterbots/core/projectKinds';
import type { Basin, ProjectRecord } from '@waterbots/core/record';
import { sealFacts, type SealFacts } from '@waterbots/core/seal';

export interface CarriedRecord {
  facts: SealFacts;
  ticket: ScreeningTicket;
  pin?: Basin;
  /** What changed since her ruling, in one line, while she is due to rule again. */
  again?: string;
  /** Who handed the project to this agent, as a pointer and the one open question (core's `makeHandoff`), never a summary. */
  handoff?: Handoff;
  /** What others changed since this agent's last turn, and the revision it last saw (core's `openingFacts` reads them). */
  changes?: ChangeEntry[];
  lastSeen?: number;
}

/** The record as it travels, or null while it holds nothing at all. */
export function carry(record: ProjectRecord, again?: string | null, around?: Pick<CarriedRecord, 'handoff' | 'changes' | 'lastSeen'>): CarriedRecord | null {
  const facts = sealFacts(record);
  const ticket = screeningTicket(record);
  const pin = record.place.basin?.value;
  const nothing = Object.keys(facts).length === 0 && pin === undefined && !KIND_FACTS.some((key) => ticket[key] !== undefined);
  if (nothing) return null;
  return { facts, ticket, ...(pin ? { pin: structuredClone(pin) } : {}), ...(again ? { again } : {}), ...(around ?? {}) };
}
