/**
 * THE RECORD'S TITLES, the same in the left rail and in the screening report (the shared console page, rule 39; the
 * maintainer's walk of 29 Nov 2026): Name, Description, Type, Stage, People served, Location. Both sites use these
 * words, and every report does too.
 *
 * Stage reads "Planning" where core's stage words say "on paper" (rule 39). The other stages are core's own words.
 * Location holds what the person said and the basin they pinned with Bridget, when they pinned one.
 */

import { STAGE_WORDS } from '@waterbots/core/projectWords';
import { describePin, type MapPin, type VisitContext } from './visit';

export const RECORD_TITLES = {
  name: 'Name',
  does: 'Description',
  type: 'Type',
  stage: 'Stage',
  served: 'People served',
  place: 'Location',
} as const;

/** The stage, as the record shows it: "Planning" for core's "on paper", the rest in core's words. Empty until said. */
export function stageWords(id: string): string {
  if (id === 'paper') return 'Planning';
  const words = STAGE_WORDS.find((s) => s.id === id)?.words ?? '';
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Core's one-line meaning of the stage, behind its value. */
export function stageHint(id: string): string | undefined {
  return STAGE_WORDS.find((s) => s.id === id)?.plain;
}

/** Where the project is: the person's words, then the basin they pinned, once. Empty until either is given. */
export function locationWords(context: VisitContext, pin: MapPin | null): string {
  const said = context.place.trim();
  if (!pin || context.provenance.place === 'pin') return said;
  return said === '' ? describePin(pin) : `${said} · ${describePin(pin)}`;
}
