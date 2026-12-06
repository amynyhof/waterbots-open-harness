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
 * THE MAP IS PARTNERS' ITEM (Bridget 0.5.0, core 0.7.3). Her package declares her map as a tool under Partners, "Map and basin"
 * (`basin-map`); the map screen and its data stay with each site, so this site shows its own map screen when `onOpen` gets that id.
 * A visitor still reaches her by the hand-off button in the chat as well.
 */

import { gatherBrings, type PhaseId } from '@waterbots/core/journey';
import { BRIDGET_BRINGS } from '@waterbots/bridget';
import { CALVIN_BRINGS } from '@waterbots/calvin';
import { PHOEBE_BRINGS } from '@waterbots/phoebe';
import { VIOLET_BRINGS } from '@waterbots/violet';
import type { Surface } from './surfaces';

/**
 * What the installed packages bring, gathered once. `expect` names the packages this site installed, so one left out is an
 * error and not a quiet gap in the rail. Wellington declares nothing.
 */
export const BRINGS = gatherBrings(
  { phoebe: PHOEBE_BRINGS, bridget: BRIDGET_BRINGS, calvin: CALVIN_BRINGS, violet: VIOLET_BRINGS },
  { expect: ['phoebe', 'bridget', 'calvin', 'violet'] }
);

/**
 * The screen each thing a package brings opens: the screen of the agent that brought it. Since core 0.7.2 every phase lists tools and
 * documents, so Calvin's carbon checklist and carbon report (documents, on a carbon project) are in the rail too; they open his screen,
 * where the checklist and the checked report are drawn. The team lead's screen has no item.
 */
const SCREEN_OF_AGENT: Readonly<Record<string, Surface>> = { phoebe: 'eligibility', bridget: 'map', calvin: 'quantification', violet: 'water' };
const SURFACE_OF_ITEM: Readonly<Record<string, Surface>> = Object.fromEntries(
  BRINGS.flatMap(({ agent, brings }) => (SCREEN_OF_AGENT[agent] === undefined ? [] : brings.map((thing) => [thing.id, SCREEN_OF_AGENT[agent]] as const)))
);

/** The item each screen has open: its tool's id. The team lead's screen has none. */
export const ITEM_OF_SURFACE: Readonly<Partial<Record<Surface, string>>> = Object.fromEntries(
  BRINGS.flatMap(({ agent, brings }) => (SCREEN_OF_AGENT[agent] === undefined ? [] : brings.filter((thing) => thing.kind === 'tool').map((thing) => [SCREEN_OF_AGENT[agent], thing.id] as const)))
);

/** The screen an item opens, or null for an item this site has no screen for. */
export function surfaceOfItem(item: string): Surface | null {
  return SURFACE_OF_ITEM[item] ?? null;
}

/**
 * The phase each screen sits in. The team lead's screen is in Eligibility, where a screening starts (the maintainer's word of 4 Dec 2026:
 * Eligibility starts open there, so a visitor sees the way in). The map is Partners, and Violet's screen is the second of Quantify's,
 * beside Calvin's.
 */
export const PHASE_OF_SURFACE: Readonly<Record<Surface, PhaseId>> = {
  desk: 'eligibility',
  eligibility: 'eligibility',
  map: 'partners',
  quantification: 'quantify',
  water: 'quantify',
};
