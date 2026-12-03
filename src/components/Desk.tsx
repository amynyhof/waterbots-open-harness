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
 * THE CENTRE IS THE WORK, AND HIS CHAT IS IN THE RIGHT RAIL (the shared console page of 2 Dec 2026, rules B1, B2 and B5,
 * and its open question O1). While he gathers the first facts, the centre shows the project record filling in
 * (src/components/ProjectRecord.tsx) as his tool, with his Knowledge pack and Credentials tabs beside it, and he talks
 * in the rail. This replaces the ruling of 4 Sep 2026 that the centre is the conversation and nothing else, and the one of
 * 21 Nov 2026 that his desk opens on his chat alone, with an "About Wellington" link for the other tabs. The dispatch rows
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

import { useEffect, useState, type ReactNode } from 'react';
import type { Conversation } from '../chat/useConversation';
import { WELLINGTON } from '../lib/wellington';
import AgentScreen, { type ScreenTab } from '../screen/AgentScreen';
import CredentialsTab from '../screen/CredentialsTab';
import ScreenChat, { SCREEN_COLUMN } from '../screen/ScreenChat';
import type { MapPin, VisitContext } from '../lib/visit';
import ProjectRecord from './ProjectRecord';

export default function Desk({
  chat,
  context,
  onTyped,
  pin,
  showRecord = 0,
}: {
  chat: Conversation;
  /** The visit's project record, which his tool shows filling in. */
  context: VisitContext;
  /** The visitor's own typing of the project's name. */
  onTyped: (field: 'name' | 'place', value: string) => void;
  /** The basin pinned with Bridget, for the record's Location. */
  pin: MapPin | null;
  /** Bumped each time the visitor asks for the project record from the left rail, which opens its tab first. */
  showRecord?: number;
}) {
  const [tab, setTab] = useState<ScreenTab>('tool');
  useEffect(() => {
    if (showRecord > 0) setTab('tool');
  }, [showRecord]);
  return (
    <AgentScreen
      host={WELLINGTON}
      toolLabel="Project record"
      active={tab}
      onActiveChange={setTab}
      tabs={{
        /* The build note that stood here (item S11, 23 Sep 2026) is the one-line
           banner under the site menu from 16 Nov 2026, on every page (W28). His chat is drawn in the right rail. */
        chat: <ScreenChat host={WELLINGTON} chat={chat} composerId="wb-desk-composer" />,
        tool: <ProjectRecord context={context} onTyped={onTyped} pin={pin} />,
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
