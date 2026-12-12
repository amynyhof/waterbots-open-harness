/**
 * The left rail — the visit's journey, drawn by the open core.
 *
 * THE JOURNEY IS CORE'S (core 0.7.1, `JourneyRail`, the new look of 3 Dec 2026, rules 2, 4, 9 and 10). Its head says "‹ Main site"
 * and the PROJECT tag, then the project's name, then "Project record" (core's word, which opens the record in the centre). Under it,
 * the six phases in small capitals (core 0.7.5 draws no label above them, and none here). Every phase starts folded except the current
 * one, which starts open, says "YOU ARE HERE" and opens itself when it becomes current; where no phase is current (the team lead's
 * screen) none does. The open item sits on a white pill. The three later phases
 * read "after sign-up" and hold nothing here, so they are plain rows and stay closed.
 *
 * THE RAIL FILLS FROM THE PACKAGES (rule 9, src/lib/journey.ts): this site passes core what the installed agents bring
 * (`gatherBrings`), `door: "free-site"` and `list: "workspace"`, and draws only what comes back. It keeps no list of its own and
 * puts no state line on an item: the count of criteria met sits on the eligibility check's own card (rule 10).
 *
 * What goes in core's foot, which stays at the bottom, is what is not the journey: the Export button, the three menu links
 * (Consulting, Open Source, Agent Commons), Register your interest, the scope sentence, and "Sign up to manage projects" in the
 * place where the paid site says "Manage". The project record is drawn once, in the centre (B5), never here too.
 *
 * THE RAIL IS FIXED, AT ONE WIDTH, FROM 1280 PIXELS (core 0.7.3: the shell owns every width, and "the left rail is fixed"). The fold under
 * 1440 pixels that this site had from 2 Dec 2026 is gone with it. UNDER 1280 IT IS A PANEL THAT SLIDES OVER THE PAGE from the left,
 * at full width inside.
 */

import type { MouseEvent } from 'react';
import { JourneyRail } from '@waterbots/core/JourneyRail';
import { firstItem, railView, type PhaseId, type Shelf } from '@waterbots/core/journey';
import type { ProjectRecord } from '@waterbots/core/record';
import { MENU_LINKS, MENU_SIGN_UP, linkTo, type MenuLink } from '../lib/site';
import { pathForInterest, type Page } from '../lib/pages';
import { BRINGS } from '../lib/journey';
import type { ChangeLog } from '@waterbots/core/changes';
import { EXPORT_BUTTON, siteExportMode } from '../lib/exportReport';
import { useExportMode } from '@waterbots/core/report';
import { SCOPE_NOTE, exportHint } from '@waterbots/core/consoleWords';

/** The rail's title when the visit has not named its project. Not a value. */
const UNNAMED = 'Untitled';

/** The back link's words on the free screening (new look, rule 10 and the maintainer's answer of 3 Dec): it opens the front page. */
const MAIN_SITE = 'Main site';

/**
 * THE REPORT, under the journey — the maintainer's word of 14 Nov 2026 (S21).
 * "Export screening report" shows once something is on the record.
 */
export interface ReportDoor {
  /** Something is on the record, so there is a project to report. */
  show: boolean;
  /** Opens the print dialog on the screening report (S21). */
  onExport: () => void;
  /** What the site said when no print window opened (rule 13); empty otherwise. */
  said?: string;
  onDismiss?: () => void;
}

/** What the journey needs from the shell: core's inputs, and the clicks that come back (rules B3 to B5). */
export interface JourneyInputs {
  record: ProjectRecord;
  /** The current phase: open, and it says "YOU ARE HERE". */
  current: PhaseId;
  /** The item open in the centre: an item's id, the record's, or none (the map has no item). */
  openItem: string | undefined;
  /** The project's name, as the record holds it. */
  name: string;
  /** The change list (core 0.8.2): while her check is due again the rail shows no calculator and says the eligibility check comes first. */
  changes: ChangeLog;
  /** "‹ Main site": this site has no list of projects, so it opens the front page, in a new tab so the visit stays (B4). */
  onHome: () => void;
  /** "Project record": opens the record in the centre (B5). */
  onRecord: () => void;
  /** An item: opens in the centre (B3). */
  onOpen: (item: string, shelf: Shelf) => void;
}

