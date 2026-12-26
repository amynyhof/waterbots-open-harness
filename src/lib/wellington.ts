/**
 * Wellington, as the console holds him — his host descriptor and his adapter
 * into the shared chat machinery.
 *
 * ONE PLACE, because two frames render him: the landing's hero chat and the
 * desk. The conversation itself is held by the shell (src/App.tsx) with
 * useConversation; this file is who he is and how an answer of his becomes a
 * turn. HE WRITES NO FACT (the form ruling of 12 Dec 2026; one console, round
 * 2): what his answer carries is a route and the one field of the record form
 * he is asking about (`asking`), which the shell hands to the form. The
 * buttons under his turn are core's (`turnButtons`, src/lib/turnButtons.ts).
 *
 * His role is "Team Lead" — maintainer's naming ruling, 2 Sep 2026, everywhere
 * he is named on this site. Not "Floor manager", and not "host" as a title.
 */

import { theirWords } from '@waterbots/core/prefill';
import { crewMember } from './crew';
import { KEEP_CHATTING } from '@waterbots/core/consoleWords';
import wellingtonPortrait from '../../brand/assets/bots/wellington.svg';
import { newTurnId } from '../chat/turnId';
import type { AgentHost, AgentTurn, Ask, AskMeta, TurnButton } from '@waterbots/core/heroChat/evidence';
import type { FieldChip, RecordRowKey } from '@waterbots/core/recordRows';
import type { Surface } from './surfaces';
import { carriedSheet } from './phoebeClient';
import type { CarriedRecord } from './carry';
import type { MapNote } from './projectRecord';
import { askWellington, type FoundSheet, type WellingtonAnswer } from './wellingtonClient';
import { HER_PACKS, type Sheet } from '@waterbots/phoebe';

export const WELLINGTON: AgentHost = {
  name: 'Wellington',
  /* One role word per agent, the crew file's (rule 7; A14). */
  role: crewMember('Wellington').role,
  portrait: wellingtonPortrait,
  colourToken: '--bot-wellington',
  composerPlaceholder: 'Reply to Wellington',
  /* No line under his chat box from 12 Nov 2026, the maintainer's second
     walk of #170. The cap still holds and says so when it is reached. */
  thinkingLine: 'Wellington is thinking…',
  abstainedLabel: 'not something this site holds',
};

/** The desk he has joined, when he speaks in another agent's chat. */
function deskOf(meta?: AskMeta): Surface | undefined {
  if (meta?.at === 'host') return meta.to;
  if (meta?.at === 'record') return undefined;
  return meta?.at === 'eligibility' || meta?.at === 'map' || meta?.at === 'quantification' || meta?.at === 'water' ? meta.at : undefined;
}

function keepChatting(composerId: string): TurnButton {
  return { label: KEEP_CHATTING, go: () => document.getElementById(composerId)?.focus() };
}

/** What his adapter needs from the shell, each read at send time from refs the shell keeps current. */
export interface WellingtonSeat {
  getStage: () => 'learn' | 'eligibility' | 'partners' | 'quantify';
  getSheet: () => Sheet;
  /** The agent map as it stands (J4), with her words read in once the record is open (core F1.145). */
  getMap: (said?: string) => MapNote;
  /** The one record, as it travels (src/lib/carry.ts). */
  getCarried: () => CarriedRecord | null;
  /** Whether the record was opened by a press ("Get started", "Project record"). Otherwise her second typed line opens it, and he introduces it (core F1.123, F1.146). */
  isStarted: () => boolean;
  /** His answer has landed: the shell takes the route and hands his `asking` to the record form. */
  onAnswer: (answer: WellingtonAnswer) => void;
  /**
   * THE BUTTONS UNDER ONE OF HIS TURNS, drawn from the record as it is now (core 0.10.0): his chips through core's `turnChips`, then core's
   * `turnButtons`. The shell calls it when the turn lands and again every time his chat draws (src/App.tsx).
   */
  draw: (turn: HisTurn) => TurnButton[];
  /** Keeps what a turn of his needs to be drawn again, by the turn's id. */
  remember: (id: string, turn: HisTurn) => void;
}

