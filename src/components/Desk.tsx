/**
 * The free desk — Wellington's, the team lead's, on the open site.
 *
 * THE TEAM LEAD IS THE HERO IN THE CENTRE, AND THIS SCREEN HAS NO RIGHT RAIL (the new look of 3 Dec 2026, rule 8; section 12 of its
 * rules on 4 Dec). His chat is core's `HeroChat` (core 0.7.3): this site's own chat as it ran on `main`, carried whole into core, so
 * the front page, the lobby and this first screen are one piece. THIS SITE DRAWS NO CHAT OF ITS OWN: his face and name once in the
 * header, his first message (the model's, never the site's), the bubbles, the answer chips, the thinking line, the typing box and
 * the beta line under it all come from core, inside the one measure the shell gives the centre. There are no dispatches on this
 * site (answer 2 of 3 Dec), so the hero is given none and shows no note about them. His answer chips and the one quiet line stay.
 *
 * The project record (src/components/ProjectRecord.tsx) opens from "Project record" in the left rail and takes the centre while it
 * is open, with a plain way back to him; the shell holds which of the two shows. His Knowledge pack and Credentials open from
 * "About Wellington" in the hero's header and show in the centre, with a way back. The right rail belongs to the specialist agents,
 * beside their own tools (App.tsx). His chat is held by the shell, so stepping away and back never empties it.
 *
 * HE ASKS THE PROJECT QUESTIONS HIMSELF, in the order the seats need them: what it does, its type and stage, where, what it is
 * called. His answers come back as a field and write into the visit under one rule — a typed entry is never overwritten, and the
 * record says where each field came from (src/lib/visit.ts). There are NO scripted messages and no fake typing.
 *
 * HIS KNOWLEDGE PACK TAB SAYS WHAT IS TRUE. Wellington carries no Knowledge Pack — he works from the crew's roster and this visit's
 * record — and the tab says so in a sentence rather than showing an empty frame or inventing a card. No mock data, ever.
 */

import { useContext, useState, type CSSProperties, type ReactNode } from 'react';
import { CenterFrame, HeroChat, type Conversation } from '@waterbots/core/ConsoleFrame';
import { AgentAbout } from '../chat/railChat';
import { WELLINGTON } from '../lib/wellington';
import CredentialsTab from '../screen/CredentialsTab';
import type { MapPin, VisitContext } from '../lib/visit';
import type { ProjectRecord as CoreRecord } from '@waterbots/core/record';
import ProjectRecord from './ProjectRecord';

export default function Desk({
  chat,
  context,
  record,
  onTyped,
  pin,
  view,
  onView,
}: {
  chat: Conversation;
  /** The visit's project record, which his tool shows filling in. */
  context: VisitContext;
  /** The one record (core's): the type and the water facts are read from it. */
  record: CoreRecord;
  /** The visitor's own typing of the project's name. */
  onTyped: (field: 'name' | 'place', value: string) => void;
  /** The basin pinned with Bridget, for the record's Location. */
  pin: MapPin | null;
  /** What the centre shows: his chat, or the project record. Held by the shell, which opens the record from the left rail. */
  view: 'chat' | 'tool';
  onView: (view: 'chat' | 'tool') => void;
}) {
  const about = useContext(AgentAbout);
  const [aboutTab, setAboutTab] = useState<'pack' | 'credentials'>('pack');
  const accent = { '--screen-accent': `var(${WELLINGTON.colourToken})` } as CSSProperties;

  /* ABOUT WELLINGTON: his Knowledge pack and Credentials, in the centre, with the way back. */
  if (about.shown.desk === true) {
    return (
      <div className="wb-screen">
        <div className="wb-tabs" style={accent}>
          <div className="wb-tabs-list">
            <button type="button" className="wb-tabs-back" onClick={() => about.set('desk', false)}>
              <span aria-hidden>‹ </span>Back to {view === 'tool' ? 'Project record' : WELLINGTON.name}
            </button>
            <div role="tablist" aria-label={`${WELLINGTON.name}'s screen`} className="wb-tabs-tablist">
              {(['pack', 'credentials'] as const).map((tab) => (
                <button key={tab} type="button" role="tab" aria-selected={tab === aboutTab} className={tab === aboutTab ? 'wb-tab is-active' : 'wb-tab'} onClick={() => setAboutTab(tab)}>
                  {tab === 'pack' ? 'Knowledge pack' : 'Credentials'}
                </button>
              ))}
            </div>
          </div>
        </div>
        {aboutTab === 'pack' ? (
          <QuietTab heading={`${WELLINGTON.name}'s Knowledge Pack`}>
            {WELLINGTON.name} carries no Knowledge Pack. He works from what the crew can do and from what you tell him in this visit,
            and he points you to the right step. Phoebe's pack, the eligibility and feasibility cards, is on the Eligibility step.
          </QuietTab>
        ) : (
          <CredentialsTab host={WELLINGTON} />
        )}
      </div>
    );
  }

  /* THE PROJECT RECORD, in the team lead's place, with a plain way back to him (rule B5). */
  if (view === 'tool') {
    return (
      <div>
        <button type="button" className="wb-tabs-back wb-back-to-him" onClick={() => onView('chat')}>
          <span aria-hidden>‹ </span>Back to {WELLINGTON.name}
        </button>
        <CenterFrame title="Project record" line="Wellington fills this in as you talk. A fact nobody has given yet says so." cardTitle="What the record holds so far">
          <ProjectRecord context={context} record={record} onTyped={onTyped} pin={pin} />
        </CenterFrame>
      </div>
    );
  }

  return <HeroChat host={WELLINGTON} chat={chat} composerId="wb-desk-composer" onAbout={() => about.set('desk', true)} />;
}

/* --------------------------------------------------------------------------
   A quiet tab — a heading and a sentence or two that say what is true. The
   honest empty state.
   -------------------------------------------------------------------------- */

function QuietTab({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <div style={{ padding: '22px 0 24px' }}>
      <h2 style={{ fontSize: 20, margin: '0 0 8px', letterSpacing: '-0.015em', lineHeight: 1.25 }}>{heading}</h2>
      <p className="t-body" style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-2)' }}>
        {children}
      </p>
    </div>
  );
}
