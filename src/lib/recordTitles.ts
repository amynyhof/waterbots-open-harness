/**
 * THE RECORD'S TITLES AND STAGE WORDS ARE CORE'S (core 0.6.4; the shared console page, rule 39): Name, Description,
 * Type, Stage, People served, Location, and "Planning" for a project still on paper. The left rail shows them as the
 * report does, so both sites and every report say the same. This site types none of its own.
 *
 * Location holds what the person said and the basin they pinned with Bridget, when they pinned one.
 */

import { RECORD_TITLES, REPORT_STAGE_WORDS } from '@waterbots/core/report';
import { STAGE_WORDS } from '@waterbots/core/projectWords';
import type { ProjectStage } from '@waterbots/core/record';
import { describePin, type MapPin, type VisitContext } from './visit';

export { RECORD_TITLES };

/** The stage, as the record and the report show it, in core's words. Empty until said. */
export function stageWords(id: string): string {
  return REPORT_STAGE_WORDS[id as ProjectStage] ?? '';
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
