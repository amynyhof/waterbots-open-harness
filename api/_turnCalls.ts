/**
 * WELLINGTON'S CALLS TO THE MODEL, ONE VISITOR MESSAGE AT A TIME (the maintainer's paste of 1 Dec 2026, family 4, the
 * first of the three flags from the outside review of #212).
 *
 * The flag: the library behind the call tried again on its own (maxRetries 1), each call's time was worked out once at
 * the start, and his second pass could call again, so one message could reach the model four times and run past the
 * turn's 100 seconds.
 *
 * The fix, all here so a check can run it:
 * - The library never tries again on its own (`maxRetries: 0`). Every call this site makes is counted here.
 * - At most two calls per visitor message, counting every pass and every try.
 * - Each call's time is what is left of the turn, worked out just before that call, and never more than 40 seconds.
 * - A call is never started with less than 15 seconds left. When the turn has no room for a call, the visitor is told so
 *   and offered Try again.
 */
import Anthropic, { APIConnectionError } from '@anthropic-ai/sdk';

/** At most two calls to the model per visitor message, counting every pass and every try. */
export const MAX_MODEL_CALLS = 2;

/**
 * HOW LONG ONE CALL MAY TAKE: 40 seconds (the maintainer's walk of 30 Nov 2026). On that walk one call sent nothing back
 * for 120 seconds, and the fresh try answered in under five. His answers take five to ten seconds. A call that has said
 * nothing for 40 is stuck, and a fresh try is the quick way through.
 */
export const CALL_TIMEOUT_MS = 40_000;

/** THE WHOLE TURN HAS 100 SECONDS (30 Nov 2026), every try and the second pass included. */
export const TURN_BUDGET_MS = 100_000;

/** A call is never started with less than this left. */
export const MIN_CALL_MS = 15_000;

/** A 400 that arrives after this long is a failure during generation, not a malformed request: worth one more try. */
export const LATE_400_MS = 5_000;

/** The turn has no room for another call: the count is spent, or too little time is left. */
export class OutOfTurn extends Error {
  constructor(why: string) {
    super(why);
    this.name = 'OutOfTurn';
  }
}

/** His client: no hidden try inside the library. `fetch` is for the check only. */
export function wellingtonClient(apiKey: string, fetch?: typeof globalThis.fetch): Anthropic {
  return new Anthropic({ apiKey, maxRetries: 0, ...(fetch ? { fetch } : {}) });
}

function pick(value: unknown, key: string): unknown {
  return value && typeof value === 'object' && key in value ? (value as Record<string, unknown>)[key] : undefined;
}

/**
 * Whether a failed call is worth one more try, inside the two: it was stuck (timed out), the connection dropped, the
 * service behind it failed (5xx), or a 400 came late, during generation. A rate limit (429), a refused key or a request
 * the service could not read is not: a second try straight away would fail the same way.
 */
export function worthOneMoreTry(error: unknown, elapsedMs: number): boolean {
  /* The library's own class, never its `name`: its timeout error is named plain "Error". A timeout is a connection error. */
  if (error instanceof APIConnectionError || pick(error, 'name') === 'AbortError') return true;
  const status = pick(error, 'status');
  if (typeof status === 'number' && status >= 500) return true;
  return status === 400 && elapsedMs > LATE_400_MS;
}

export interface TurnCallsOptions {
  /** The clock. The check passes a made-up one. */
  now?: () => number;
  budgetMs?: number;
  capMs?: number;
  minMs?: number;
  maxCalls?: number;
  /** Told when a failed call gets its one more try. */
  onRetry?: (error: unknown, elapsedMs: number) => void;
}

export interface TurnCalls {
  /** How many calls this turn has made. */
  readonly made: number;
  /** The time each call was given, in order. */
  readonly timeouts: readonly number[];
  /** Whether another call may start: fewer than two made, and at least 15 seconds left. */
  canCall(): boolean;
  /**
   * One call, given what is left of the turn (at most 40 seconds). A call that failed in a way worth trying again goes
   * once more, if the turn still has room. Throws OutOfTurn when there is no room to start.
   */
  call<T>(run: (timeoutMs: number) => Promise<T>): Promise<T>;
}

/** The calls of one visitor message. Start it when the message arrives. */
export function turnCalls(options: TurnCallsOptions = {}): TurnCalls {
  const now = options.now ?? Date.now;
  const budgetMs = options.budgetMs ?? TURN_BUDGET_MS;
  const capMs = options.capMs ?? CALL_TIMEOUT_MS;
  const minMs = options.minMs ?? MIN_CALL_MS;
  const maxCalls = options.maxCalls ?? MAX_MODEL_CALLS;
  const deadline = now() + budgetMs;
  const timeouts: number[] = [];

  const canCall = (): boolean => timeouts.length < maxCalls && deadline - now() >= minMs;
  const once = <T>(run: (timeoutMs: number) => Promise<T>): Promise<T> => {
    if (timeouts.length >= maxCalls) throw new OutOfTurn(`${maxCalls} calls already made this turn`);
    const left = deadline - now();
    if (left < minMs) throw new OutOfTurn(`${Math.max(0, Math.round(left / 1000))}s left of the turn's ${budgetMs / 1000}s`);
    const timeout = Math.min(capMs, left);
    timeouts.push(timeout);
    return run(timeout);
  };

  return {
    get made() {
      return timeouts.length;
    },
    get timeouts() {
      return timeouts;
    },
    canCall,
    async call<T>(run: (timeoutMs: number) => Promise<T>): Promise<T> {
      const started = now();
      try {
        return await once(run);
      } catch (error) {
        if (error instanceof OutOfTurn) throw error;
        const elapsed = now() - started;
        if (!worthOneMoreTry(error, elapsed) || !canCall()) throw error;
        options.onRetry?.(error, elapsed);
        return await once(run);
      }
    },
  };
}