/** What one turn of his said that its buttons are drawn from. */
export interface HisTurn {
  /** The row of the form he asks about. */
  asking: RecordRowKey | null;
  /** His own chips, which send their words as chat. Empty whenever he asks about a field. */
  answers: readonly string[];
  /** The field's own chips (Wellington 0.7.0): a pick writes the form through core's `chipWrite`, never chat. */
  fieldChips: readonly FieldChip[];
  /** The screen whose chat he joined, or undefined on his own. */
  here?: Surface;
  /** True when he hosts there because that agent's task is not ready: the way back is drawn under it (core's `hostWayBack`). */
  hosting?: boolean;
  /** True on his first message on arrival: on a new project "Get started" and "Keep chatting" are drawn under it (the walk of 18 Dec, F1.11). */
  opening?: boolean;
  /** True on his own chat, where his chips show. */
  ownDesk: boolean;
  composerId: string;
}

/** "Keep chatting", last under a turn of his in another agent's chat: it focuses that chat's box. */
export function keepChattingButton(composerId: string): TurnButton {
  return keepChatting(composerId);
}

/**
 * His adapter: the relay's answer becomes a turn. THE BUTTONS ARE CORE'S (`turnButtons`): the next agent's hand-off, or Save and Export at
 * the end, or nothing while the field he asks about is blank. On his own screen his chips come first, checked by core's `turnChips`: a
 * field's own chips write the form, and his other chips send their words. In another agent's chat, "Keep chatting" comes last and focuses
 * that chat's box. The shell draws them (`seat.draw`), when the turn lands and each time his chat draws again.
 */
export function wellingtonAsk(seat: WellingtonSeat): Ask {
  /* He introduces the record once, on the turn her answer opens it (core F1.123, F1.146). */
  let introduced = false;
  return async (history, signal, meta): Promise<AgentTurn> => {
    /* WHAT PHOEBE FOUND goes with every ask — item A17, 26 Sep 2026 — as ids
       and states only. Her `because` and her routes stay on her side. */
    const sheet: FoundSheet[] = carriedSheet(seat.getSheet(), HER_PACKS).map(({ pack, rows, sorts }) => ({
      pack,
      rows: rows.map(({ id, state }) => ({ id, state })),
      ...(sorts ? { sorts } : {}),
    }));
    /* THIS ANSWER OPENS THE RECORD (the maintainer's evening walk of 25 Dec, core F1.123, F1.125): a typed turn, their second line, with the
       record not yet on screen. The shell opens it as the turn lands, and his reply introduces it. */
    const opensRecord = meta === undefined && !introduced && !seat.isStarted() && history.filter((h) => h.role === 'user').length >= 2;
    if (opensRecord) introduced = true;
    const answer = await askWellington(
      history.map(({ role, text }) => ({
        role: role === 'agent' ? ('assistant' as const) : ('user' as const),
        content: text,
      })),
      signal,
      /* A question carried in from the production landing says so, so the
         relay can count it under the carried cap (item S13). */
      meta?.carried === true,
      seat.getCarried(),
      seat.getStage(),
      { sheet, returned: meta?.opened === true, ...(meta?.at ? { at: meta.at } : {}), ...(meta?.to ? { to: meta.to } : {}), ...(meta?.visits !== undefined ? { visits: meta.visits } : {}), ...(meta?.first === true ? { first: true } : {}), ...(opensRecord ? { recordOpened: true } : {}), map: seat.getMap(theirWords(history.map(({ role, text }) => ({ role, text })))) }
    );
    /* When he hosts on a colleague's page whose task is not ready, nothing is routed and no field is asked about there: his words and
       the way back are the whole turn (the maintainer, 18 Dec 2026). */
    if (meta?.at !== 'host') seat.onAnswer(answer);
    const here = deskOf(meta);
    const his: HisTurn = {
      asking: answer.asking,
      answers: answer.answers,
      fieldChips: answer.fieldChips,
      ...(here ? { here } : {}),
      ...(meta?.at === 'host' ? { hosting: true } : {}),
      ...(meta?.at === 'open' ? { opening: true } : {}),
      ownDesk: !meta?.at || meta.at === 'open' || meta.at === 'record' || meta.at === 'dispatches',
      composerId: meta?.composerId ?? 'wb-desk-composer',
    };
    const turn: AgentTurn = {
      role: 'agent',
      id: newTurnId(),
      text: answer.reply,
      evidence: [],
      abstained: answer.abstained,
      answers: answer.answers,
    };
    if (turn.id !== undefined) seat.remember(turn.id, his);
    const buttons = seat.draw(his);
    return buttons.length > 0 ? { ...turn, buttons } : turn;
  };
}
