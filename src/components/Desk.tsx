/**
 * THE TEAM LEAD'S CENTRE — one console, round 2 (14 Dec 2026; the target of 12 Dec, "Agent orchestration").
 *
 * BEFORE A PROJECT STARTS, he is the hero: core's `HeroChat`, in the centre, with no right rail.
 *
 * ONCE A PROJECT STARTS (core's `projectStarted`), he moves to the right rail (the shell draws him there, core's `AgentPanel`), and the
 * centre is the record, in core's tool page: core's form, with the field he is asking about outlined (`asking`) and core's Done, until the
 * person presses Done; then core's saved page, with Edit and no saved date (the free site saves nothing: Q7 of 12 Dec), its card titled
 * with the project's name. The shell chooses the face with core's `landingFor`. Edit shows the form again. It is one conversation in both
 * seats: the shell holds it.
 *
 * WHEN THE RECORD FIRST HAS WHAT THE NEXT AGENT NEEDS, core's line (`readyLine`) and the hand-off button show under the form's rows.
 *
 * THE RECORD IS THE ONE THING THE FORM EDITS. Every write is core's (`writeRecordRow`, inside the form); the shell keeps `change.record`,
 * and keeps the record as it was when core says it could not keep a value (`change.dropped`). Nothing here works out a fact or a title.
 *
 * "ABOUT WELLINGTON" is core's About page (`AboutAgentPage`), with the way back.
 */

import { useContext } from 'react';
import { HeroChat, TOOL_PAGE_WORDS, type Conversation } from '@waterbots/core/ConsoleFrame';
import { TurnButtons } from '@waterbots/core/heroChat/Transcript';
import { RecordForm, RecordPage, type RecordChange } from '@waterbots/core/recordForm';
import { AboutAgentPage } from '@waterbots/core/consoleParts';
import type { ChangeLog } from '@waterbots/core/changes';
import type { ProjectRecord } from '@waterbots/core/record';
import type { AgentMap } from '@waterbots/core/agentMap';
import { backTo } from '@waterbots/core/consoleWords';
import type { TurnButton } from '@waterbots/core/heroChat/evidence';
import type { RecordRowKey } from '@waterbots/core/recordRows';
import { AgentAbout } from '../chat/railChat';
import { WELLINGTON } from '../lib/wellington';
import CredentialsTab from '../screen/CredentialsTab';

export type DeskFace = 'hero' | 'form' | 'page';

export default function Desk({
  face,
  chat,
  record,
  asking,
  map,
  log,
  onChange,
  onDone,
  onEdit,
  ready,
}: {
  face: DeskFace;
  chat: Conversation;
  record: ProjectRecord;
  /** The field his latest answer asks about: the form outlines it. */
  asking: RecordRowKey | null;
  /** The site's map: core reads from it what the form asks for now. */
  map: AgentMap;
  log: ChangeLog;
  onChange: (change: RecordChange) => void;
  /** Core's Done on the form: the shell shows the saved page. */
  onDone: () => void;
  /** The saved face's Edit: shows the form again. */
  onEdit: () => void;
  /** Core's line and the hand-off button, when the record has just come to have what the next agent needs. */
  ready: { line: string; button: TurnButton | null } | null;
}) {
  const about = useContext(AgentAbout);

  if (about.shown.desk === true) {
    return (
      <AboutAgentPage
        agent="wellington"
        credentials={<CredentialsTab host={WELLINGTON} />}
        action={
          <button type="button" className="wb-row-action" onClick={() => about.set('desk', false)}>
            <span aria-hidden>‹ </span>{backTo(face === 'hero' ? WELLINGTON.name : TOOL_PAGE_WORDS.record.title)}
          </button>
        }
      />
    );
  }

  /* Both faces draw core's one page frame themselves (`ToolPage`, "Project record"), so the desk adds no title or card of its own. */
  if (face === 'form') {
    const extra =
      ready === null ? undefined : (
        <div data-ready-line>
          <p className="t-body" style={{ margin: '0 0 8px' }}>
            {ready.line}
          </p>
          {ready.button && <TurnButtons turn={{ buttons: [ready.button] }} />}
        </div>
      );
    return <RecordForm record={record} map={map} asking={asking} onChange={onChange} onDone={onDone} log={log} {...(extra ? { extra } : {})} />;
  }
  if (face === 'page') return <RecordPage record={record} onEdit={onEdit} />;

  return <HeroChat host={WELLINGTON} chat={chat} composerId="wb-desk-composer" onAbout={() => about.set('desk', true)} />;
}
