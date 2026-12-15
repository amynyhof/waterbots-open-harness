/**
 * THE BUTTONS UNDER A TURN, AS CORE GIVES THEM — one console, round 2 (14 Dec 2026). `steps.ts` and its own working-out are gone.
 *
 * Core's `turnButtons` says what goes under a turn: the next agent's hand-off, Save and Export at the end of the walk, or nothing while a
 * fact the next agent needs is blank or while the turn asks about one (the map's `handOn`, and the turn's `asks`). Its label is core's
 * ("Step 2: Partners. Meet Bridget & Ally"). This file only turns that answer into the chat's buttons: the page a hand-off opens is this
 * site's screen for core's place (`DESK_PLACES`), and the face on the button is the site's picture of that agent.
 */

import { turnButtons, type HandOff, type TurnAsk } from '@waterbots/core/consoleCalls';
import { EXPORT_WORDS, FREE_BAR_WORDS } from '@waterbots/core/consoleWords';
import type { ToolPageId } from '@waterbots/core/ConsoleFrame';
import type { AgentMap } from '@waterbots/core/agentMap';
import type { ProjectRecord } from '@waterbots/core/record';
import type { RecordRowKey } from '@waterbots/core/recordRows';
import type { TurnButton } from '@waterbots/core/heroChat/evidence';
import { crewOn } from './crew';
import type { Surface } from './surfaces';

/** This site's screen for each of core's pages. The record is the team lead's screen. */
export const SURFACE_OF_PLACE: Readonly<Record<ToolPageId, Surface>> = {
  record: 'desk',
  'eligibility-check': 'eligibility',
  'basin-map': 'map',
  'carbon-calculator': 'quantification',
  'water-benefits-calculator': 'water',
};

/** What the console does for a person at a hand-off and at the end of the walk. */
export interface Ending {
  open: (surface: Surface) => void;
  report: () => void;
  save: () => void;
}

/** The row of the form a turn asks about, as core reads it (`asking`, core 0.10.0): core turns the row into its facts itself. */
export function askOf(row: RecordRowKey | null | undefined): TurnAsk {
  return { asking: row ?? null };
}

/** One hand-off as a chat button: the page it opens is this site's screen for core's place, with the site's picture of that agent. */
export function handOffButton(handOff: HandOff, ending: Ending, here?: Surface): TurnButton | null {
  const to = SURFACE_OF_PLACE[handOff.place];
  if (to === here) return null;
  const agent = crewOn(to);
  return {
    label: handOff.label,
    primary: true,
    reaches: to,
    ...(agent ? { handoff: { token: agent.token, portrait: agent.portrait, name: agent.name } } : {}),
    go: () => ending.open(to),
  };
}

/** The buttons under a turn on the screen `here`: core's answer, drawn. Nothing points to the screen already in view. */
export function buttonsUnder(record: ProjectRecord, map: AgentMap, ending: Ending, here?: Surface, ask?: TurnAsk | null): TurnButton[] {
  const answer = turnButtons(record, map, ask ?? null);
  if (answer === null) return [];
  if (answer.kind === 'save and export') {
    return [
      { label: FREE_BAR_WORDS.saveAndSignUp, go: ending.save, primary: true },
      { label: EXPORT_WORDS.button, go: ending.report },
    ];
  }
  const button = handOffButton(answer.handOff, ending, here);
  return button === null ? [] : [button];
}
