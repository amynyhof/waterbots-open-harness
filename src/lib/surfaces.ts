/**
 * The surfaces this console actually has.
 *
 * Four surfaces from 2 Sep 2026: the desk joined the map, the eligibility
 * worksheet and the quantification step, and the console took the production
 * shape on the maintainer's ruling of that day. Item S11. The left rail
 * carries the visit's project and nothing else.
 *
 * THE JOURNEY BAR READS THEM (src/components/JourneyBar.tsx), the six phases from
 * src/lib/journey.ts, of which Eligibility, Partners and Quantify open this site's
 * tools. The desk is part of Eligibility: its word, "Dispatches", left this site's
 * screen on 2 Dec 2026 (the shared console page, and the maintainer's answer to the
 * second pass), and the bar marks Eligibility while the team lead gathers the first
 * facts. Item S15.
 *
 * NO TOOL NAME SITS ON THE ROW. The phase names are canon (item A11).
 */

/* 'water' is Violet's desk, from 23 Nov 2026 (J5): she is her own crew member, and the Quantify
   phase holds two desks, Calvin's and hers. */
export type Surface = 'desk' | 'eligibility' | 'map' | 'quantification' | 'water';

/** The console's surfaces — the same five; the alias names what a route may open. */
export type ConsoleSurface = Surface;

/**
 * The surface the console opens on.
 *
 * The desk, from 2 Sep 2026 — Wellington is the host, and the host's desk is
 * where a visit starts. Maintainer's ruling B of that day. It was the map.
 *
 * A landing surface was built in front of it on 3 Sep 2026 and rejected the
 * same day, entirely; nothing of it was kept. The hero chat that replaces
 * that idea waits on a reference the maintainer brings by hand.
 */
export const DEFAULT_SURFACE: Surface = 'desk';

/** All five, in the journey's order: the places the right rail keeps for each desk's chat (src/chat/railChat.ts). */
export const SURFACES: readonly Surface[] = ['desk', 'eligibility', 'map', 'quantification', 'water'];
