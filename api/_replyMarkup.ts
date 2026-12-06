/**
 * A reply never shows the model's markup, and never loses real words.
 *
 * The close walk of 5 Dec 2026 found, on the paid site's lobby, an answer that printed the end of its reply markup and its
 * chip list as plain text after the last sentence. Here every agent answers in a JSON shape the model service holds it to,
 * and the chips are their own field (`answers`), so nothing is read out of the reply's words. The one way left for markup to
 * reach a page is the model writing a tool-call fragment at the end of the reply string itself. This is the one place that
 * closes it.
 *
 * THE CUT IS NARROW (the attack on #217, 5 Dec 2026). A reply is cut only where the markup is a fragment at the END of it:
 * from the cut point to the last character there is nothing but tags, JSON-looking pieces (quoted strings, brackets, commas,
 * colons, numbers) and whitespace. What came before it stands. Markup anywhere else, with words after it, leaves the reply
 * exactly as it was, and one line names the agent, never the words. A reply that is nothing but markup is left empty, and the
 * relay's own refusal for an answer with nothing in it says so honestly.
 *
 * In its own module with no dependency, so the check scripts can load it compiled as the platform compiles it.
 */

/** A tag as written in markup, opening or closing: `</reply>`, `<answers>`, `<br/>`. A less-than sign before a digit or a space is not one. */
const TAG = /<\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^<>]*)?\/?>/g;

/** One of the answer's own field names written as text with its colon, the way JSON writes it: `"answers": [`. */
const FIELD = /["'](?:reply|answers|chips|route|abstained|context|introduction)["']\s*:/g;

/** One of the answer's own tags cut short by the end of the reply: `<answers`, `</reply`. Other words after a less-than sign are prose. */
const PARTIAL_TAG = /<\/?(?:reply|answers|chips|route|abstained|context|introduction)\b[^<>]*$/;

/** What is left of a fragment once its tags and JSON-looking pieces are taken out. Empty means it was only a fragment. */
function isFragment(rest: string): boolean {
  return (
    rest
      .replace(TAG, '')
      .replace(PARTIAL_TAG, '')
      .replace(/(["'])(?:\\.|(?!\1)[^\\])*\1?/g, '')
      .replace(/-?\d+(?:\.\d+)?|true|false|null/g, '')
      .replace(/[\s[\]{},:]/g, '') === ''
  );
}

/** Where each sign of markup starts, earliest first. */
function starts(reply: string): number[] {
  const found: number[] = [];
  for (const pattern of [TAG, FIELD]) {
    for (const match of reply.matchAll(pattern)) found.push(match.index ?? 0);
  }
  const partial = reply.search(PARTIAL_TAG);
  if (partial >= 0) found.push(partial);
  return found.sort((a, b) => a - b);
}

/**
 * The reply, with a markup fragment at its end cut off. Left exactly as it was when there is none, or when the markup has words
 * after it (then one line says which agent's reply held it, never what it said).
 */
export function withoutMarkup(reply: string, agent = 'an agent'): string {
  const marks = starts(reply);
  if (marks.length === 0) return reply;
  for (const at of marks) {
    if (isFragment(reply.slice(at))) return reply.slice(0, at).trimEnd();
  }
  console.warn(`reply markup: ${agent}'s reply holds markup that is not at its end; left as it was`);
  return reply;
}

/** The parsed answer with a markup fragment at the end of its `reply` cut off. Anything else is handed back as it came. */
export function answerWithoutMarkup(value: unknown, agent = 'an agent'): unknown {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return value;
  const answer = value as Record<string, unknown>;
  return typeof answer.reply === 'string' ? { ...answer, reply: withoutMarkup(answer.reply, agent) } : value;
}
