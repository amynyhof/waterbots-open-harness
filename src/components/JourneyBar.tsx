/**
 * The journey bar — the one row at the top of the centre, on every surface, drawn by the open core.
 *
 * THE BAR IS CORE'S (core 0.7.0, `PhaseBar`, the maintainer, 3 Dec 2026; B6): the six phases, each with its own state (nothing
 * yet, in progress, items due), and, apart from that, one mark for the phase being looked at. The first three open on this
 * site; the later three read "after sign-up" and cannot be picked (B15), both words core's. This site draws no bar of its own.
 *
 * IT CLICKS, AND IT NEVER CHANGES THE AGENT (B6): a click picks which phase the left rail shows, so the person sees what is due
 * in it, and nothing else. The agent in the right rail is the open item's, and only an item opened in the rail moves it. The
 * picked phase is one variable in the shell (App.tsx): it follows the open item until a phase is clicked.
 *
 * UNDER 1280 PIXELS, ONE SLIM BAR (2 Dec 2026, O2): the menu button at the left opens the journey in a slide-over, the phase in
 * view is named between, and the agent's button at the right opens the agent in its own slide-over, with a dot while it has
 * said something not yet opened. The centre keeps the screen. The phase bar itself is inside the menu's panel there, above the
 * rail it picks for (App.tsx).
 */

import type { CSSProperties } from 'react';
import { PhaseBar } from '@waterbots/core/PhaseBarAndRail';
import { phaseOf, type PhaseId } from '@waterbots/core/journey';
import type { ProjectRecord } from '@waterbots/core/record';
import type { Surface } from '../lib/surfaces';
import { PHASE_OF_SURFACE } from '../lib/journey';
import { CREW } from '../lib/crew';
import AgentFace from './AgentFace';

/** What the bar needs from the shell: core's inputs, and the click that comes back. */
export interface PhaseInputs {
  record: ProjectRecord;
  picked: PhaseId;
  openItem: string;
  lines: Readonly<Record<string, string>>;
  onPick: (phase: PhaseId) => void;
}

/** Core's phase bar, with the options this site passes it: the free site's door and the agents' state lines. */
export function PhaseBarHere({ phases }: { phases: PhaseInputs }) {
  return (
    <PhaseBar
      record={phases.record}
      picked={phases.picked}
      openItem={phases.openItem}
      options={{ door: 'free-site', lines: phases.lines }}
      onPick={phases.onPick}
    />
  );
}

export default function JourneyBar({
  active: inView,
  phases,
  menu,
}: {
  active: Surface;
  phases: PhaseInputs;
  /** Under 1280 pixels: the one slim bar, with the menu button, the name of the place, and the agent's button with its dot. */
  menu?: { open: boolean; onOpen: () => void; agent: { open: boolean; onOpen: () => void; unread: boolean } };
}) {
  /* UNDER 1280 PIXELS (the shared console page, rule 26; the slide-overs from 2 Dec 2026): one slim bar above the tool, with the
     menu button, the name of the place, and the agent's button. The phase bar and the rail are inside the menu, the agent's chat
     inside its own slide-over (App.tsx). */
  if (menu) {
    const who = CREW.find((member) => member.surface === inView);
    const phase = phaseOf(PHASE_OF_SURFACE[inView]);
    return (
      <div className="chrome wb-menu-bar" style={{ flex: 'none' }}>
        <button
          type="button"
          className="wb-menu-bar-button"
          onClick={menu.onOpen}
          aria-expanded={menu.open}
          aria-controls="wb-console-menu"
          aria-label="Open the menu"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
            <path d="M3 5.5h14M3 10h14M3 14.5h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
        <span className="wb-menu-bar-name" aria-live="polite">
          {phase.number} · {phase.name}
        </span>
        {who && (
          <button
            type="button"
            className="wb-menu-bar-agent"
            onClick={menu.agent.onOpen}
            aria-expanded={menu.agent.open}
            aria-controls="wb-agent-rail"
            aria-label={menu.agent.unread ? `Open ${who.name}'s chat, new message` : `Open ${who.name}'s chat`}
            style={{ '--screen-accent': `var(${who.token})` } as CSSProperties}
          >
            <AgentFace portrait={who.portrait} name={who.name} size={24} />
            <span>{who.name}</span>
            {menu.agent.unread && <span className="wb-tab-dot wb-menu-bar-dot" aria-hidden />}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="chrome wb-phase-bar" style={{ flex: 'none' }}>
      <PhaseBarHere phases={phases} />
    </div>
  );
}
