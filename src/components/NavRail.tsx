/**
 * The left rail — the visit's journey, as far as this site has one.
 *
 * THE PROJECT RECORD LEFT IT ON 2 Dec 2026 (the shared console page, rules B3 and B5): the record is what the agents need
 * to do any work, not a step, so it is drawn in the centre (src/components/ProjectRecord.tsx) and never here as well. The
 * rail keeps the project's name as plain text, and one line under it that opens the record in the centre. Until the open
 * core's journey rail replaces this one, the rest is as it was: the progress of the current work, the Export button, the
 * Register your interest link, the scope sentence and the link to the main site.
 *
 * Chrome recedes, content rises (BRAND.md §2.3): the rail sits ON the frame, flush and square, never as a card.
 *
 * UNDER 1440 PIXELS IT FOLDS TO ITS SLIM STRIP (the maintainer's answer of 2 Dec 2026, from the measure of the centre at
 * 1280 pixels, in the pull request), so the centre keeps room beside the chat; it opens on tap. UNDER 1280 IT IS A PANEL
 * THAT SLIDES OVER THE PAGE from the left — the maintainer's word of 29 Oct 2026 — at full width inside, closed from its
 * own top button or a tap beside it.
 */

import { useEffect, useState } from 'react';
import { SITE_LABEL, SITE_URL } from '../lib/site';
import { pathForInterest } from '../lib/pages';
import { PROGRESS_WORDS } from '@waterbots/phoebe';
import type { RailProgress, RailTally, VisitContext } from '../lib/visit';
import { RECORD_TITLES } from '../lib/recordTitles';
import { EXPORT_BUTTON, siteExportMode } from '../lib/exportReport';
import { useExportMode } from '@waterbots/core/report';
import { SCOPE_NOTE, exportHint } from '@waterbots/core/consoleWords';

const COLLAPSED = 52;

/** Narrowed below this after landing, the rail collapses. The reader can still expand it. */
/* Under 1440 pixels the rail folds to its slim strip, and opens on tap (the maintainer, 2 Dec 2026: the centre was about
   520 pixels at 1280 with both rails open, under the 640 that a tool and its tabs need). Under 1280 it is the menu's panel. */
const AUTO_COLLAPSE_BELOW = 1440;

/** The collapsed rail's title when the visit has not named its project. Not a value. */
const UNNAMED = 'Unnamed project';

