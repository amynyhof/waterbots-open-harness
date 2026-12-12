/**
 * What a calculator's desk shows when the agent map closes it — J4, 23 Nov 2026 (RULINGS.md, section 4): an
 * unlikely pathway's agent is not called in the screening. The visitor is told why, what would change it, and
 * that they may browse it in the Agent Commons. Its row there does not open yet (the maintainer's word of 28 Oct
 * 2026), and the line says so. ONE RULING (core 0.8.5): the reading and its words are the agent map's (`map.pathways`,
 * `map.tellVisitor`), the same map that closed the desk, never a reading worked out here or read from `record.pathways`.
 *
 * NO CALCULATOR YET (25 Nov 2026): where the pathway stays in play and no calculator covers this kind of project, the desk
 * shows the maintainer's one sentence and nothing else.
 */

import type { AgentMap } from '@waterbots/core/agentMap';
import type { StandardId } from '@waterbots/core/standards';
import { NO_CALCULATOR_YET, PATHWAY_NAME } from '../lib/projectRecord';
import { COMMONS_LABEL } from '../lib/pages';

export default function NotCalled({
  pathway,
  map,
  onCommons,
}: {
  pathway: StandardId;
  /** The agent map that closed this desk: its reading for the pathway, and what the visitor is told. */
  map: AgentMap;
  onCommons: () => void;
}) {
  const reading = map.pathways.find((p) => p.pathway === pathway)?.reading ?? null;
  const told = map.tellVisitor.find((t) => t.pathway === pathway);
  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
      <div data-not-called={pathway} style={{ padding: '24px 0' }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, margin: '0 0 12px', lineHeight: 1.3 }}>
          {PATHWAY_NAME[pathway] ?? pathway}
          {reading ? `: ${reading} for this project` : ''}
        </h2>
        {told?.reason && <Line label="Why" text={told.reason} />}
        {told?.wouldChange && <Line label="What would change it" text={told.wouldChange} />}
        <p className="t-body" style={{ margin: '14px 0 0', fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-2)' }}>
          If one of those answers changes, tell Wellington or Phoebe and it is read again. You can read about this
          calculator in the{' '}
          <button type="button" className="wb-row-action" onClick={onCommons}>
            {COMMONS_LABEL}
          </button>
          ; it does not open there yet.
        </p>
      </div>
    </div>
  );
}

export function NoCalculatorYet() {
  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
      <div data-no-calculator style={{ padding: '24px 0' }}>
        <p className="t-body" style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-2)' }}>{NO_CALCULATOR_YET}</p>
      </div>
    </div>
  );
}

function Line({ label, text }: { label: string; text: string }) {
  return (
    <p className="t-body" style={{ margin: '0 0 10px', fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-2)' }}>
      <strong style={{ color: 'var(--ink)', fontWeight: 600 }}>{label}.</strong> {text}
    </p>
  );
}
