/**
 * The six-phase journey, as the journey bar draws it.
 *
 * Eligibility → Partners → Quantify → Plan → Monitor → Communicate. The first
 * three are this site's surfaces. The last three belong to the paid platform
 * and open with a saved project; they are named here so a visitor can see the
 * whole road, and they are never clickable, because there is nothing here for
 * them to open. Naming a planned thing is allowed and is not a claim.
 *
 * THIS IS THE ONE HOME FOR THE PHASE LIST. The bar reads it, and nothing else
 * types the six names again. Maintainer's ruling C, 2 Sep 2026.
 *
 * The north star in BUILD_PLAN.md names four steps, the fourth being project
 * management on the paid platform. These six are that same road at the
 * production console's grain: Plan, Monitor and Communicate are what "running
 * the project after it starts" is made of.
 */

import { CONSOLE_STEPS, type ConsoleStep } from '@waterbots/core/consoleWords';
import { isLive } from '@waterbots/core/live';
import type { AgentId } from '@waterbots/core/record';
import type { Surface } from './surfaces';

export interface JourneyPhase {
  key: string;
  label: string;
  /** The surface this phase opens on this site, or null when it is gated. */
  surface: Surface | null;
}

/* The six steps' names are core's (CONSOLE_STEPS, consoleWords.ts, family 4), in core's order; this list adds only the desk each opens here. */
const OPENS: Record<ConsoleStep, Surface | null> = {
  Eligibility: 'eligibility',
  Partners: 'map',
  Quantify: 'quantification',
  Plan: null,
  Monitor: null,
  Communicate: null,
};

/**
 * WHO IS LIVE IS CORE'S (its live list, isLive, core 0.6.2; the maintainer, 28 Nov 2026). A step opens here only while an
 * agent of it is live at this site's door. Phoebe and Bridget are live on both sites; so are Wellington, Calvin and
 * Violet. The site keeps no switch of its own.
 */
const AGENTS_OF: Record<ConsoleStep, readonly AgentId[]> = {
  Eligibility: ['phoebe'],
  Partners: ['bridget'],
  Quantify: ['calvin', 'violet'],
  Plan: [],
  Monitor: [],
  Communicate: [],
};

const liveHere = (step: ConsoleStep) => AGENTS_OF[step].some((agent) => isLive(agent, 'free-site'));

export const JOURNEY: JourneyPhase[] = CONSOLE_STEPS.map((label) => ({
  key: label.toLowerCase(),
  label,
  surface: liveHere(label) ? OPENS[label] : null,
}));

/**
 * The surface the journey bar marks for the one in view. Violet's desk, 'water', is the Quantify
 * phase's second desk beside Calvin's (23 Nov 2026, J5), so the bar marks Quantify for both.
 */
export function phaseSurface(surface: Surface): Surface {
  return surface === 'water' ? 'quantification' : surface;
}

/**
 * PLAN, MONITOR AND COMMUNICATE FOLD INTO ONE MARK — the maintainer's word of
 * 21 Nov 2026. They open on waterbots.ai once a project is saved, never on this
 * site; the note says so plainly, where "Opens with a saved project" promised
 * something this site never did.
 */
export const AFTER_SAVE_LABEL = 'After you save';
export const AFTER_SAVE_NOTE = 'Plan, Monitor and Communicate, on waterbots.ai once you save your project.';
