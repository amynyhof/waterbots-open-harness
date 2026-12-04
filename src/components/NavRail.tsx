/**
 * The left rail — the visit's journey, drawn by the open core.
 *
 * THE JOURNEY IS CORE'S (core 0.7.1, `JourneyRail`, the new look of 3 Dec 2026, rules 2, 4, 9 and 10). Its head says "‹ Main site"
 * and the PROJECT tag, then the project's name, then "Project record" (core's word, which opens the record in the centre). Under it,
 * a small label, "Your journey, phase by phase", and the six phases in small capitals. The current phase is open and says "YOU ARE
 * HERE"; where no phase is current (the team lead's screen) none does. The open item sits on a white pill. The three later phases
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
 * UNDER 1440 PIXELS IT FOLDS TO ITS SLIM STRIP (the maintainer's answer of 2 Dec 2026, kept on 3 Dec), so the centre keeps room;
 * it opens on tap. UNDER 1280 IT IS A PANEL THAT SLIDES OVER THE PAGE from the left, at full width inside.
 */

import { useEffect, useState, type MouseEvent } from 'react';
import { JourneyRail } from '@waterbots/core/JourneyRail';
import type { PhaseId } from '@waterbots/core/journey';
import type { ProjectRecord } from '@waterbots/core/record';
import { MENU_LINKS, MENU_SIGN_UP, SITE_URL, linkTo, type MenuLink } from '../lib/site';
import { pathForInterest, type Page } from '../lib/pages';
import { BRINGS } from '../lib/journey';
import { EXPORT_BUTTON, siteExportMode } from '../lib/exportReport';
import { useExportMode } from '@waterbots/core/report';
import { SCOPE_NOTE, exportHint } from '@waterbots/core/consoleWords';

const COLLAPSED = 52;

/* Under 1440 pixels the rail folds to its slim strip, and opens on tap (the maintainer, 2 Dec 2026: the centre was about
   520 pixels at 1280 with both rails open). Under 1280 it is the menu's panel. */
const AUTO_COLLAPSE_BELOW = 1440;

/** The rail's title when the visit has not named its project. Not a value. */
const UNNAMED = 'Unnamed project';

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
  /** The current phase, or null where none is current (the team lead's screen). */
  current: PhaseId | null;
  /** The item open in the centre: an item's id, the record's, or none (the map has no item). */
  openItem: string | undefined;
  /** The project's name, as the record holds it. */
  name: string;
  /** "‹ Main site": this site has no list of projects, so it opens the front page, in a new tab so the visit stays (B4). */
  onHome: () => void;
  /** "Project record": opens the record in the centre (B5). */
  onRecord: () => void;
  /** An item: opens in the centre (B3). */
  onOpen: (item: string) => void;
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
  /* OPEN ON LANDING from 1440 pixels, folded under it, and a later resize follows the viewport until the reader chooses. */
  const [railOpen, setOpen] = useState(() => typeof window === 'undefined' || window.innerWidth >= AUTO_COLLAPSE_BELOW);
  /* A phone's panel always shows the whole rail; shut, it is off the screen. */
  const open = embedded ? true : railOpen;

  /* Only follows the viewport until the reader expresses a preference. */
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (touched) return;
    const onResize = () => setOpen(window.innerWidth >= AUTO_COLLAPSE_BELOW);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [touched]);

  const name = journey.name.trim() || UNNAMED;

  /* Rule 22, core 0.6.1: the line says what Export will do here, the print window or the report's own tab, in core's words. */
  const exportHow = exportHint(useExportMode(siteExportMode()));

  /* The Export button shows whenever the rail or its menu is on screen, folded or not (the maintainer, 2 Dec 2026). From the
     folded strip it opens the rail as well, so a line saying that no print window opened is never out of sight. */
  const exportNow = () => {
    report.onExport();
    if (!open) {
      setTouched(true);
      setOpen(true);
    }
  };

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
          <button type="button" className="wb-report-button" onClick={exportNow}>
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

  return (
    <div
      className={embedded ? 'wb-rail-embedded' : 'wb-left-rail'}
      style={{ width: embedded ? 'auto' : open ? 'var(--wb-left-rail, 316px)' : COLLAPSED }}
    >
      {embedded ? null : (
        <button
          className="wb-rail-toggle"
          onClick={() => {
            setTouched(true);
            setOpen((v) => !v);
          }}
          aria-expanded={open}
          aria-label={open ? 'Collapse the project rail' : 'Expand the project rail'}
          title={open ? 'Collapse' : 'Expand'}
        >
          <Chevron open={open} />
          {open && <span className="t-caption">Collapse</span>}
        </button>
      )}

      {open ? (
        <div className="wb-journey-rail">
          {/* CORE'S RAIL (rules 2, 4, 9, 10): the head, "Project record", then the six phases with what the packages bring. */}
          <JourneyRail
            record={journey.record}
            current={journey.current}
            openItem={journey.openItem}
            options={{ door: 'free-site', list: 'workspace', brings: BRINGS }}
            projectName={name}
            homeLabel={MAIN_SITE}
            onHome={journey.onHome}
            onRecord={journey.onRecord}
            onOpen={journey.onOpen}
            foot={foot}
          />
        </div>
      ) : (
        <div className="wb-rail-strip">
          <span aria-hidden className="wb-rail-strip-dot" title={name} />
          {report.show && (
            <button type="button" className="wb-rail-export-icon" onClick={exportNow} title={EXPORT_BUTTON} aria-label={EXPORT_BUTTON}>
              <ExportIcon />
            </button>
          )}
          <a className="wb-rail-link" href={linkTo(SITE_URL)} target="_blank" rel="noopener noreferrer" title="Main site">
            <ExternalIcon />
          </a>
        </div>
      )}
    </div>
  );
}

/** A small page with an arrow out, in the button's own colour: Export, on the folded strip. */
function ExportIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden style={{ flex: 'none' }}>
      <path d="M4.5 2.5h5l3 3v8h-8v-11Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9.5 2.5v3h3M8.5 12V8m0 0L7 9.5M8.5 8 10 9.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden style={{ flex: 'none' }}>
      <path
        d="M6.5 3.5H3.5v9h9v-3M9.5 3.5h3v3M12.5 3.5 7 9"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      style={{
        transform: open ? 'rotate(0deg)' : 'rotate(180deg)',
        transition: `transform var(--dur) var(--ease)`,
        flex: 'none',
      }}
    >
      <path d="M10 3.5 5.5 8l4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
