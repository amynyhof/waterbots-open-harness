/**
 * THE RECORD'S REVISION, ITS CHANGE LIST AND HER HELD RULING, KEPT FOR THIS VISIT (core 0.8.0, 6 Dec 2026).
 *
 * The facts are held by the shell, written on core's record form (src/lib/projectRecord.ts); the pin, her results and the
 * calculators' parts are laid on top each time it is read. What this adds is what her ruling again needs:
 *
 *   - a REVISION, a whole number that goes up by one with every write that changes a fact;
 *   - the CHANGE LIST (core's `ChangeLog`): for each change the fact, the value before and after, who wrote it and where
 *     (the visitor in an agent's chat, in a tool, or on the left rail's form; her own check). It is a record of its own, kept for
 *     the visit, and it is not the evidence log;
 *   - HER SAVED RULING, held from her last turn. A fact her ruling reads, changed by anyone but her check, makes the map call her
 *     once more (\`rulingAgain\`); her next turn replaces the held ruling and it is null again. Her own writes never set her off.
 *
 * Nothing here is stored. The visit still ends with the page.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { emptyChangeLog, trackChanges, type ChangeLog, type Writer } from '@waterbots/core/changes';
import type { ProjectRecord } from '@waterbots/core/record';
import type { Sheet } from '@waterbots/phoebe';
import { projectRecord } from './projectRecord';
import type { Visit } from './visit';

/** Where each kind of write comes from, as the change list says it. */
export const WRITERS = {
  /** What the visitor told Phoebe: her own write, so it never makes the map call her again (core). */
  phoebe: { via: 'her check', agent: 'phoebe' },
  /** The pin on the map: the visitor's own click in her tool. */
  pin: { via: 'tool', agent: 'bridget' },
  /** A chip or a box in Calvin's or Violet's tool that sets a fact the form does not hold (a calculator's own input). */
  calvin: { via: 'tool', agent: 'calvin' },
  violet: { via: 'tool', agent: 'violet' },
  /** Violet's screen, which the visitor sets. */
  violetTool: { via: 'tool', agent: 'violet' },
  /** Core's record form: every fact the person gives, and a chip that sets one of its fields (the form ruling of 12 Dec 2026). */
  form: { via: 'record page' },
  /** The name and the description carried in with the visitor from the main site's box. */
  intake: { via: 'site intake' },
} as const satisfies Record<string, Writer>;

/** Her own check: a write her turn made, such as whether the project is credited under V1.0. It never sets her off. */
const HER_CHECK: Writer = { via: 'her check', agent: 'phoebe' };

/** The change list's last revision, the record's revision. */
export function revisionOf(log: ChangeLog): number {
  return log.entries.reduce((last, entry) => Math.max(last, entry.revision), 0);
}

export interface Kept {
  /** The project record, worked out from the visit and her worksheet, holding her ruling as she last saved it. */
  facts: ProjectRecord;
  log: ChangeLog;
  /** The revision now. */
  revision: number;
  /** The ruling as she last saved it, or undefined before her first. */
  held: ProjectRecord['ruling'];
  /** Says who wrote what changes next, until the next time it is said (the visit moves). */
  writer: (writer: Writer) => void;
  /** Her turn has ended: her ruling is the one worked out now. */
  ruled: () => void;
}

/** Keeps the revision, the change list and her held ruling beside the visit and her worksheet. */
export function useKeptRecord(held: ProjectRecord, visit: Visit, sheet: Sheet): Kept {
  const [log, setLog] = useState<ChangeLog>(emptyChangeLog);
  const [heldRuling, setHeld] = useState<ProjectRecord['ruling']>(undefined);
  const revision = revisionOf(log);

  /* The record as the visit and her worksheet say it now, with her ruling worked out afresh. */
  const fresh = useMemo(() => projectRecord({ held, visit, sheet, revision }), [held, visit, sheet, revision]);
  const facts = useMemo(() => projectRecord({ held, visit, sheet, revision, ruling: heldRuling }), [held, visit, sheet, revision, heldRuling]);

  const freshRef = useRef(fresh);
  freshRef.current = fresh;
  const logRef = useRef(log);
  logRef.current = log;
  const writerRef = useRef<Writer>(WRITERS.form);

  /* THE CHANGE LIST. Each time the record changes, the difference is written into the list under whoever wrote it: the writer the
     shell named when the visit moved, or her check when only her worksheet did. */
  const before = useRef<ProjectRecord | null>(null);
  const visitWas = useRef(visit);
  const factsWas = useRef(held);
  useEffect(() => {
    const earlier = before.current;
    before.current = facts;
    const moved = visitWas.current !== visit || factsWas.current !== held;
    visitWas.current = visit;
    factsWas.current = held;
    if (earlier === null) return;
    const tracked = trackChanges(earlier, facts, moved ? writerRef.current : HER_CHECK, logRef.current);
    if (tracked.entries.length > 0) setLog(tracked.log);
  }, [facts, visit, held]);

  /* HER RULING IS HELD, and replaced when her worksheet moves or she writes a fact the visitor told her: her turn is what ends her check. */
  const hold = useCallback(() => {
    const ruling = freshRef.current.ruling;
    setHeld(ruling ? { ...ruling, revision: revisionOf(logRef.current) } : undefined);
  }, []);
  useEffect(() => {
    hold();
  }, [sheet, visit.heardByPhoebe, hold]);

  const writer = useCallback((next: Writer) => {
    writerRef.current = next;
  }, []);

  return { facts, log, revision, held: heldRuling, writer, ruled: hold };
}
