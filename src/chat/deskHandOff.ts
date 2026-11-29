/**
 * THE DESK'S HAND-OFF, BESIDE ITS TABS — the shared console page, rules 28 and 29 (from the walks of 28 Nov 2026).
 *
 * Below 1280 pixels the desk's own tabs and its hand-off button stay on the page, in one row under the slim bar; only
 * the navigation nests in the menu. The shell knows the journey and the screen does not, so the shell provides, for each
 * desk, the hand-off buttons to the next step (src/lib/steps.ts `onward`, the hand-offs alone), and the agent screen
 * draws them at the end of its tab row, set apart from the tabs. The words and the colour are the ones the chat's
 * hand-off already has: one format for every hand-off (24 Nov 2026).
 *
 * A screen with no provider (the Agent Commons) has no journey, so it has no hand-off.
 */

import { createContext } from 'react';
import type { TurnButton } from './evidence';
import type { Surface } from '../lib/surfaces';

export const DeskHandOff = createContext<(surface: Surface) => TurnButton[]>(() => []);
