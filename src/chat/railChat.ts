/**
 * THE AGENT STAYS BESIDE ITS TABS — the shared console page, rule 42 (the maintainer's walk of 29 Nov 2026).
 *
 * When the person opens an agent's Tool, Knowledge pack or Credentials tab, that agent's chat sits in the right rail, as
 * the same one conversation with the same messages. The shell gives the screens the right rail's place for the chat and
 * the desk now in view; only that desk's screen draws its chat there (src/screen/AgentScreen.tsx). On its Chat tab the
 * chat is back in the centre, and the rail shows the crew again.
 *
 * The right rail is a column from 1280 pixels up. Below that the shell gives no place, and the tabs work as before.
 * A screen with no provider (the Agent Commons) keeps its chat on its own Chat tab.
 */

import { createContext } from 'react';
import type { Surface } from '../lib/surfaces';

export const RailChat = createContext<{ node: HTMLElement | null; surface: Surface | null }>({ node: null, surface: null });
