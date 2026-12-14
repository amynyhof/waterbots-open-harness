/**
 * THE TEAM LEAD'S CENTRE — one console, round 2 (14 Dec 2026; the target of 12 Dec, "Agent orchestration").
 *
 * BEFORE A PROJECT STARTS, he is the hero: core's `HeroChat`, in the centre, with no right rail.
 *
 * ONCE A PROJECT STARTS, he moves to the right rail (the shell draws him there, core's `AgentPanel`), and the centre is the record, in
 * core's tool page. While it is being set up (`teamLeadMode(map)` says "project set-up") it is core's form, with the field he is asking
 * about outlined (`asking`); once set up it is core's saved page, with Edit and no saved date (the free site saves nothing: Q7 of 12 Dec),
 * its card titled with the project's name. Edit shows the form again. It is one conversation in both seats: the shell holds it.
 *
 * THE RECORD IS THE ONE THING THE FORM EDITS. Every write is core's (`writeRecordRow`, inside the form); the shell keeps `change.record`,
 * and keeps the record as it was when core says it could not keep a value (`change.dropped`). Nothing here works out a fact or a title.
 *
 * "ABOUT WELLINGTON" is core's About page (`AboutAgentPage`), with the way back.
 */

import { useContext } from 'react';
import { HeroChat, type Conversation } from '@waterbots/core/ConsoleFrame';
import { RecordForm, RecordPage, type RecordChange } from '@waterbots/core/recordForm';
import { AboutAgentPage } from '@waterbots/core/consoleParts';
import type { ChangeLog } from '@waterbots/core/changes';
import type { ProjectRecord } from '@waterbots/core/record';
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
  log,
  onChange,
  onEdit,
}: {
  face: DeskFace;
  chat: Conversation;
  record: ProjectRecord;
  /** The field his latest answer asks about: the form outlines it. */
  asking: RecordRowKey | null;
  log: ChangeLog;
  onChange: (change: RecordChange) => void;
  /** The saved face's Edit: shows the form again. */
  onEdit: () => void;
}) {
  const about = useContext(AgentAbout);

  if (about.shown.desk === true) {
    return (
      <AboutAgentPage
        agent="wellington"
        credentials={<CredentialsTab host={WELLINGTON} />}
        action={
          <button type="button" className="wb-row-action" onClick={() => about.set('desk', false)}>
            <span aria-hidden>‹ </span>Back to {face === 'hero' ? WELLINGTON.name : 'Project record'}
          </button>
        }
      />
    );
  }

  /* Both faces draw core's one page frame themselves (`ToolPage`, "Project record"), so the desk adds no title or card of its own. */
  if (face === 'form') return <RecordForm record={record} asking={asking} onChange={onChange} log={log} />;
  if (face === 'page') return <RecordPage record={record} onEdit={onEdit} />;

  return <HeroChat host={WELLINGTON} chat={chat} composerId="wb-desk-composer" onAbout={() => about.set('desk', true)} />;
}
