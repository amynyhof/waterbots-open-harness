/**
 * THE AGENT'S CHAT IS IN THE RIGHT RAIL, ON EVERY SCREEN — the shared console page of 2 Dec 2026 (CONSOLE_BONES), rules B1
 * and B2: "the right rail is the agent who is helping; the center is the work; no agent chat lives in the center." It
 * replaces rule 42 of 29 Nov 2026, which put the chat in the rail only while a desk's other tab was open, and rule 65's
 * width for it (base.css `.wb-rail-chat`), which now holds for the one rail.
 *
 * The shell draws the rail with one place for each desk's chat, and hands the places down through this context. Each
 * agent's screen (src/screen/AgentScreen.tsx) draws its chat into its own place, so every desk stays mounted and keeps
 * its conversation, its scroll and its half-typed message, exactly as the desks always have. The place of the desk in
 * view is the one that shows. Under 1280 pixels the same places sit inside the agent's slide-over (src/components/AgentRail.tsx).
 *
 * A screen with no provider (the Agent Commons) has no rail, so it keeps its chat on its own Chat tab. The agent screen
 * serves both layouts on purpose; see the note at the head of that file.
 */

import { createContext, useContext, useEffect } from 'react';
import type { Surface } from '../lib/surfaces';

/** The rail's place for each desk's chat, or null where there is no rail (the Agent Commons). */
export const RailChat = createContext<Partial<Record<Surface, HTMLElement | null>> | null>(null);

/**
 * THE DOT ON THE AGENT'S BUTTON (under 1280 pixels, the maintainer's word of 2 Dec 2026, O2): the chat says how many
 * turns the agent has spoken, so the shell can show a dot while the agent has said something the person has not opened.
 * Wide screens show the rail always, so they have no use for it.
 */
export const AgentSpoke = createContext<(surface: Surface, turns: number) => void>(() => undefined);

/**
 * "ABOUT [NAME]" — the maintainer's decision of 3 Dec 2026: an agent's Knowledge pack and Credentials are no longer tabs beside
 * its tool. They open from a small "About [name]" link at the head of the right rail, and show in the centre, with a way back
 * to the tool. Both consoles do it the same way. The shell holds which desk's About is showing (one at a time is in view, and
 * a step change closes it); the agent screen reads it and draws it in the centre (src/screen/AgentScreen.tsx). The Agent
 * Commons has no rail and no link, and keeps its tabs.
 */
export interface AboutState {
  shown: Partial<Record<Surface, boolean>>;
  set: (surface: Surface, shown: boolean) => void;
}
export const AgentAbout = createContext<AboutState>({ shown: {}, set: () => undefined });

/**
 * Tells the shell how many turns an agent has spoken, so the dot shows on the agent's button under 1280 pixels while it has said
 * something the person has not opened. Core's agent panel draws the chat and cannot report it, so each screen, which holds the
 * conversation, does.
 */
export function useSpoke(surface: Surface, turns: readonly { role: string }[]): void {
  const heard = useContext(AgentSpoke);
  const spoken = turns.filter((turn) => turn.role === 'agent').length;
  useEffect(() => {
    heard(surface, spoken);
  }, [heard, surface, spoken]);
}
