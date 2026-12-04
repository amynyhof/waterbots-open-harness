/**
 * Which screen each item of the journey opens, and which phase each screen sits in.
 *
 * THE JOURNEY ITSELF IS CORE'S (core 0.7.1, the new look of 3 Dec 2026, rules 4, 9 and 10): the six phases, their order, their
 * words, what each phase lists, each item's state, "YOU ARE HERE" and the phases the free site has not opened ("after
 * sign-up") all come from `@waterbots/core/journey`. THE RAIL FILLS FROM THE PACKAGES (rule 9): each installed agent's package
 * declares what it brings, and `gatherBrings` is the one call that gathers them. This site keeps no list of phases, documents,
 * activities or tools of its own. What it adds is only the join between core's item ids and this site's five screens: an item
 * opens the screen of the agent whose it is, and the team lead's screen is his chat, with the project record one click from the
 * rail (rule B5: the record is not a journey item).
 *
 * THE MAP HAS NO ITEM. Bridget's package declares nothing (core 0.7.1), so core's rail has no item for her map, and this site
 * does not add one: a visitor reaches her by the hand-off button in the chat, as before. It is on the maintainer's list (see
 * the report).
 */

import { gatherBrings, type PhaseId } from '@waterbots/core/journey';
import { CALVIN_BRINGS } from '@waterbots/calvin';
import { PHOEBE_BRINGS } from '@waterbots/phoebe';
import { VIOLET_BRINGS } from '@waterbots/violet';
import type { Surface } from './surfaces';

/**
 * What the installed packages bring, gathered once. `expect` names the packages this site installed, so one left out is an
 * error and not a quiet gap in the rail. Bridget and Wellington declare nothing.
 */
export const BRINGS = gatherBrings(
  { phoebe: PHOEBE_BRINGS, calvin: CALVIN_BRINGS, violet: VIOLET_BRINGS },
  { expect: ['phoebe', 'calvin', 'violet'] }
);

/** The id of each tool item, as the packages declare it: the screen it opens. The map and the team lead's screen have none. */
const SURFACE_OF_ITEM: Readonly<Record<string, Surface>> = (() => {
  const of: Record<string, Surface> = {};
  const surfaces: Record<string, Surface> = { phoebe: 'eligibility', calvin: 'quantification', violet: 'water' };
  for (const { agent, brings } of BRINGS) {
    const surface = surfaces[agent];
    if (surface === undefined) continue;
    for (const thing of brings) if (thing.kind === 'tool') of[thing.id] = surface;
  }
  return of;
})();

/** The item each screen has open: its tool's id. The team lead's and the map's screens have none. */
export const ITEM_OF_SURFACE: Readonly<Partial<Record<Surface, string>>> = Object.fromEntries(
  Object.entries(SURFACE_OF_ITEM).map(([item, surface]) => [surface, item])
);

/** The screen an item opens, or null for an item this site has no screen for. */
export function surfaceOfItem(item: string): Surface | null {
  return SURFACE_OF_ITEM[item] ?? null;
}

/**
 * The phase each screen sits in, and null where no phase is current: the team lead's screen (rule 10: "YOU ARE HERE" shows only
 * where a phase is truly current). The map is Partners, and Violet's screen is the second of Quantify's, beside Calvin's.
 */
export const PHASE_OF_SURFACE: Readonly<Record<Surface, PhaseId | null>> = {
  desk: null,
  eligibility: 'eligibility',
  map: 'partners',
  quantification: 'quantify',
  water: 'quantify',
};
