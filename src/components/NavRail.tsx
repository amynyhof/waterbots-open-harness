/**
 * The left rail — the visit's journey, drawn by the open core, and nothing else (one console, round 2, 14 Dec 2026).
 *
 * THE JOURNEY IS CORE'S (`JourneyRail`): "‹ Main site", the project's name (core's words when it has none, `projectName`), "Project
 * record", then the six phases with what the installed packages bring (src/lib/journey.ts). A phase's row opens its first item by itself,
 * and an item's click comes back with the item and the agent that brought it (B C5), so the site keeps no click rule of its own.
 *
 * THE RAIL HAS NO FOOT (Q1 and Q3 of 12 Dec): Export is in the top bar once something is on the record, Register your interest is the bar's
 * fourth link, and "Sign up to manage projects" and the scope sentence are gone.
 */

import { JourneyRail } from '@waterbots/core/JourneyRail';
import type { PhaseId, RailItem, Shelf } from '@waterbots/core/journey';
import type { ProjectRecord } from '@waterbots/core/record';
import type { ChangeLog } from '@waterbots/core/changes';
import { projectName } from '@waterbots/core/consoleWords';
import { BRINGS } from '../lib/journey';
import { READ_HERE } from '../lib/projectRecord';

/** The back link's words on the free screening (new look, rule 10 and the maintainer's answer of 3 Dec): it opens the front page. */
const MAIN_SITE = 'Main site';

/** What the journey needs from the shell: core's inputs, and the clicks that come back (rules B3 to B5). */
export interface JourneyInputs {
  record: ProjectRecord;
  /** The current phase, or none where no phase is current. */
  current: PhaseId | null;
  /** The item open in the centre: an item's id, the record's, or none. */
  openItem: string | undefined;
  /** The change list: while her check is due again the rail shows no calculator and says the eligibility check comes first. */
  changes: ChangeLog;
  /** "‹ Main site": this site has no list of projects, so it opens the front page, in a new tab so the visit stays (B4). */
  onHome: () => void;
  /** "Project home": the team lead's own screen, the first stop, marked while the person is there (core F4.27). */
  projectHome: { onClick: () => void; open: boolean; portrait?: string; name: string };
  /** "Project record": opens the record in the centre (B5). */
  onRecord: () => void;
  /** An item: opens in the centre (B3), from the agent core says brought it. */
  onOpen: (itemId: string, shelf: Shelf, item: RailItem) => void;
}

export default function NavRail({ journey }: { journey: JourneyInputs }) {
  return (
    <JourneyRail
      record={journey.record}
      current={journey.current}
      openItem={journey.openItem}
      options={{ door: 'free-site', brings: BRINGS, changes: journey.changes, reads: READ_HERE }}
      projectName={projectName(journey.record.facts.name)}
      homeLabel={MAIN_SITE}
      onHome={journey.onHome}
      onRecord={journey.onRecord}
      projectHome={journey.projectHome}
      onOpen={journey.onOpen}
    />
  );
}
