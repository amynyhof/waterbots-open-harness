/**
 * WHICH TAB IS OPEN, TOLD TO THE AGENT ON EACH TURN — the shared console page, rule 42 (core 0.6.4, `openTab` in the
 * door's facts; the maintainer's walk of 29 Nov 2026). The site tells the agent one fact, which of its tabs the person has
 * open, and the agent chooses its own words. No script.
 *
 * Each agent's screen notes its open tab here as it changes (src/screen/AgentScreen.tsx), and each agent's chat reads it
 * as it sends a message (src/lib/*Client.ts). The tab names are core's (`AGENT_TABS`): the site's "pack" tab is core's
 * "knowledge".
 */

import type { AgentTab } from '@waterbots/core/places';

type SiteTab = 'chat' | 'tool' | 'pack' | 'credentials';

const CORE_TAB: Record<SiteTab, AgentTab> = { chat: 'chat', tool: 'tool', pack: 'knowledge', credentials: 'credentials' };

const open = new Map<string, AgentTab>();

/** A screen's open tab, noted under its agent's name. */
export function noteOpenTab(agent: string, tab: SiteTab): void {
  open.set(agent, CORE_TAB[tab]);
}

/** The agent's open tab, in core's words, or undefined before its screen has said. */
export function openTabOf(agent: string): AgentTab | undefined {
  return open.get(agent);
}
