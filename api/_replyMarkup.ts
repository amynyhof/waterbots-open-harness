/**
 * A reply never shows the model's markup.
 *
 * The close walk of 5 Dec 2026 found, on the paid site's lobby, an answer that printed the end of its reply markup and its
 * chip list as plain text after the last sentence. Here every agent answers in a JSON shape the model service holds it to,
 * and the chips are their own field (`answers`), so nothing is read out of the reply's words. The one way left for markup to
 * reach a page is the model writing it inside the reply string itself. This is the one place that closes it: from the
 * first tag, or the first JSON field name written as text, the reply ends. What came before it stands. A reply that is
 * nothing but markup is left empty, and the relay's own refusal for an answer with nothing in it says so honestly.
 *
 * In its own module with no dependency, so the check scripts can load it compiled as the platform compiles it.
 */

/** A tag as written in markup, opening or closing: `</reply>`, `<answers>`, `<br/>`. A less-than sign before a digit or a space is not one. */
const TAG = /<\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^<>]*)?\/?>/;

/** One of the answer's own field names written as text with its colon, the way JSON writes it: `"answers": [`. */
const FIELD = /["'](?:reply|answers|chips|route|abstained|context|introduction)["']\s*:/;

/** The reply, ended at the first sign of markup. Left as it was when there is none. */
export function withoutMarkup(reply: string): string {
  const at = [TAG, FIELD]
    .map((pattern) => reply.search(pattern))
    .filter((index) => index >= 0)
    .sort((a, b) => a - b)[0];
  return at === undefined ? reply : reply.slice(0, at).trimEnd();
}

/** The parsed answer with its `reply` ended at the first sign of markup. Anything else is handed back as it came. */
export function answerWithoutMarkup(value: unknown): unknown {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return value;
  const answer = value as Record<string, unknown>;
  return typeof answer.reply === 'string' ? { ...answer, reply: withoutMarkup(answer.reply) } : value;
}
