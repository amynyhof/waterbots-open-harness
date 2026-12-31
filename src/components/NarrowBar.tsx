/**
 * The slim bar under 1280 pixels — the one row above the centre, drawn only on a narrow screen.
 *
 * THE JOURNEY SHOWS ONCE, IN THE LEFT RAIL (the new look of 3 Dec 2026, rule 2): there is no journey bar across the top on any
 * width, and core's `PhaseBar` is retired. From 1280 pixels the centre starts straight under the top bar. Under 1280 the rail and
 * the agent are each a slide-over (the maintainer's word of 2 Dec 2026, O2, kept on 3 Dec), so a slim row under the top bar holds
 * the two buttons that open them: the menu button at the left, the place in view between, and the agent's button at the right,
 * with a dot while the agent has said something not yet opened. The centre keeps the screen.
 *
 * The place in view is the current phase (core's `phaseOf`; the team lead's screen is in Eligibility, where a screening starts). The
 * team lead's screen has no agent button, because he is in the centre (rule 8).
 */

import type { CSSProperties } from 'react';
import { phaseOf } from '@waterbots/core/journey';
import type { Surface } from '../lib/surfaces';
import { PHASE_OF_SURFACE } from '../lib/journey';
import { CREW } from '../lib/crew';
import AgentFace from './AgentFace';

export default function NarrowBar({
  active: inView,
  menu,
  deskRailed = false,
}: {
  active: Surface;
  /** The team lead is beside the record (his rail chat), not in the centre: his screen gets the button too (F1.33, the builder's walk of 30 Dec). */
  deskRailed?: boolean;
  menu: { open: boolean; onOpen: () => void; agent: { open: boolean; onOpen: () => void; unread: boolean } };
}) {
  const who = CREW.find((member) => member.surface === inView);
  const here = PHASE_OF_SURFACE[inView];
  const phase = phaseOf(here);
  /* The team lead is in the centre, so his screen has no right rail and no button for one. */
  const railed = inView !== 'desk' || deskRailed;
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
      {who && railed && (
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
