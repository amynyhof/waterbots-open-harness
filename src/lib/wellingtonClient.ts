/**
 * Talking to Wellington.
 *
 * The browser never holds an API key and never reaches Anthropic directly.
 * Everything goes through /api/wellington, which is the only place the key
 * exists — the same arrangement as Phoebe's.
 *
 * HE ROUTES AND POINTS; THE CONSOLE ACTS. His answer carries a route and the
 * one field of core's record form he is asking the person to fill in
 * (`asking`, Wellington 0.6.0), each checked here against a closed list a
 * second time. HE WRITES NO FACT (the form ruling of 12 Dec 2026): his answer
 * holds no project facts, and the person fills the field he points to.
 * Nothing is read out of his prose.
 *
 * THE VISIT GOES WITH EVERY ASK from 16 Sep 2026, when anything is filled,
 * so he treats what is there as known rather than asking again. An empty
 * visit sends no record.
 */

import type { Fill } from '@waterbots/core/prefill';
import { RECORD_ROW_KEYS, fieldChips, type FieldChip, type RecordRowKey } from '@waterbots/core/recordRows';
import type { AskMeta } from '@waterbots/core/heroChat/evidence';
import { answersFrom } from './chips';
import type { CarriedRecord } from './carry';
import type { MapNote } from './projectRecord';
import type { Surface } from './surfaces';
import { openTabOf } from '../chat/openTab';

export type WellingtonRoute = 'none' | 'eligibility' | 'quantification' | 'water' | 'map' | 'paid';

export type { CarriedRecord };

export interface WellingtonAnswer {
  reply: string;
  route: WellingtonRoute;
  /** Chips that answer the question just asked (24 Nov 2026). */
  answers: string[];
  /** The one field of the record form this reply asks the person to fill in: the form outlines it. */
  asking: RecordRowKey | null;
  /** That field's own options as chips (Wellington 0.7.0), each one of core's own for the field, checked again here. */
  fieldChips: FieldChip[];
  /** The boxes he heard a value for in the person's own words (core 0.11.0): core's `prefillForm` writes or refuses each one. */
  fill: Fill[];
  abstained: boolean;
  abstentionTopic?: string;
}

/** Thrown with a message that is already fit to show a reader. */
export class WellingtonError extends Error {}

/** Phoebe's worksheet as it travels to him: rows by id and state, nothing she wrote. */
export interface FoundSheet {
  pack: string;
  rows: { id: string; state: string }[];
  sorts?: string[];
}

const ROUTES: WellingtonRoute[] = ['none', 'eligibility', 'quantification', 'water', 'map', 'paid'];

/**
 * THE CONSOLE NEVER WAITS FOREVER (the maintainer's walk of 30 Nov 2026). His relay gives a turn 100 seconds
 * (api/wellington.ts); past 130 the console stops waiting on its own, whatever happened on the way, and says so in plain
 * words. The chat then offers "Try again" (core's chat, @waterbots/core/heroChat/useConversation).
 */
const ANSWER_DEADLINE_MS = 130_000;
const TOO_LONG = 'Wellington took too long to answer, so the console stopped waiting. This is a fault on our side, not something you did. Try again.';

