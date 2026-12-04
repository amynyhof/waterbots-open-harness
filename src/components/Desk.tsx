/**
 * The free desk — Wellington's dispatch desk on the open site.
 *
 * THE DESK IS THE FIRST AGENT SCREEN — item S16, slice 2, 9 Sep 2026. The
 * screen (src/screen/AgentScreen.tsx) is built once and the desk is its first
 * consumer: Wellington's chat in bubbles, his Knowledge pack and Credentials
 * tabs, and "Next phase: Eligibility" at the right end of the row. The look
 * follows the pictures of 8 Sep 2026 (#61), approved on pixels with three
 * rulings. From 2 Dec 2026 his chat is in the right rail and his tool is the
 * project record (below).
 *
 * SLICE 3 MOVED THE CHAT OUT. The header, the bubbles and the composer that
 * slice 2 built here are now src/screen/ScreenChat.tsx, so Phoebe's screen
 * draws its conversation with the same component; and the credentials tab is
 * src/screen/CredentialsTab.tsx, one for every agent. This file is the desk's
 * identity and wiring, and the one sentence that is only his.
 *
 * THE TEAM LEAD IS THE HERO IN THE CENTRE, AND THIS SCREEN HAS NO RIGHT RAIL (the new look of 3 Dec 2026, rule 8; the maintainer's
 * answers of 3 Dec, 1 and 2). The centre is his chat. The project record (src/components/ProjectRecord.tsx) opens from "Project
 * record" in the left rail and takes the centre while it is open, with a plain way back to him; the shell holds which of the two
 * shows. His Knowledge pack and Credentials open from "About Wellington" at the head of his chat and show in the centre, with a
 * way back. The right rail belongs to the specialist agents, beside their own tools (App.tsx). This free screening has no
 * dispatch chips (answer 2): his answer chips and the one quiet line stay as they were. The dispatch rows
 * left for the crew column on 4 Sep 2026, which is gone too: the way on is his hand-off button in the chat.
 *
 * WELLINGTON IS LIVE HERE — a real agent on real machinery, on Phoebe's
 * proven pattern. The composer is the one composer per screen (BRAND.md §6),
 * and it is the same machine the docks used (src/chat/useConversation.ts) in
 * a different frame. There are NO scripted messages and no fake typing.
 *
 * HE ASKS THE PROJECT QUESTIONS HIMSELF, in the order the seats need them:
 * what it does, its type and stage, where, what it is called. His answers come back as
 * a field and write into the visit under one rule — a typed entry is never
 * overwritten, and the record says where each field came from.
 *
 * THE CONVERSATION IS THE SHELL'S, not the desk's — App.tsx holds it and
 * hands it down, so stepping away and back never empties it.
 *
 * HIS KNOWLEDGE PACK TAB SAYS WHAT IS TRUE. Wellington carries no Knowledge
 * Pack — he works from the crew's roster and this visit's record — and the
 * tab says so in a sentence rather than showing an empty frame or inventing
 * a card. No mock data, ever.
 */

import { useContext, type ReactNode } from 'react';
import { CenterFrame } from '@waterbots/core/ConsoleFrame';
import { AgentAbout } from '../chat/railChat';
import type { Conversation } from '../chat/useConversation';
import { WELLINGTON } from '../lib/wellington';
import AgentScreen from '../screen/AgentScreen';
import CredentialsTab from '../screen/CredentialsTab';
import ScreenChat, { SCREEN_COLUMN } from '../screen/ScreenChat';
import type { MapPin, VisitContext } from '../lib/visit';
import ProjectRecord from './ProjectRecord';

export default function Desk({
  chat,
  context,
  onTyped,
  pin,
  view,
  onView,
}: {
  chat: Conversation;
  /** The visit's project record, which his tool shows filling in. */
  context: VisitContext;
  /** The visitor's own typing of the project's name. */
  onTyped: (field: 'name' | 'place', value: string) => void;
  /** The basin pinned with Bridget, for the record's Location. */
  pin: MapPin | null;
  /** What the centre shows: his chat, or the project record. Held by the shell, which opens the record from the left rail. */
  view: 'chat' | 'tool';
  onView: (view: 'chat' | 'tool') => void;
}) {
  const about = useContext(AgentAbout);
  return (
    <AgentScreen
      host={WELLINGTON}
      hero
      toolLabel="Project record"
      active={view}
      onActiveChange={(tab) => onView(tab === 'tool' ? 'tool' : 'chat')}
      tabs={{
        /* The build note that stood here (item S11, 23 Sep 2026) is the one-line
           banner under the site menu from 16 Nov 2026, on every page (W28). His chat is drawn in the right rail. */
        chat: <ScreenChat host={WELLINGTON} chat={chat} composerId="wb-desk-composer" onAbout={() => about.set('desk', true)} />,
        /* The record, in core's centre frame: a title, one quiet line, and one white card. */
        tool: (
          <div className="wb-record-page">
            <CenterFrame title="Project record" line="Wellington fills this in as you talk. A fact nobody has given yet says so." cardTitle="What the record holds so far">
              <ProjectRecord context={context} onTyped={onTyped} pin={pin} />
            </CenterFrame>
          </div>
        ),
        pack: (
          <QuietTab heading={`${WELLINGTON.name}'s Knowledge Pack`}>
            {WELLINGTON.name} carries no Knowledge Pack. He works from what the crew can do and
            from what you tell him in this visit, and he points you to the right step. Phoebe's
            pack, the eligibility and feasibility cards, is on the Eligibility step.
          </QuietTab>
        ),
        credentials: <CredentialsTab host={WELLINGTON} />,
      }}
    />
  );
}

/* --------------------------------------------------------------------------
   A quiet tab — a heading and a sentence or two that say what is true. The
   honest empty state, in the screen column's measure.
   -------------------------------------------------------------------------- */

function QuietTab({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
      <div style={{ maxWidth: SCREEN_COLUMN, margin: '0 auto', padding: '22px var(--gutter) 24px' }}>
        <h2 style={{ fontSize: 20, margin: '0 0 8px', letterSpacing: '-0.015em', lineHeight: 1.25 }}>
          {heading}
        </h2>
        <p className="t-body" style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-2)' }}>
          {children}
        </p>
      </div>
    </div>
  );
}
