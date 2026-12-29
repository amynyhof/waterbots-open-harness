/**
 * THE MODULE FRAME'S HAND-OFF BAR on this site (core's `ToolPage` `handOff`, 29 Dec 2026): the next step's main button, taken from the same
 * buttons the chat shows under his turns (`onward`), so the bar and the chat never disagree. No main button: no bar.
 */
import type { FrameHandOff } from '@waterbots/core/moduleFrame';
import type { TurnButton } from '@waterbots/core/ConsoleFrame';

export const HAND_OFF_WORDS = { line: 'Next step' } as const;

/** The calculators' tabs, as the approved picture names them (29 Dec 2026). */
export const CALC_TAB_WORDS = { carbon: 'Carbon credits', water: 'Water benefits' } as const;

export function handOffBar(buttons: readonly TurnButton[] | undefined): FrameHandOff | undefined {
  const next = buttons?.find((b) => b.primary === true && b.reaches !== undefined && b.go !== undefined);
  const go = next?.go;
  return next === undefined || go === undefined ? undefined : { line: HAND_OFF_WORDS.line, button: { label: next.label, onClick: go } };
}