export async function askWellington(
  history: { role: 'user' | 'assistant'; content: string }[],
  signal?: AbortSignal,
  /**
   * True when the last turn was carried in from the production landing's
   * question box (item S13). The relay counts it under the carried cap of
   * ten a day as well as his sixty. The flag is only ever sent as true; a
   * typed turn sends no flag at all.
   */
  carried = false,
  /** The visit as it stands. Null when nothing is filled — he may still ask. */
  record: CarriedRecord | null = null,
  /** The screening loop stage the console owns. Never inferred from his prose. */
  stage: 'learn' | 'eligibility' | 'partners' | 'quantify' = 'learn',
  /**
   * Item A17, 26 Sep 2026. `sheet` is Phoebe's worksheet as the shell holds
   * it, each row by id and state only — never her own sentences. `returned` is
   * true on the one turn the desk sends when the visitor comes back from her.
   */
  found: { sheet?: FoundSheet[]; returned?: boolean; at?: AskMeta['at']; to?: Surface; visits?: number; first?: boolean; recordOpened?: boolean; map?: MapNote } = {}
): Promise<WellingtonAnswer> {
  /* One stop for both: the visitor leaving (the chat's own signal) and the deadline. */
  const stop = new AbortController();
  let late = false;
  const timer = setTimeout(() => {
    late = true;
    stop.abort();
  }, ANSWER_DEADLINE_MS);
  const leave = () => stop.abort();
  if (signal?.aborted) stop.abort();
  signal?.addEventListener('abort', leave);
  try {
    return await asked(stop.signal, () => late);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', leave);
  }

  async function asked(signal: AbortSignal, isLate: () => boolean): Promise<WellingtonAnswer> {
  let response: Response;
  try {
    const body: {
      messages: typeof history;
      carried?: true;
      record?: CarriedRecord;
      stage?: typeof stage;
      sheet?: FoundSheet[];
      returned?: true;
      at?: AskMeta['at'];
      to?: Surface;
      visits?: number;
      first?: boolean;
      recordOpened?: true;
      map?: MapNote;
      door?: 'free-site';
      openTab?: string;
    } = {
      messages: history,
      door: 'free-site',
    };
    /* Rule 42: which of his tabs is open, one fact in the door's facts (core 0.6.4). */
    const tab = openTabOf('Wellington');
    if (tab) body.openTab = tab;
    /* The agent map (J4, 23 Nov 2026), worked out by core from the shared record. He leads from it. */
    if (found.map) body.map = found.map;
    if (carried) body.carried = true;
    if (record) body.record = record;
    if (stage !== 'learn') body.stage = stage;
    if (found.sheet && found.sheet.some((s) => s.rows.length > 0)) body.sheet = found.sheet;
    if (found.returned) body.returned = true;
    /* "Wellington comes to you" (14 Nov 2026): the step whose chat he joins. */
    if (found.at) body.at = found.at;
    /* He hosts on a page opened before its agent's task is ready (18 Dec 2026): `to` names the page. */
    if (found.at === 'host' && found.to) body.to = found.to;
    /* His Dispatches opened (F1.5): how many times this session, so a later visit gets one short line. */
    if (found.at === 'dispatches' && found.visits !== undefined) body.visits = found.visits;
    /* The first record turn in this visit (core F1.98). */
    if (found.at === 'record' && found.first === true) body.first = true;
    /* A line carried in from the lobby, with the record showing for the first time (core F1.112). */
    if (carried && found.first === true) body.first = true;
    /* Their answer has just opened the record (core F1.125): he introduces it. */
    if (found.recordOpened === true) body.recordOpened = true;
    response = await fetch('/api/wellington', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (isLate()) throw new WellingtonError(TOO_LONG);
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new WellingtonError(
      'Wellington could not be reached. That is usually the connection rather than him.'
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    if (isLate()) throw new WellingtonError(TOO_LONG);
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new WellingtonError(
      response.ok
        ? 'Wellington answered in a shape this console could not read.'
        : `Wellington is unavailable right now (error ${response.status}).`
    );
  }

  const data = payload as Record<string, unknown>;

  if (!response.ok) {
    throw new WellingtonError(
      typeof data.error === 'string'
        ? data.error
        : `Wellington is unavailable right now (error ${response.status}).`
    );
  }

  if (typeof data.reply !== 'string') {
    throw new WellingtonError('Wellington answered in a shape this console could not read.');
  }

  const route = ROUTES.includes(data.route as WellingtonRoute) ? (data.route as WellingtonRoute) : 'none';
  const asking = RECORD_ROW_KEYS.find((key) => key === data.asking) ?? null;

  return {
    reply: data.reply,
    answers: answersFrom(data.answers),
    route,
    asking,
    fieldChips: fieldChipsFrom(data.fieldChips, asking),
    fill: fillFrom(data.fill),
    abstained: data.abstained === true,
    abstentionTopic: typeof data.abstentionTopic === 'string' ? data.abstentionTopic : undefined,
  };
  }
}

/** His fills as the server sent them, in core's shape only: a known box and a text value. Core checks each one again before it writes. */
function fillFrom(value: unknown): Fill[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): Fill[] => {
    if (typeof item !== 'object' || item === null) return [];
    const { box, value: said, unit } = item as Record<string, unknown>;
    const key = RECORD_ROW_KEYS.find((k) => k === box);
    if (key === undefined || typeof said !== 'string') return [];
    return [{ box: key, value: said, ...(unit === 'people' || unit === 'households' ? { unit } : {}) }];
  });
}

/**
 * HIS FIELD CHIPS, CHECKED A SECOND TIME: only chips for the field he asks about, each one of core's own options for that field
 * (`fieldChips`), with core's words. Anything else is dropped.
 */
function fieldChipsFrom(value: unknown, asking: RecordRowKey | null): FieldChip[] {
  if (asking === null || !Array.isArray(value)) return [];
  const own = fieldChips(asking);
  return value.flatMap((chip) => {
    const c = chip as Partial<FieldChip> | null;
    const match = own.find((o) => c !== null && typeof c === 'object' && o.field === c.field && o.value === c.value);
    return match ? [match] : [];
  });
}
