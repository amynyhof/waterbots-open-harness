/**
 * AN AGENT'S PAGE OPENS (the maintainer, 18 Dec 2026: how a free screening works). The agent speaks first, in its own words. When its task
 * is not ready (core's `taskWaits`), Wellington hosts in the same chat, under the agent's message: where the person is and the way back.
 * Both turns are asked for at once, so the person waits for the slower of the two and not for one after the other; his is always placed
 * second. There are no early hand-offs.
 */
import type { AgentTurn } from '@waterbots/core/heroChat/evidence';

export async function openAgent(open: () => Promise<unknown>, host: (() => Promise<AgentTurn | null>) | null, place: (his: AgentTurn) => void): Promise<void> {
  /* His turn failing leaves the agent's own opening as it is: the person can still type to either. */
  const his = host === null ? null : host().catch(() => null);
  await open();
  const turn = his === null ? null : await his;
  if (turn) place(turn);
}
