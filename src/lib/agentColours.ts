/**
 * THE AGENTS' COLOURS ARE CORE'S — family 4, rule 7; the maintainer's decision of 28 Nov 2026 (core 0.6.2).
 *
 * Core's colour list (`AGENT_COLOURS`, @waterbots/core/agentColours) is the one source for all five: Wellington is Tide,
 * Phoebe is Anemone with Anemone Light on her portrait's antenna only, Bridget is Surf, Calvin is Reef and Violet is
 * Orchid. This site types none of those values. It only names its tokens for them, so every rule that reads
 * `var(--bot-phoebe)` and the rest keeps working, and writes them once on the page as a stylesheet of their own. A
 * report opened in its own tab carries that stylesheet with it (core's `pageStyles`).
 *
 * Where each name is set is core's too (`nameIn`), for the three it rules: src/lib/crew.ts reads it.
 *
 * NOT HERE: Calvin's text shade, Deep Reef (`--bot-calvin-text`). Core's list does not hold it, so it stays in
 * src/styles/tokens.css, where the maintainer set it.
 *
 * A colour core has not ruled (null) is an error, not a guess: the page fails to load, naming the agent.
 */

import { AGENT_COLOURS } from '@waterbots/core/agentColours';
import type { AgentId } from '@waterbots/core/record';

/** This site's token for each agent's colour. */
export const AGENT_TOKEN: Record<AgentId, string> = {
  wellington: '--bot-wellington',
  phoebe: '--bot-phoebe',
  bridget: '--bot-bridget',
  calvin: '--bot-calvin',
  violet: '--bot-violet',
};

/** The one second colour core's list holds: Phoebe's antenna. */
const ACCENT_TOKEN: Partial<Record<AgentId, string>> = { phoebe: '--bot-phoebe-accent' };

/** The tokens and their values, from core's list. Throws, naming the agent, where core has not ruled a colour. */
export function agentColourTokens(): [string, string][] {
  const out: [string, string][] = [];
  for (const id of Object.keys(AGENT_TOKEN) as AgentId[]) {
    const colour = AGENT_COLOURS[id];
    if (!colour) throw new Error(`Core's colour list has no colour for ${id}, and this site types none of its own.`);
    out.push([AGENT_TOKEN[id], colour.hex]);
    const accent = ACCENT_TOKEN[id];
    if (accent) {
      if (!colour.accent) throw new Error(`Core's colour list has no second colour for ${id}.`);
      out.push([accent, colour.accent.hex]);
    }
  }
  return out;
}

/** The stylesheet that sets them, on the page's root. */
export function agentColourCss(): string {
  return `:root {\n${agentColourTokens().map(([name, hex]) => `  ${name}: ${hex};`).join('\n')}\n}`;
}

/** Whether core's list sets the agent's name in their colour, for the three it rules; undefined for the other two. */
export function nameInColour(id: AgentId): boolean | undefined {
  const where = AGENT_COLOURS[id]?.nameIn;
  return where === undefined ? undefined : where === 'colour';
}

/** Writes the stylesheet into the page's head, once, before anything is drawn (src/main.tsx). */
export function installAgentColours(): void {
  if (typeof document === 'undefined' || document.getElementById('wb-agent-colours')) return;
  const sheet = document.createElement('style');
  sheet.id = 'wb-agent-colours';
  sheet.textContent = agentColourCss();
  document.head.appendChild(sheet);
}
