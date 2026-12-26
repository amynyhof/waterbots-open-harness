/**
 * A daily cap per visitor, per agent.
 *
 * Twenty for Phoebe — the maintainer's ruling of 21 Aug 2026, item O1 in
 * BUILD_PLAN.md. Thirty for Wellington — her ruling of 2 Sep 2026: his prompt
 * carries no card sets, so a message to him costs about a twentieth of one to
 * Phoebe, and a routing conversation runs longer in turns and shorter in words.
 * Each agent counts under its own key; the counters are not a pool. Every
 * agent here is free, public and open to anyone, and every message costs
 * money. The cap is what keeps them open.
 *
 * WHAT IS COUNTED. Answers actually delivered, and nothing else. The count goes
 * up at the last moment before the model is called, and comes back down if that
 * call fails on our side. Nobody spends one of their twenty on our fault.
 *
 * The named trade in that: someone determined to abuse this could send messages
 * that reliably fail and never be charged for them, and those calls still cost
 * us. It was weighed and chosen — ordinary visitors meet failures and abusers do
 * not, so charging for failures would punish the wrong people. Maintainer's
 * ruling, 25 Aug 2026.
 *
 * WHAT HAPPENS WHEN THE STORE IS UNWELL — two different situations, two
 * different answers, and they are not the same thing:
 *
 *   Never set up. On the platform, this means a public endpoint is running
 *   without the cap it is supposed to have, so Phoebe does not answer at all
 *   and says why. On a laptop it is ordinary, and it warns loudly instead.
 *
 *   Set up but stumbling. One request goes through uncounted and the failure is
 *   written to the log. Refusing every visitor because a counter is unwell is
 *   worse than one uncounted message.
 *
 * This file decides. It writes no visitor-facing words — those live with all the
 * other ones, in phoebe.ts.
 */

import { countMessage, refundMessage, storeConfig } from './_store.js';
import {
  clientAddress,
  counterKey,
  secondsUntilMidnight,
  secondsUntilReset,
  utcDayStamp,
  visitorId,
} from './_visitor.js';

/**
 * Phoebe's cap. Twenty from the maintainer's ruling of 21 Aug 2026; thirty from her
 * ruling of 23 Sep 2026, matching Wellington's, because the free screen walks the
 * Eligibility rows of both pathways and a cap that ends the visit before the
 * readiness read makes the honest read impossible. Item O1 revisits the number.
 */
export const DAILY_CAP = 30;

/** Wellington's cap. The maintainer's ruling of 2 Sep 2026, on the reasoning above. */
/* Sixty from 18 Dec 2026 (the maintainer: "Raise the call limit per visit if you need to"): he now hosts on a page opened before its
   agent's task is ready, and each hosting turn is one of his. */
/* 400 from 26 Dec 2026 (the maintainer: "Change the limit and test it", then "Raise your limit for more tests if you need them"): a walk that tests him fills the record over many turns. */
export const WELLINGTON_DAILY_CAP = 400;

/**
 * Bridget's cap. Her chat went live on the maintainer's ruling of 31 Oct 2026
 * (item A22); the number is the other two agents' thirty, under her own key, and
 * waits on the maintainer's word like every cap before it. A visit asks her one
 * thing, the pin, so a visitor who means it spends two or three.
 */
export const BRIDGET_DAILY_CAP = 30;

/** Calvin's and Violet's caps: the same thirty as the other agents, each under their own key (25 Nov 2026). */
export const CALVIN_DAILY_CAP = 30;
export const VIOLET_DAILY_CAP = 30;

/** Which agent is counting, and how many a visitor gets. */
export interface CapAgent {
  /** The key prefix and the name in log lines, e.g. "phoebe". */
  name: string;
  cap: number;
}

/**
 * The bridge's cap. The maintainer's ruling of 8 Sep 2026: ten seals a day
 * per visitor, under their own counter, the same shape as the chat caps. A
 * seal is a public write into the shared store, and a visitor who means it
 * seals once; ten leaves room for a second thought and refuses a flood.
 */
export const HANDOFF_DAILY_CAP = 10;

/**
 * The receiver's cap — a question carried in from the production landing
 * (item S13). The maintainer's word of 9 Sep 2026: ten a day per visitor, the
 * bridge's number, because it is the same door walked the other way. A carried
 * question is still a message to Wellington and spends one of his thirty as
 * well; this counter is on top, not instead, so a landing page cannot be used
 * to walk round his cap and a flood of arrivals stops at ten.
 */
export const CARRIED_DAILY_CAP = 10;

/**
 * The interest form's cap — the maintainer's plan of 14 Nov 2026, approved
 * 16 Nov 2026: three sign-ups a day per visitor, under their own counter. A
 * person signs up once; three leaves room for a typo and refuses a flood.
 */
