/**
 * THE CALCULATORS' PARTS OF THE ONE REPORT (core 0.6.4, `CalculatorPart`; rules 45 to 52, the walk of 29 Nov 2026).
 *
 * Calvin's and Violet's parts are made from their screens' own state, by their own packages (`calvinReportPart`,
 * `violetReportPart`). Each screen leaves here how to make its part as it stands, and the screening report asks for it
 * when it is drawn, which is when it is exported (src/components/ScreeningReport.tsx). So the report always holds the
 * screens' state at that moment, and nothing on the page redraws because a part changed.
 */

import type { CalculatorPart } from '@waterbots/core/report';

export type CalculatorSection = 'carbon' | 'water';

const makers: Partial<Record<CalculatorSection, () => CalculatorPart | null>> = {};

/** A screen leaves how to make its part, or takes it away when it closes. */
export function leavePart(section: CalculatorSection, make: (() => CalculatorPart | null) | undefined): void {
  if (make) makers[section] = make;
  else delete makers[section];
}

/** The part as the screen stands now, or null when it has none to give (no figure yet, or no screen). */
export function partNow(section: CalculatorSection): CalculatorPart | null {
  try {
    return makers[section]?.() ?? null;
  } catch {
    /* A part its package cannot make from this state is left out, never guessed. */
    return null;
  }
}
