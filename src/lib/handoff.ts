/**
 * The bridge's client half — building the seal and sending it.
 *
 * ITEM S7, the contract ruled 7 Sep 2026, the sender built 8 Sep 2026. When the visitor clicks "Save this project and sign up",
 * this file turns the project record into a seal, posts it to /api/handoff, and on a ticket coming back moves the page to
 * production's sign-up with only that ticket in the address. The journey on this site ends there, in the same window.
 *
 * THE SEAL IS CORE'S, WRITTEN AND READ BY CORE ALONE (core 0.8.0, 6 Dec 2026). `buildSeal` calls core's `writeSeal` and sends what it
 * returns: this site holds no field list of its own, no name for the shape, no three-state worksheet and no retired "kind" word.
 * The seal carries the record's facts (the country among them), the kind facts with her saved ruling, the pin as core's basin, her
 * rows as core's eligibility sheet, and each calculator's answers as short texts, never a figure. The server reads it again with
 * core's `readSeal` (api/_handoff.ts), which refuses a key its shape does not list at any depth, so a body carrying `messages`,
 * `figures` or `headline` is turned away whole. Signing the seal stays the engineer's (F10.2); nothing here signs.
 *
 * ONLY WHEN THE VISITOR TICKED THE BOX does the seal carry `wantsHuman` and their note (item A18, the door to a person).
 *
 * NOTHING IS KEPT HERE. The seal leaves; this site holds no copy and no ticket. A reload after the click starts over.
 */

import { SEAL_LIMITS, writeSeal, type Seal, type SealPack } from '@waterbots/core/seal';
import type { ProjectRecord } from '@waterbots/core/record';
import { HER_PACKS, type Sheet } from '@waterbots/phoebe';
import { HANDOFF_LANDING } from './site';
import { WATER_METHOD_ID, WATER_METHOD_NAME, type WaterEstimate } from './visit';

/** What the client sends: core's seal, exactly. */
export type SealBody = Seal;

/**
 * The door to a person, as the rail holds it: the box and the note.
 *
 * The note is capped where core caps it (`SEAL_LIMITS.humanNote`), so the box stops the visitor at the limit rather than the save
 * refusing afterwards.
 */
export interface PersonAsk {
  wanted: boolean;
  note: string;
}

export const NO_PERSON: PersonAsk = { wanted: false, note: '' };
export const MAX_HUMAN_NOTE_CHARS = SEAL_LIMITS.humanNote;

/**
 * VIOLET'S D-3 ANSWERS IN THE SAVE — what the visitor set on her screen, each answer a short text, never a figure. People served are
 * not here: they are the record's, and travel there. Her screen computes; nothing here does.
 */
function waterAnswers(water: WaterEstimate): Record<string, string> {
  const { input } = water;
  const answers: Record<string, string> = {};
  const put = (key: string, value: number | string | undefined) => {
    if (value !== undefined && value !== '') answers[key] = String(value);
  };
  put('view', input.view);
  put('option', input.option);
  put('withoutProjectM3PerYear', input.withoutProjectM3PerYear);
  put('accessLevel', input.accessLevel);
  put('meteredM3PerYear', input.meteredM3PerYear);
  put('flowM3PerHour', input.flowM3PerHour);
  put('operatingHoursPerYear', input.operatingHoursPerYear);
  put('litresPerPersonPerDay', input.litresPerPersonPerDay?.value);
  put('litresPerPersonPerDaySource', input.litresPerPersonPerDay?.source);
  put('daysOfAccessPerYear', input.daysOfAccessPerYear);
  return answers;
}

/**
 * The project record as a seal. `record` is the record after her check (`addPhoebeResults`); the seal's facts, ticket, pin and her
 * rows are all read from it by core. `water` is Violet's screen, kept only while her pathway counts the project.
 */
export function buildSeal(record: ProjectRecord, water: WaterEstimate | null, person: PersonAsk = NO_PERSON, sealedAt: Date = new Date()): SealBody {
  const packs: SealPack[] = water
    ? [
        {
          key: WATER_METHOD_ID,
          name: WATER_METHOD_NAME,
          /* A classification, never a figure: whole once her engine has every value it needs. */
          status: water.result.vwbM3PerYear !== null ? 'complete' : 'incomplete',
          workedExample: false,
          answers: waterAnswers(water),
        },
      ]
    : [];
  /* Only a ticked box sends anything. The note is the visitor's own, trimmed of blank space at its ends and nothing else. */
  return writeSeal({
    record,
    sealedAt: sealedAt.toISOString(),
    packs,
    ...(person.wanted ? { wantsHuman: true, ...(person.note.trim() ? { humanNote: person.note.trim() } : {}) } : {}),
  });
}

/**
 * Each pathway's rows, for the email to the WaterBots team (item A18,
 * 26 Sep 2026). Sent beside the seal only when the box is ticked; the server
 * works the readiness read out from them itself, writes the email, and keeps
 * none of it. It is not part of the seal and production never sees it.
 */
export interface TeamPathway {
  pack: string;
  states: Record<string, string>;
  blocked: Record<string, string>;
  sorts: string[];
}

export function teamRows(sheet: Sheet): TeamPathway[] {
  return HER_PACKS.map((pack) => {
    const rows = sheet.rows[pack] ?? {};
    const states: Record<string, string> = {};
    const blocked: Record<string, string> = {};
    for (const [id, status] of Object.entries(rows)) {
      states[id] = status.state;
      if (status.state === 'blocked' && status.because) blocked[id] = status.because;
    }
    return { pack, states, blocked, sorts: sheet.sorts[pack] ?? [] };
  });
}

/* --------------------------------------------------------------------------
   Sending it.
   -------------------------------------------------------------------------- */

/** Thrown with a message that is already fit to show a reader. */
export class HandoffError extends Error {}

export interface Ticket {
  ticketId: string;
  expiresAt: string;
}

export async function sealVisit(
  seal: SealBody,
  forTeam?: TeamPathway[],
  signal?: AbortSignal
): Promise<Ticket> {
  let response: Response;
  try {
    response = await fetch('/api/handoff', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(seal.wantsHuman && forTeam ? { ...seal, forTeam } : seal),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new HandoffError('Saving could not be reached. That is usually the connection. Nothing was kept.');
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new HandoffError('Saving did not work just now. Nothing was kept.');
  }

  const body = (payload ?? {}) as { ticketId?: unknown; expiresAt?: unknown; error?: unknown };
  if (!response.ok) {
    throw new HandoffError(
      typeof body.error === 'string' ? body.error : 'Something went wrong on our side. Nothing was kept.'
    );
  }
  if (typeof body.ticketId !== 'string' || body.ticketId === '') {
    throw new HandoffError('Saving did not work just now. Nothing was kept.');
  }
  return { ticketId: body.ticketId, expiresAt: typeof body.expiresAt === 'string' ? body.expiresAt : '' };
}

/** Production's landing, with only the ticket in the address. */
export function handoffAddress(ticketId: string): string {
  return `${HANDOFF_LANDING}?handoff=${encodeURIComponent(ticketId)}`;
}

/* --------------------------------------------------------------------------
   What the row shows while it happens. Every state is named; none is silent.
   -------------------------------------------------------------------------- */

export type SealState =
  | { kind: 'idle' }
  | { kind: 'sealing' }
  | { kind: 'sealed' }
  | { kind: 'failed'; message: string };
