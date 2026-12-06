/**
 * A reply never shows the end of the model's own answer markup (core 0.8.0, 6 Dec 2026).
 *
 * A model sometimes writes the rest of its answer's JSON into the reply text, after the last sentence. Core holds the one cleanup for both
 * sites (`cleanReplyEnd`, `@waterbots/core/replyEnd`); this site has no repair of its own. Each relay calls the one function below where
 * it reads the model's reply, before the length and reading checks. Core cuts only a tail that is whole (the JSON tail, the tag form `</reply><answers>...`
 * and leaked tool-call markup, from core 0.8.1) after one of the answer's own fields, and only where the text before it ends a
 * sentence; anything else is left as it was, and core says why, so one line names the agent and the reason, never the words.
 */

import { cleanReplyEndDetail } from '@waterbots/core/replyEnd';

/** The parsed answer with the end of its `reply` cleaned by core. Anything that is not an answer with a reply is handed back as it came. */
export function answerWithCleanReply(value: unknown, agent: string): unknown {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return value;
  const answer = value as Record<string, unknown>;
  if (typeof answer.reply !== 'string') return value;
  const cleaned = cleanReplyEndDetail(answer.reply);
  if (cleaned.kept) console.warn(`reply markup: ${agent}'s reply holds markup core left alone (${cleaned.kept})`);
  return { ...answer, reply: cleaned.text };
}
