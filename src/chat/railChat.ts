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

import { createContext } from 'react';
import type { Surface } from '../lib/surfaces';

/** The rail's place for each desk's chat, or null where there is no rail (the Agent Commons). */
export const RailChat = createContext<Partial<Record<Surface, HTMLElement | null>> | null>(null);

/**
 * THE DOT ON THE AGENT'S BUTTON (under 1280 pixels, the maintainer's word of 2 Dec 2026, O2): the chat says how many
 * turns the agent has spoken, so the shell can show a dot while the agent has said something the person has not opened.
 * Wide screens show the rail always, so they have no use for it.
 */
export const AgentSpoke = createContext<(surface: Surface, turns: number) => void>(() => undefined);
