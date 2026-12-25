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
 * THE RECORD IS THE ONE THING THE FORM EDITS. Every write is core's (`writeRecordRow`, inside the form); the shell keeps `change.record`,
 * and keeps the record as it was when core says it could not keep a value (`change.dropped`). Nothing here works out a fact or a title.
 *
 * "ABOUT WELLINGTON" is core's About page (`AboutAgentPage`), with the way back.
 */

import { useContext, type ReactNode } from 'react';
import { HeroChat, TOOL_PAGE_WORDS, type Conversation, type DispatchItem } from '@waterbots/core/ConsoleFrame';
import { RecordForm, RecordPage, type RecordChange } from '@waterbots/core/RecordForm';
import { AboutAgentPage } from '@waterbots/core/consoleParts';
import type { ChangeLog } from '@waterbots/core/changes';
import type { ProjectRecord } from '@waterbots/core/record';
import type { AgentMap } from '@waterbots/core/agentMap';
import { backTo } from '@waterbots/core/consoleWords';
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
  dispatches,
  nextStep,
  pickUp,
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
  /** Core's form passes whether the next step has what it needs (core F1.111): false when the record was only saved. */
  onDone: (ready: boolean) => void;
  /** The saved face's Edit: shows the form again. */
  onEdit: () => void;
  /** What is waiting, as core's cards, when his full chat is open from the bar's Dispatches link (`dispatchesView`). */
  dispatches?: readonly DispatchItem[];
  /** The next step's button (core's `HandOffPart`), under the typing box. */
  nextStep?: ReactNode;
  /** "Pick up where I left off" under his newest message (core's chip and words; core's `pickUp` says where it goes). */
  pickUp?: { onClick: () => void } | null;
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
  if (face === 'form') return <RecordForm record={record} map={map} asking={asking} onChange={onChange} onDone={onDone} log={log} />;
  if (face === 'page') return <RecordPage record={record} onEdit={onEdit} />;

  return (
    <HeroChat host={WELLINGTON} chat={chat} composerId="wb-desk-composer" onAbout={() => about.set('desk', true)}
      {...(dispatches && dispatches.length > 0 ? { dispatches } : {})}
      {...(nextStep ? { underBox: nextStep } : {})}
      {...(pickUp ? { pickUp } : {})}
    />
  );
}
