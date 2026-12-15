/**
 * A CALCULATOR THAT IS CLOSED, OR HAS NO CALCULATOR YET, in core's words (one console, round 2, 14 Dec 2026). Which state a calculator is in
 * is core's call (`calculatorsShown`); why, and what would change it, are the map's (`tellVisitor`); the labels and the sentences are core's
 * (`CLOSED_CALCULATOR_WORDS`, `EMPTY_WORDS`). This file only lays them out. It writes no sentence of its own.
 */

import type { AgentMap, NotCalled as Because } from '@waterbots/core/agentMap';
import type { CalculatorState } from '@waterbots/core/consoleCalls';
import { CLOSED_CALCULATOR_WORDS, EMPTY_WORDS, notCalledLine } from '@waterbots/core/consoleWords';
import type { TurnButton } from '@waterbots/core/heroChat/evidence';
import HandOff from './HandOff';

/** Why the map does not call this agent (`map.agents`, `called: false`), or null when it calls them. */
export function notCalledBecause(map: AgentMap, agent: 'calvin' | 'violet'): Because | null {
  const call = map.agents.find((a) => a.agent === agent);
  return call !== undefined && !call.called ? call.because : null;
}

/**
 * THE RIGHT RAIL BESIDE A CALCULATOR NOBODY HAS CALLED (core 0.10.0): never blank. Core's line (`EMPTY_WORDS.railNotCalled`) in place of
 * the agent's chat, the map's reason under it in core's words (`notCalledLine`), and the way on, so the rail is never a dead end.
 */
export function RailNotCalled({ name, because, wayOn }: { name: string; because: Because | null; wayOn: TurnButton[] }) {
  return (
    <div data-rail-not-called style={{ padding: '12px 18px' }}>
      <p className="t-body" style={{ margin: '0 0 8px' }}>
        {EMPTY_WORDS.railNotCalled(name)}
      </p>
      {because !== null && (
        <p className="t-body" style={{ margin: '0 0 12px', color: 'var(--ink-2)' }}>
          {notCalledLine(because, name)}
        </p>
      )}
      <HandOff line="" wayOn={wayOn} />
    </div>
  );
}

const PATHWAY_OF = { calvin: 'carbon', violet: 'vwba' } as const;

export default function NotCalled({ state, map }: { state: CalculatorState | undefined; map: AgentMap }) {
  if (state?.state === 'no calculator yet') {
    return (
      <p data-no-calculator className="t-body">
        {state.words}
      </p>
    );
  }
  if (state === undefined || state.state === 'shown') {
    return (
      <p data-not-called className="t-body">
        {EMPTY_WORDS.noCalculators}
      </p>
    );
  }
  const told = map.tellVisitor.find((t) => t.pathway === PATHWAY_OF[state.agent]);
  return (
    <div data-not-called={state.agent}>
      <Line label={CLOSED_CALCULATOR_WORDS.why} text={CLOSED_CALCULATOR_WORDS.because(state.why)} />
      {told?.wouldChange && <Line label={CLOSED_CALCULATOR_WORDS.wouldChange} text={told.wouldChange} />}
      <p className="t-body">{CLOSED_CALCULATOR_WORDS.reopen}</p>
    </div>
  );
}

function Line({ label, text }: { label: string; text: string }) {
  return (
    <p className="t-body">
      <strong>{label}.</strong> {text}
    </p>
  );
}