export default function NavRail({
  journey,
  report,
  onInterest,
  onPage,
  embedded = false,
}: {
  journey: JourneyInputs;
  report: ReportDoor;
  /** Opens the Register your interest form (16 Nov 2026). */
  onInterest?: () => void;
  /** Moves to one of this site's own pages without losing the visit (the Agent Commons, Open Source). */
  onPage: (page: Page) => void;
  /** Under 1280 pixels the rail is drawn inside the one menu: open, full width, no toggle. */
  embedded?: boolean;
}) {
  const name = journey.name.trim() || UNNAMED;

  /* Rule 22, core 0.6.1: the line says what Export will do here, the print window or the report's own tab, in core's words. */
  const exportHow = exportHint(useExportMode(siteExportMode()));

  /* A link to one of this site's own two pages opens in place, so a visit is not lost; a modified click keeps the browser's own. */
  const goTo = (link: MenuLink) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!link.page || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onPage(link.page);
  };

  /* THE FOOT (core's slot, at the bottom): what is not the journey. */
  const foot = (
    <div className="wb-rail-foot">
      {report.show && (
        <div className="wb-rail-export">
          <button type="button" className="wb-report-button" onClick={report.onExport}>
            {EXPORT_BUTTON}
          </button>
          <p className="wb-report-how">{exportHow}</p>
          {report.said && (
            <p className="wb-report-said" role="status">
              {report.said}{' '}
              <button type="button" className="wb-link-button" onClick={report.onDismiss}>
                Close
              </button>
            </p>
          )}
        </div>
      )}
      <nav className="wb-rail-links" aria-label="WaterBots">
        {MENU_LINKS.map((link) => (
          <a key={link.label} className="wb-rail-menu-link" href={linkTo(link.href)} onClick={goTo(link)}>
            {link.label}
          </a>
        ))}
        {onInterest && (
          <a
            className="wb-rail-menu-link"
            href={linkTo(pathForInterest())}
            onClick={(e) => {
              if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              onInterest();
            }}
          >
            Register your interest
          </a>
        )}
      </nav>
      {/* THE SCOPE SENTENCE (rule 27, 28 Nov 2026): what WaterBots covers today, core's SCOPE_NOTE. */}
      <p className="t-caption wb-rail-scope">{SCOPE_NOTE}</p>
      {/* In the place of "Manage" (the maintainer, 3 Dec 2026): a person who is not signed in has nothing to manage. */}
      <a className="wb-rail-signup" href={linkTo(MENU_SIGN_UP.href)}>
        Sign up to manage projects
      </a>
    </div>
  );

  /* A PHASE'S FIRST REAL ITEM OPENS IN THE CENTRE BY ITSELF (the maintainer, 4 Dec 2026), so no phase opens on a blank centre: when the
     person opens a phase, core says which item is first (`firstItem`) and the site opens it. A phase with nothing real in it says
     "coming soon" and opens nothing. Core folds a phase by itself, so the click on its row is where the site hears of it. */
  const openFirst = (event: MouseEvent<HTMLDivElement>) => {
    const row = (event.target as Element).closest('summary');
    const fold = row?.parentElement;
    if (!(fold instanceof HTMLDetailsElement) || fold.open) return;
    const phase = fold.dataset.phase as PhaseId | undefined;
    if (phase === undefined) return;
    const item = firstItem(railView(journey.record, journey.current, { door: 'free-site', brings: BRINGS, changes: journey.changes }), { phase });
    if (item !== null) journey.onOpen(item.id, item.shelf);
  };

  return (
    <div className={embedded ? 'wb-rail-embedded' : undefined} onClick={openFirst}>
      {/* CORE'S RAIL (rules 2, 4, 9, 10): the head, "Project record", then the six phases with what the packages bring. */}
      <JourneyRail
        record={journey.record}
        current={journey.current}
        openItem={journey.openItem}
        options={{ door: 'free-site', brings: BRINGS, changes: journey.changes }}
        projectName={name}
        homeLabel={MAIN_SITE}
        onHome={journey.onHome}
        onRecord={journey.onRecord}
        onOpen={journey.onOpen}
        foot={foot}
      />
    </div>
  );
}
