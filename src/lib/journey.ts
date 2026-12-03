/**
 * Which screen each item of the journey opens, and which phase each screen sits in.
 *
 * THE JOURNEY ITSELF IS CORE'S (core 0.7.0, the open core's `PhaseBar` and `JourneyRail`, the maintainer, 3 Dec 2026): the six
 * phases, their order, their words, the items in each, each item's state and the phases the free site has not opened ("after
 * sign-up", never picked) all come from `@waterbots/core/journey`. This site keeps no list of phases or items of its own. What
 * it adds is only the join between core's items and this site's five screens: an item opens the screen of the agent whose tool
 * it is, and the team lead's screen is the project record, which is not an item (rule B5).
 *
 * THE PICKED PHASE IS ONE VARIABLE (the maintainer, 3 Dec 2026, B6). It follows the open item, and stays where the visitor
 * clicked until the open item changes. The bar never changes the agent: only an item, opened in the rail, moves the centre and
 * so the chat beside it.
 */

import { RECORD_ITEM, TOOL_NAMES, type PhaseId } from '@waterbots/core/journey';
import type { AgentId } from '@waterbots/core/record';
import type { Surface } from './surfaces';

/** The agent whose tool each screen is. The team lead's screen is the project record, not a tool. */
const AGENT_OF: Record<Exclude<Surface, 'desk'>, AgentId> = {
  eligibility: 'phoebe',
  map: 'bridget',
  quantification: 'calvin',
  water: 'violet',
};

const toolId = (agent: AgentId): string => {
  const tool = TOOL_NAMES[agent];
  if (!tool) throw new Error(`core names no tool for ${agent}`);
  return tool.id;
};

/** The id of the item each screen has open: core's own ids. The team lead's screen is the record. */
export const ITEM_OF_SURFACE: Readonly<Record<Surface, string>> = {
  desk: RECORD_ITEM,
  eligibility: toolId(AGENT_OF.eligibility),
  map: toolId(AGENT_OF.map),
  quantification: toolId(AGENT_OF.quantification),
  water: toolId(AGENT_OF.water),
};

/** The screen an item opens, or null for an item this site has no screen for. */
export function surfaceOfItem(item: string): Surface | null {
  return (Object.keys(ITEM_OF_SURFACE) as Surface[]).find((surface) => ITEM_OF_SURFACE[surface] === item) ?? null;
}

/**
 * The phase each screen sits in. The team lead gathers the first facts as part of Eligibility (the bar marked Eligibility
 * for his screen from 2 Dec 2026), and Violet's screen is the second of Quantify's, beside Calvin's.
 */
export const PHASE_OF_SURFACE: Readonly<Record<Surface, PhaseId>> = {
  desk: 'eligibility',
  eligibility: 'eligibility',
  map: 'partners',
  quantification: 'quantify',
  water: 'quantify',
};
