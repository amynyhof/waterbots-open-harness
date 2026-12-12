/**
 * The seal — what crosses the bridge to the paid site, and nothing else.
 *
 * THE BRIDGE IS ITEM S7, and its contract was ruled on 7 Sep 2026. When a visitor clicks "Save this project and sign up", the
 * visit in front of them is sealed under a random ticket for one hour, the visitor goes to production's sign-up with only the
 * ticket in the address, and production claims the seal once, server to server, behind a shared key. This file is the check that
 * refuses anything else, and the ticket's own helpers.
 *
 * THE SEAL'S SHAPE, ITS NAME AND ITS READER ARE CORE'S (core 0.8.0, 6 Dec 2026). `readSeal` here is core's: it refuses a seal whole,
 * and never clips one, when its text is over `SEAL_LIMITS.bytes`, when it carries a key its shape does not list at any depth (a
 * body carrying `messages`, `figures` or `headline` is turned away, as it always was), or when anything is past a cap. This
 * site holds no field list of its own, no name for the shape and no caps of its own for it. What stays here is the one thing
 * core never does: a seal of an older shape is not taken from this site's own sender, so it is refused.
 *
 * SIGNING IS NOT HERE. Core checks the shape, never who sent it; the key that signs a seal, its time stamp and the refusal of one
 * that does not hold are the engineer's (F10.2). The stamp this file writes is the server's own time, `sealedAt`, over the one the
 * browser sent, so the browser's clock is never what the paid site reads.
 *
 * NEVER A COMPUTED NUMBER. NEVER THE CONVERSATION'S TURNS. The client's `writeSeal` cannot carry either, and core's reader turns
 * away any body that does.
 */

import { randomBytes } from 'node:crypto';
import { SEAL_LIMITS, readSeal as readCoreSeal, type Seal } from '@waterbots/core/seal';
import type { ProjectRecord } from '@waterbots/core/record';

/** One hour, as ruled. After this the store forgets the seal on its own. */
export const TICKET_TTL_SECONDS = 60 * 60;

/** The most a seal may weigh on the wire: core's own limit. */
export const MAX_SEAL_BYTES = SEAL_LIMITS.bytes;

/** The most a note to a person may carry: core's. */
export const MAX_HUMAN_NOTE_CHARS = SEAL_LIMITS.humanNote;

export type SealBody = Seal;

/** What a good seal reads as: the body to store, and the record, the packs and the note core read out of it. */
export type SealReading = { seal: SealBody; record: ProjectRecord; wantsHuman: boolean; humanNote: string } | { problem: string };

const WHY = {
  'not a seal': 'that is not a seal',
  'unknown shape': 'that is not the shape of a seal',
  'no facts': 'the seal carries no facts',
  'too big': 'the seal is bigger than a seal may be',
  'unknown key': 'the seal carries a key that is not part of a seal',
  'over a limit': 'something in the seal is longer or more than a seal may carry',
  'bad value': 'a value in the seal is not one a seal may carry',
} as const;

/**
 * Read a seal off a parsed request body, or say what was wrong with it. Nothing is repaired and nothing is trimmed: the body is the
 * seal exactly, or it is refused. Core refuses a seal whole for an unknown key at any depth, for anything past a limit, for a shape
 * it does not know or for a body that is not a seal. A value of a known key that fails the check a typed fact passes (a type outside
 * the list, an answer that is not text) is not kept by core's reader on either site, so it never reaches a project record. Her ruling
 * is the one thing this site also refuses: a ruling that is not of today's rule means a sender that is not this site's.
 */
export function readSeal(value: unknown): SealReading {
  const read = readCoreSeal(value);
  if (!read.ok) return { problem: `${WHY[read.why]}${read.detail ? ` (${read.detail})` : ''}` };
  if (read.older) return { problem: "this site sends the seal of today's shape only" };
  if (read.ruling === 'unreadable') return { problem: "the ruling in the seal is not a ruling of today's rule" };
  return { seal: value as SealBody, record: read.record, wantsHuman: read.wantsHuman, humanNote: read.humanNote };
}

/** The seal as stored: the body, stamped with the moment the server sealed it. */
export function sealed(body: SealBody, now: Date): SealBody {
  return { ...body, sealedAt: now.toISOString() };
}

/* --------------------------------------------------------------------------
   Tickets.
   -------------------------------------------------------------------------- */

/**
 * The ticket's shape, as production accepts it: 16 to 128 characters from
 * A–Z, a–z, 0–9, underscore and hyphen. Ours are 32.
 */
export const TICKET_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

/**
 * A fresh ticket: 24 random bytes, written in the URL-safe alphabet, which
 * comes to 32 characters and 192 bits. Nobody guesses one.
 */
export function newTicketId(): string {
  return randomBytes(24).toString('base64url');
}

export function isTicketId(value: unknown): value is string {
  return typeof value === 'string' && TICKET_PATTERN.test(value);
}

/** Where a seal lives in the store. */
export function sealKey(ticketId: string): string {
  return `handoff:seal:${ticketId}`;
}
