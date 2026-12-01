/**
 * WHAT IS STILL OPEN WITH AN AGENT THE VISITOR CAME BACK TO — the shared console page, rule 62 (the walks of 30 Nov 2026).
 *
 * Going back to a met agent shows what is still open with that agent, in plain words, and a "Continue with [next agent]"
 * button stays on screen, so a screening keeps moving forward (rule 60). The items are worked out from the visit and the
 * worksheet alone (`stillOpen`, src/lib/visit.ts); the button is drawn as every hand-off is, in the next agent's colour.
 *
 * It sits across the top of the desk, above its tabs, and stays there while the visitor works on that desk. Tokens only.
 */

import { HandOffButton } from '../chat/Transcript';
import type { TurnButton } from '../chat/evidence';

/** How many items the band names before it says how many more there are. */
const SHOWN = 4;

export default function StillOpen({ agent, items, onward }: { agent: string; items: readonly string[]; onward?: TurnButton }) {
  const more = items.length - SHOWN;
  return (
    <section className="wb-still-open" aria-label={`Still open with ${agent}`}>
      <div className="wb-still-open-words">
        <p className="wb-still-open-head">{items.length > 0 ? `Still open with ${agent}:` : `Nothing is still open with ${agent}.`}</p>
        {items.length > 0 && (
          <ul className="wb-still-open-list">
            {items.slice(0, SHOWN).map((item) => (
              <li key={item}>{item}</li>
            ))}
            {more > 0 && <li>and {more} more</li>}
          </ul>
        )}
      </div>
      {onward && (
        <div className="wb-still-open-next">
          <HandOffButton button={onward} />
        </div>
      )}
    </section>
  );
}
