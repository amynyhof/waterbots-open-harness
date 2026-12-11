/**
 * THE RECORD'S REVISION, ITS CHANGE LIST AND HER HELD RULING, KEPT FOR THIS VISIT (core 0.8.0, 6 Dec 2026).
 *
 * The record is still worked out from what the visit holds (src/lib/projectRecord.ts): the visit is the one place the visitor's
 * words live, with where each came from. What this adds is what core's two writes meeting and her ruling again need, and a rebuilt
 * record cannot hold by itself:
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
  /** What the visitor said to Wellington, wherever his chat is. */
  wellington: { via: 'chat', agent: 'wellington' },
  /** What the visitor told Phoebe: her own write, so it never makes the map call her again (core). */
  phoebe: { via: 'her check', agent: 'phoebe' },
  /** What the visitor said to Bridget. */
  bridget: { via: 'chat', agent: 'bridget' },
  /** The pin on the map: the visitor's own click in her tool. */
  pin: { via: 'tool', agent: 'bridget' },
  /** What the visitor told Calvin, or Violet. */
  calvin: { via: 'chat', agent: 'calvin' },
  violet: { via: 'chat', agent: 'violet' },
  /** Violet's screen, which the visitor sets. */
  violetTool: { via: 'tool', agent: 'violet' },
  /** The name and the place typed on the left rail, the Project Record's own form. */
  form: { via: 'record page' },
  /** A fact carried in with the visitor from the paid site's landing. */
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
export function useKeptRecord(visit: Visit, sheet: Sheet): Kept {
  const [log, setLog] = useState<ChangeLog>(emptyChangeLog);
  const [held, setHeld] = useState<ProjectRecord['ruling']>(undefined);
  const revision = revisionOf(log);

  /* The record as the visit and her worksheet say it now, with her ruling worked out afresh. */
  const fresh = useMemo(() => projectRecord({ visit, sheet, revision }), [visit, sheet, revision]);
  const facts = useMemo(() => projectRecord({ visit, sheet, revision, ruling: held }), [visit, sheet, revision, held]);

  const freshRef = useRef(fresh);
  freshRef.current = fresh;
  const logRef = useRef(log);
  logRef.current = log;
  const writerRef = useRef<Writer>(WRITERS.wellington);

  /* THE CHANGE LIST. Each time the record changes, the difference is written into the list under whoever wrote it: the writer the
     shell named when the visit moved, or her check when only her worksheet did. */
  const before = useRef<ProjectRecord | null>(null);
  const visitWas = useRef(visit);
  useEffect(() => {
    const earlier = before.current;
    before.current = facts;
    const moved = visitWas.current !== visit;
    visitWas.current = visit;
    if (earlier === null) return;
    const tracked = trackChanges(earlier, facts, moved ? writerRef.current : HER_CHECK, logRef.current);
    if (tracked.entries.length > 0) setLog(tracked.log);
  }, [facts, visit]);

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

  return { facts, log, revision, held, writer, ruled: hold };
}