/**
 * THE REPORT, under the project — the maintainer's word of 14 Nov 2026 (S21).
 * "Export screening report" shows once something is on the record. The save
 * door that sat in this rail moved to the site menu on 21 Nov 2026
 * (src/components/SiteMenu.tsx).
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

export default function NavRail({
  context,
  report,
  tally = [],
  progress = { done: 0, of: 3, lines: [] },
  phoebeWorking = false,
  recordInView = false,
  onOpenRecord,
  onInterest,
  embedded = false,
}: {
  context: VisitContext;
  report: ReportDoor;
  /** Phoebe's progress, per funding path, in the rail and not the chat (rule 2). */
  tally?: RailTally[];
  /** The steps closed so far, and each closed step's line: Bridget's basin, each calculator's first figure (rule 40). */
  progress?: RailProgress;
  /** Phoebe has started and her part is not done: the progress reads "Eligibility progress" (rule 54). */
  phoebeWorking?: boolean;
  /** The project record is what the centre shows now: its line in the rail is marked. */
  recordInView?: boolean;
  /** Opens the project record in the centre (rule B5). */
  onOpenRecord: () => void;
  /** Opens the Register your interest form (16 Nov 2026). */
  onInterest?: () => void;
  /** Under 1280 pixels the rail is drawn inside the one menu: open, full width, no toggle. */
  embedded?: boolean;
}) {
  /* OPEN ON LANDING from 1440 pixels, folded under it, and a later resize follows the viewport until the reader chooses
     (the maintainer's walk of 13 Nov 2026, and rule 19 of the shared console page; 1440 from 2 Dec 2026). */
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

  const name = context.name.trim() || UNNAMED;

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

  return (
    <nav
      className={embedded ? 'wb-rail-embedded' : 'chrome'}
      aria-label="This visit"
      style={{
        /* As wide as the chat's rail (the shared console page of 26 Nov 2026, rule 2); inside the menu, the menu's width. */
        width: embedded ? 'auto' : open ? 'var(--chat-rail)' : COLLAPSED,
        flex: 'none',
        display: 'flex',
        flexDirection: 'column',
        borderRight: embedded ? 0 : '1px solid var(--line)',
        borderBottom: 0,
        transition: `width var(--dur) var(--ease)`,
        overflow: embedded ? 'visible' : 'hidden',
      }}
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
        <div style={{ padding: '14px 12px 0', overflowY: 'auto', overflowX: 'hidden', minHeight: 0 }}>
          {/* THE PROJECT'S NAME, as plain text, and under it the one line that opens the record in the centre (rules B3 and
              B5, 2 Dec 2026). The name is typed in the record, never here. */}
          <div className="wb-rail-project">
            <span id="wb-project-name" className="wb-rail-name wb-rail-name-text" aria-label={`${RECORD_TITLES.name}: ${name}`}>
              {name}
            </span>
            <button
              type="button"
              className={recordInView ? 'wb-rail-record-link is-selected' : 'wb-rail-record-link'}
              aria-current={recordInView ? 'page' : undefined}
              onClick={onOpenRecord}
            >
              Project record
            </button>
          </div>

          {/* PROGRESS, IN THE RAIL (rule 2; rule 40, 29 Nov 2026): a small bar beside the word, for the steps closed so
              far, then the counts. Phoebe 0.3.0's tally, per funding path, in her own words; then each closed step's line:
              Bridget's basin, and each calculator's first figure as soon as it is worked out. */}
          {/* PROGRESS NAMES ITS STEP (rule 54, the walks of 30 Nov 2026): "Eligibility progress" while Phoebe works, then
              "Progress". From the moment she starts, every pathway she reads is listed, each in full words, "2 of 4
              criteria met" (rules 57 and 59). */}
          {/* FROM PHOEBE 0.5.0 (1 Dec 2026) her progress is her package's: the heading's words (`PROGRESS_WORDS`), each path's
              line and each criterion by name, marked met, open or not met. Drawn here in the rail's own type, not her
              component's, whose 13-pixel text is under rule 21's floor. */}
          {(tally.length > 0 || progress.done > 0 || progress.lines.length > 0) && (
            <div className="wb-rail-tally" aria-label={phoebeWorking ? PROGRESS_WORDS.heading : 'Progress'}>
              <div className="wb-rail-progress-head">
                <span className="eyebrow">{phoebeWorking ? PROGRESS_WORDS.heading : 'Progress'}</span>
                <span
                  className="wb-rail-progress-bar"
                  role="progressbar"
                  aria-label={`${progress.done} of ${progress.of} steps`}
                  aria-valuemin={0}
                  aria-valuemax={progress.of}
                  aria-valuenow={progress.done}
                >
                  <span style={{ width: `${progress.of === 0 ? 0 : (100 * progress.done) / progress.of}%` }} />
                </span>
              </div>
              {tally.map((t) => (
                <div key={t.pack} className="wb-rail-tally-path">
                  <div className="wb-rail-tally-name">{t.name}</div>
                  <div className="wb-rail-tally-states">{t.closed ?? t.line}</div>
                  {!t.closed && (
                    <ul className="wb-rail-criteria" aria-label={`${t.name}: the criteria`}>
                      {t.criteria.map((c) => (
                        <li key={c.id} className={`wb-rail-criterion is-${c.mark}`}>
                          {c.name}: <span className="wb-rail-criterion-mark">{c.markWords}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              {progress.lines.map((line) => (
                <div key={line} className="wb-rail-tally-path">
                  <div className="wb-rail-tally-row">
                    <span>{line}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div
          title={name}
          aria-label={name}
          style={{ display: 'grid', placeItems: 'center', padding: '16px 0' }}
        >
          <span
            aria-hidden
            style={{
              width: 7,
              height: 7,
              borderRadius: 'var(--r-pill)',
              background: 'var(--ink-4)',
            }}
          />
        </div>
      )}

      <div style={{ flex: 1 }} />

      {/* S21, THE EXPORT AT THE RAIL'S FOOT (the maintainer's walk of 30 Nov 2026): "Export report (PDF)" and its note sit
          at the bottom of the rail, just above Register your interest, so they stay in one place while the record above
          fills and scrolls. Quiet: blue is for the one main next step. Folded, the strip keeps the button as an icon. */}
      {open && report.show && (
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
      {!open && report.show && (
        <button type="button" className="wb-rail-export-icon" onClick={exportNow} title={EXPORT_BUTTON} aria-label={EXPORT_BUTTON}>
          <ExportIcon />
        </button>
      )}

      {/* REGISTER YOUR INTEREST — pinned to the foot of the rail, just above
          waterbots.ai and below everything else, the maintainer's word of
          16 Nov 2026 on #175. It stands out a little as BRAND.md §7's tinted
          panel in Tide (a light fill, a keyline, Tide text, a small icon) and
          is never a solid blue fill, so one blue button holds
          (src/lib/blue.ts). The record above scrolls; this stays put. With the
          rail collapsed it is the icon alone, as waterbots.ai is. */}
      {onInterest && (
        <a
          className={open ? 'wb-interest-cta' : 'wb-interest-cta is-collapsed'}
          href={pathForInterest()}
          title={open ? undefined : 'Register your interest'}
          aria-label={open ? undefined : 'Register your interest'}
          onClick={(e) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            onInterest();
          }}
        >
          <InterestIcon />
          {open && 'Register your interest'}
        </a>
      )}

      {/* THE SCOPE SENTENCE, out of the typing box (the shared console page, rule 27, 28 Nov 2026): what WaterBots covers
          today, core's SCOPE_NOTE (0.6.3), at the rail's foot from 1280 pixels. Under 1280 the menu shows it after the
          steps, as NAV_RAIL.md orders it (App.tsx), so the rail drawn in the menu leaves it out. The box keeps one quiet
          line (ScreenChat.tsx). */}
      {open && !embedded && <p className="t-caption wb-rail-scope">{SCOPE_NOTE}</p>}

      {/* The production site this console is linked from, and where saving
          happens. The reverse link is the marketing site's to make. BETA
          beside it, from 21 Nov 2026 — the maintainer's word: the one place
          the site says it is early, in place of the line under the menu. */}
      <a
        className="wb-rail-link"
        href={SITE_URL}
        target="_blank"
        rel="noopener noreferrer"
        title={open ? undefined : SITE_LABEL}
        style={{ justifyContent: open ? 'flex-start' : 'center' }}
      >
        <ExternalIcon />
        {open && <span>{SITE_LABEL}</span>}
      </a>
    </nav>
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

/** A small envelope, in the link's own colour. */
export function InterestIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden style={{ flex: 'none' }}>
      <rect x="2" y="3.5" width="12" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="m2.5 4.5 5.5 4 5.5-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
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
      <path
        d="M10 3.5 5.5 8l4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