export const INTEREST_DAILY_CAP = 3;

export const PHOEBE: CapAgent = { name: 'phoebe', cap: DAILY_CAP };
export const WELLINGTON: CapAgent = { name: 'wellington', cap: WELLINGTON_DAILY_CAP };
export const BRIDGET: CapAgent = { name: 'bridget', cap: BRIDGET_DAILY_CAP };
export const CALVIN: CapAgent = { name: 'calvin', cap: CALVIN_DAILY_CAP };
export const VIOLET: CapAgent = { name: 'violet', cap: VIOLET_DAILY_CAP };
/** Not an agent, but it counts the same way. The key prefix is "handoff". */
export const HANDOFF: CapAgent = { name: 'handoff', cap: HANDOFF_DAILY_CAP };
/** Not an agent either. The key prefix is "carried". */
export const CARRIED: CapAgent = { name: 'carried', cap: CARRIED_DAILY_CAP };
/** Not an agent either. The key prefix is "interest". */
export const INTEREST: CapAgent = { name: 'interest', cap: INTEREST_DAILY_CAP };

export type CapDecision =
  /** Counted. Call `refund` if no answer is delivered. */
  | { kind: 'allowed'; refund: () => Promise<void> }
  /** Let through without counting, for a reason worth a log line. */
  | { kind: 'uncounted'; why: string }
  /** Out of messages until the day turns over. */
  | { kind: 'refused'; cap: number; secondsToReset: number }
  /** Running where the cap must work, with what it needs missing. */
  | { kind: 'misconfigured'; missing: string };

/**
 * Are we somewhere the cap has to work?
 *
 * Anywhere the platform is running this — production and preview alike, since a
 * preview deployment is a public web address too. A laptop is the only place a
 * missing cap is an ordinary state rather than a fault.
 */
function onThePlatform(): boolean {
  return process.env.VERCEL === '1';
}


/**
 * Count this message against the sender's day, and say what should happen.
 *
 * Called at the last moment before the model, so that everything a request can
 * be refused for on its own terms — an unreadable body, an empty message, a
 * conversation that has run too long — is already out of the way. A malformed
 * request must not cost anyone one of their twenty.
 */
export async function countOneMessage(
  req: Request,
  now: Date,
  agent: CapAgent = PHOEBE
): Promise<CapDecision> {
  const store = storeConfig();
  const salt = process.env.PHOEBE_VISITOR_SALT;

  if (!store || !salt) {
    const missing = !store ? 'the shared store' : 'PHOEBE_VISITOR_SALT';
    if (onThePlatform()) return { kind: 'misconfigured', missing };
    return { kind: 'uncounted', why: `${missing} is not set here — development only` };
  }

  const address = clientAddress(req.headers);
  if (!address) {
    /* On the platform this should not be possible: it writes the address header
       itself. Letting the message through rather than refusing it, because
       refusing every visitor over a missing header would be the worse failure —
       but it is logged, because it would mean something has changed about how
       requests reach this function. */
    return { kind: 'uncounted', why: 'the request carried no address header' };
  }

  const key = counterKey(agent.name, visitorId(address, salt), utcDayStamp(now));

  let count: number;
  try {
    count = await countMessage(store, key, secondsUntilReset(now));
  } catch (error) {
    return { kind: 'uncounted', why: describe(error) };
  }

  if (count > agent.cap) {
    /* Put it back, so the stored number keeps meaning what it says — messages
       counted — rather than climbing while someone keeps trying. If the refund
       itself fails the number reads high for the rest of the day, which changes
       nothing: they are over the cap either way. */
    try {
      await refundMessage(store, key);
    } catch (error) {
      console.error(`${agent.name}: could not put back a refused message —`, describe(error));
    }
    return { kind: 'refused', cap: agent.cap, secondsToReset: secondsUntilMidnight(now) };
  }

  return {
    kind: 'allowed',
    refund: async () => {
      try {
        await refundMessage(store, key);
      } catch (error) {
        /* The visitor keeps their answer either way; they have simply been
           charged for something that failed. Worth a log line, not a failure. */
        console.error(`${agent.name}: could not refund an undelivered message —`, describe(error));
      }
    },
  };
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * How long until the count comes back, in words a person can read.
 *
 * The exact moment is midnight UTC and the message says so. This is the part
 * that makes it useful — "in about 7 hours" is what someone actually wants to
 * know, and it is measured rather than guessed at.
 */
export function timeUntilReset(secondsToReset: number): string {
  if (secondsToReset <= 60 * 60) return 'in under an hour';
  const hours = Math.round(secondsToReset / 3600);
  return `in about ${hours} hour${hours === 1 ? '' : 's'}`;
}
