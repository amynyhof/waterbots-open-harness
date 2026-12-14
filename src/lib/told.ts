/**
 * WHAT THE VISITOR TELLS CALVIN OR VIOLET BY A CHIP OR A BOX IN THEIR TOOL — 25 Nov 2026, the shared console behaviours, item 9; through
 * the form from 14 Dec 2026 (the form ruling of 12 Dec 2026, point 7).
 *
 * A FACT THE FORM HOLDS GOES THROUGH THE FORM'S OWN FIELD, as the person's write (core's `writeRecordRow`): the record shows it, and the
 * person can change it on the form. The country, the people served and their unit, the source, the treatment, whether people use the
 * water and the yes-or-no facts are all form fields. A fact the form does not hold (what powers the pump, a household size) is a
 * calculator's own input, and is written as that agent's, by core's `addGivenFacts`.
 *
 * EACH VALUE IS CHECKED where it enters, by core. A value core cannot take changes nothing, and its message comes back for the agent's
 * reply. Nothing is read out of a sentence here: these come from the tool's own chips and boxes, as values.
 */

import { addGivenFacts, checkEntry, entryMessage, type GivenFacts, type ProjectRecord } from '@waterbots/core/record';
import { readKindFacts } from '@waterbots/core/projectKinds';
import { droppedLine, rowOf, writeRecordRow, type RowChange } from '@waterbots/core/recordRows';
import type { FactKey } from '@waterbots/core/record';

export type Teller = 'calvin' | 'violet';

/** The record with what they set, and a message for each value core could not keep. */
export function toldRecord(record: ProjectRecord, agent: Teller, given: GivenFacts): { record: ProjectRecord; refused: string[] } {
  const refused: string[] = [];
  let next = record;
  const write = (change: RowChange) => {
    const wrote = writeRecordRow(next, change);
    if (wrote.dropped) refused.push(droppedLine(wrote.dropped));
    else next = wrote.record;
  };

  /* The kind facts, each through its own field. Only a word on core's list, or a yes or no, is read. */
  for (const [key, value] of Object.entries({ ...readKindFacts(given), ...(given.homeUse ? { homeUse: given.homeUse } : {}) })) {
    const row = rowOf(key as FactKey);
    if (row && value !== undefined) write({ key: row, value: typeof value === 'boolean' ? (value ? 'yes' : 'no') : String(value) });
  }
  if (given.country) write({ key: 'country', value: given.country });

  /* The people served and their unit are one field. A count core refuses gives its message; a count with no unit waits for one. */
  const own: GivenFacts = {};
  if (given.population) {
    const { served, mode, householdSize } = given.population;
    if (served !== undefined && !checkEntry('population.served', served).ok) refused.push(entryMessage('population.served', mode));
    else if (served !== undefined || mode !== undefined) write({ key: 'population', value: served === undefined ? '' : String(served), ...(mode ? { unit: mode } : {}) });
    if (householdSize !== undefined) {
      if (checkEntry('population.householdSize', householdSize).ok) own.population = { householdSize };
      else refused.push(entryMessage('population.householdSize', mode));
    }
  }
  /* What powers the pump is the carbon calculator's own input, not a form field. */
  if (given.pumpPower) own.pumpPower = given.pumpPower;
  if (Object.keys(own).length > 0) next = addGivenFacts(next, agent, own).record;
  return { record: next, refused };
}
