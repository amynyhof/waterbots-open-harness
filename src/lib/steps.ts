/**
 * THE JOURNEY, TOLD BY STEP — the maintainer's ruling of 24 Nov 2026, the shared console behaviours, items 6 to 8 and 10.
 *
 * Step 1 is Eligibility, with Phoebe. Step 2 is Partners, with Bridget. Step 3 is Quantify, with the calculator agent or
 * agents the map calls. What comes next, and each step's number and name, come from the agent map (`nextStep`,
 * src/lib/projectRecord.ts; core's STEPS from 0.3.0); the journey's own words (src/lib/journey.ts) are the same three.
 * Nothing here types a step's name a second time.
 *
 * EVERY HAND-OFF BUTTON HAS ONE FORMAT: it names the step, and it wears the next agent's colour. It looks the same
 * whether or not the visitor has been there, because a hand-off is a hand-off.
 *
 * ITS VERB IS CORE'S, BY THE DOOR'S FACTS (agent rule 17; the maintainer, 28 Nov 2026; core 0.6.2): "Meet" during a
 * screening, before Save, and "Open" on a saved project. This site passes its own door facts, the ones every agent's turn
 * here is given (api/_door.ts). A project is never saved on this site, so its buttons say "Meet".
 *
 * A VISITOR NEVER REACHES A DEAD END. `onward` gives the buttons to the next step; when every step the map calls is done,
 * or no funding path goes forward, they are the report and "Save and sign up".
 */

import { EXPORT_WORDS, handoffLabel, type ConsoleStep } from '@waterbots/core/consoleWords';
import { FREE_SITE_DOOR } from '../../api/_door';
import type { TurnButton } from '../chat/evidence';
import { CREW } from './crew';
import { JOURNEY, phaseSurface } from './journey';
import type { NextStep, StepWords } from './projectRecord';
import type { Surface } from './surfaces';

/** The steps this site has, in the journey's order and words: where a desk is opened and the map has not named its step. */
const STEPS = JOURNEY.filter((phase) => phase.surface !== null);

/** The step a desk belongs to: its number, how many there are, and its name. */
export function stepOf(surface: Surface): StepWords | null {
  const at = STEPS.findIndex((phase) => phase.surface === phaseSurface(surface));
  return at < 0 ? null : { number: at + 1, of: STEPS.length, label: STEPS[at].label };
}

/** The hand-off to one desk, or undefined for Wellington's own. The step is this project's, as the map numbers it. */
export function handoffButton(surface: Surface, go: () => void, steps?: Partial<Record<Surface, StepWords>>): TurnButton | undefined {
  const step = steps?.[surface] ?? stepOf(surface);
  const agent = CREW.find((member) => member.surface === surface);
  if (!step || !agent) return undefined;
  return {
    /* The words are core's, the same on both sites (consoleWords.ts, family 4). From core 0.6.3 there is no "of 3": the
       number is the step's place on the six-step bar (rule 30). */
    label: handoffLabel(step.label as ConsoleStep, agent.name, FREE_SITE_DOOR),
    handoff: { token: agent.token, portrait: agent.portrait, name: agent.name },
    reaches: surface,
    go,
  };
}

/** What the console does for a visitor at the end of the steps. */
export interface Ending {
  open: (surface: Surface) => void;
  report: () => void;
  save: () => void;
}

/** The buttons to what comes next, leaving out the desk the visitor is on. Empty while Wellington is still gathering the basics. */
export function onward(next: NextStep, ending: Ending, here?: Surface): TurnButton[] {
  /* THE END OF A SCREENING (rule 44, 29 Nov 2026): "Save and sign up" is the one blue button, and Export sits beside it,
     quiet. While it is under the latest turn the site menu's own button is drawn quiet (src/lib/blue.ts). */
  const end: TurnButton[] = [
    { label: 'Save and sign up', go: ending.save, primary: true },
    { label: EXPORT_WORDS.button, go: ending.report },
  ];
  if (next.kind === 'gather') return [];
  if (next.kind === 'call') {
    /* A SCREENING MOVES FORWARD (rule 60, the walks of 30 Nov 2026): the main button always points to the next step, and
       nothing sends a person back. A hand-off to a step before the one in view is left out; the visitor can still open
       that agent from the crew, because people are guided, not locked in. */
    const ahead = next.surfaces
      .filter((surface) => surface !== here && !behind(surface, here))
      .map((surface) => handoffButton(surface, () => ending.open(surface), next.steps))
      .filter((button): button is TurnButton => button !== undefined);
    /* The last calculator's own desk: nobody else is ahead, and a figure they cannot finish must not hold the visitor. */
    return ahead.length === 0 && (here === 'quantification' || here === 'water') ? end : ahead;
  }
  return end;
}

/** The desks in the journey's order: Wellington's, then Phoebe's, Bridget's, Calvin's and Violet's. */
const ORDER: readonly Surface[] = ['desk', 'eligibility', 'map', 'quantification', 'water'];
const place = (surface: Surface) => ORDER.indexOf(surface);

/** A desk on an earlier step than the one in view. Calvin and Violet share Step 3, so neither is behind the other. */
function behind(surface: Surface, here?: Surface): boolean {
  if (here === undefined) return false;
  const number = (s: Surface) => (s === 'desk' ? 0 : stepOf(s)?.number ?? 0);
  return number(surface) < number(here);
}

/**
 * GOING BACK TO A MET AGENT (rule 62, the walks of 30 Nov 2026): the visitor is on a desk they had moved on from, because
 * a desk further along the journey has been opened.
 */
export function cameBack(here: Surface, reached: ReadonlySet<Surface>): boolean {
  return [...reached].some((surface) => place(surface) > place(here));
}

/**
 * Who "Continue with [next agent]" goes to from a desk the visitor came back to (rule 62): the first agent further along
 * whose part is still open, else the furthest agent the visitor has met. Only agents the map has called, or that the
 * visitor has met, are counted.
 */
export function continueTo(here: Surface, called: ReadonlySet<Surface>, reached: ReadonlySet<Surface>, open: Record<Surface, readonly string[]>): Surface | null {
  const ahead = ORDER.filter((surface) => place(surface) > place(here) && (called.has(surface) || reached.has(surface)));
  return ahead.find((surface) => open[surface].length > 0) ?? [...ahead].reverse().find((surface) => reached.has(surface)) ?? null;
}

/** "Continue with Calvin", in the next agent's colour, as every hand-off is (rule 62). */
export function continueButton(surface: Surface, go: () => void): TurnButton | undefined {
  const agent = CREW.find((member) => member.surface === surface);
  if (!agent) return undefined;
  return { label: `Continue with ${agent.name}`, handoff: { token: agent.token, portrait: agent.portrait, name: agent.name }, reaches: surface, go };
}
