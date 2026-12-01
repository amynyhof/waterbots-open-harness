/**
 * The left rail — the visit's project, and the record Wellington's interview
 * populates.
 *
 * RESHAPED 4 Sep 2026, maintainer's ruling 3. The project context left the
 * desk's centre and became this: the project card, then one row per field —
 * what it does, what type, the stage, where it is, what it is called, in the
 * order the seats need them (ruled 5 Sep 2026; type and stage for "what kind"
 * from 24 Sep 2026, item A16) — each showing the value or a dash, and where
 * the value came from. The type row shows the standard's name, and its
 * one-line definition sits behind it on hover, the way the record's explainer
 * sits behind the (i). **A visitor who never chats
 * loses nothing**: name and place stay typeable here, quietly, and a typed
 * entry is never overwritten by what he heard.
 *
 * THE SHAPE is the production rail's, from the saved page the maintainer
 * brought in on 2 Sep 2026: a small eyebrow, a raised project card with a dot,
 * the name, and a state chip. The record rows beneath it take the desk
 * context card's own row anatomy — label, value, one-line caption — at the
 * rail's density.
 *
 * Chrome recedes, content rises (BRAND.md §2.3): the rail sits ON the frame,
 * flush and square, never as a card. The project card inside it rises one
 * plane to --card with the hairline §2.3 pairs with a white card.
 *
 * ON A PHONE IT IS A PANEL THAT SLIDES OVER THE PAGE from the left — the
 * maintainer's word of 29 Oct 2026 — opened from "Project" under the journey
 * bar, always at full width inside, and closed from its own top button or a
 * tap beside it. It no longer pushes the crew off the screen.
 */

import { useEffect, useRef, useState } from 'react';
import { SITE_LABEL, SITE_URL } from '../lib/site';
import { pathForInterest } from '../lib/pages';
import { typeWords as projectType } from '@waterbots/core/projectWords';
import { PROGRESS_WORDS } from '@waterbots/phoebe';
import { WATER_SUPPLY_TYPES, servedWords, type MapPin, type Provenance, type RailProgress, type RailTally, type VisitContext } from '../lib/visit';
import { RECORD_TITLES, locationWords, stageHint, stageWords } from '../lib/recordTitles';
import { EXPORT_BUTTON, siteExportMode } from '../lib/exportReport';
import { useExportMode } from '@waterbots/core/report';
import { SCOPE_NOTE, exportHint } from '@waterbots/core/consoleWords';

const COLLAPSED = 52;

/** Narrowed below this after landing, the rail collapses. The reader can still expand it. */
/* Under 1280 pixels the rail folds to its slim strip, and opens on tap (the shared console page, rule 19; it was 1180). */
const AUTO_COLLAPSE_BELOW = 1280;

/** The collapsed rail's title when the visit has not named its project. Not a value. */
const UNNAMED = 'Unnamed project';

/** The name box's light hint while it is empty (rule 37, 29 Nov 2026). */
const NAME_PLACEHOLDER = 'Type a name';

/** How long the record stays open, and its new line marked, after an agent adds or changes a fact (rule 38). */
const PEEK_MS = 4000;

/**
 * What sits under a row. Look pass, 8 Sep 2026: "from the conversation" and
 * "typed" are gone — a value is a value. The map pin keeps its line, because a
 * place the pin wrote is the basin's own name for itself and a visitor should
 * know it was not theirs.
 */
const PROVENANCE_LABEL: Record<Provenance, string> = {
  '': '',
  typed: '',
  chat: '',
  pin: 'from the map pin',
};

/** A fact the record needs that nobody has given yet (rule 56): a light line, so the person sees what is still to come. */
const NOT_GIVEN = 'not given yet';

/**
 * THE REPORT, under the project — the maintainer's word of 14 Nov 2026 (S21).
 * "Export screening report" shows once something is on the record. The save
 * door that sat in this rail moved to the right panel, under the crew, on
 * 21 Nov 2026 (src/components/SaveDoor.tsx).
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
  onTyped,
  report,
  tally = [],
  progress = { done: 0, of: 3, lines: [] },
  pin = null,
  phoebeStarted = false,
  phoebeWorking = false,
  onInterest,
  embedded = false,
}: {
  context: VisitContext;
  onTyped: (field: 'name' | 'place', value: string) => void;
  report: ReportDoor;
  /** Phoebe's progress, per funding path, in the rail and not the chat (rule 2). */
  tally?: RailTally[];
  /** The steps closed so far, and each closed step's line: Bridget's basin, each calculator's first figure (rule 40). */
  progress?: RailProgress;
  /** The basin pinned with Bridget, for the record's Location (rule 39). */
  pin?: MapPin | null;
  /** Phoebe has started, so the record folds away and her progress takes its place (rule 38). */
  phoebeStarted?: boolean;
  /** Phoebe has started and her part is not done: the progress reads "Eligibility progress" (rule 54). */
  phoebeWorking?: boolean;
  /** Opens the Register your interest form (16 Nov 2026). */
  onInterest?: () => void;
  /** Under 1280 pixels the rail is drawn inside the one menu (the shared console page, rule 26): open, full width, no toggle. */
  embedded?: boolean;
}) {
  /* OPEN ON LANDING, whatever the width — the maintainer's walk of 13 Nov
     2026: the record is the first thing a visitor should see filling. A
     later resize still follows the viewport until the reader chooses. */
  /* From family 4 (rule 19) it lands folded under 1280 pixels, in place of the 13 Nov 2026 rule that it opens whatever
     the width; the shared console page wins. */
  const [railOpen, setOpen] = useState(() => typeof window === 'undefined' || window.innerWidth >= AUTO_COLLAPSE_BELOW);
  /* A phone's panel always shows the whole record; shut, it is off the screen. */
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

  /* THE ORDER IS THE SEATS' — ruled 5 Sep 2026: what it does (Phoebe,
     Calvin), what type and the stage (Phoebe, Calvin), people served (a water
     supply project, ruling R4 of 27 Sep 2026, households kept as households),
     where it is (Phoebe, Bridget before any pin, Calvin). Wellington asks in
     this order. Only a row with a value shows (21 Nov 2026). */
  /* THE TITLES ARE THE SHARED ONES (rule 39, 29 Nov 2026), the same in the screening report (src/lib/recordTitles.ts).
     The name is the box above, so its title is the box's own label. */
  /* EVERY FACT THE RECORD NEEDS IS LISTED (rule 56, the walks of 30 Nov 2026), the empty ones as light "not given yet"
     lines, so the person watches it fill; this replaces the 21 Nov 2026 choice that only a fact with a value shows. People
     served is a fact the record needs for a water supply project only (ruling R4 of 27 Sep 2026), so it is listed there. */
  const rows: { label: string; value: string; hint?: string; provenance: Provenance }[] = [
    { label: RECORD_TITLES.does, value: context.does, provenance: context.provenance.does },
    { label: RECORD_TITLES.type, value: typeWords(context), hint: typeHint(context), provenance: context.provenance.type },
    { label: RECORD_TITLES.stage, value: stageWords(context.stage), hint: stageHint(context.stage), provenance: context.provenance.stage },
    ...(WATER_SUPPLY_TYPES.includes(context.type) || context.served
      ? [{ label: RECORD_TITLES.served, value: context.served ? servedWords(context.served) : '', provenance: context.provenance.served }]
      : []),
    { label: RECORD_TITLES.location, value: locationWords(context, pin), provenance: context.provenance.place },
  ];

  /* THE RECORD STAYS OPEN WHILE WELLINGTON GATHERS (rule 38, 29 Nov 2026), so the person watches it fill. When Phoebe
     starts it folds away, and her progress takes its place. When an agent adds or changes a fact, the record opens for a
     moment and the new line is marked. (This replaces the 21 Nov 2026 choice that it starts folded.) */
  const [recordOpen, setRecordOpen] = useState(true);
  useEffect(() => {
    if (phoebeStarted) setRecordOpen(false);
  }, [phoebeStarted]);
  const seen = useRef<Map<string, string> | null>(null);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
  const [peek, setPeek] = useState(false);
  const rowKey = rows.map((row) => `${row.label}=${row.value}`).join('|');
  useEffect(() => {
    const now = new Map(rows.map((row) => [row.label, row.value]));
    const before = seen.current;
    seen.current = now;
    /* The first draw marks nothing: nothing is new to the person yet. */
    if (before === null) return;
    /* Only a fact that now has a value is news: an empty line coming into the list is not. */
    const changed = [...now].filter(([label, value]) => value !== '' && before.get(label) !== value).map(([label]) => label);
    if (changed.length === 0) return;
    setFresh(new Set(changed));
    setPeek(true);
    const done = window.setTimeout(() => {
      setFresh(new Set());
      setPeek(false);
    }, PEEK_MS);
    return () => window.clearTimeout(done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowKey]);
  const recordShown = recordOpen || peek;

  /* THE NAME, ONCE GIVEN, IS PLAIN TEXT WITH A SMALL PENCIL (rule 55, the walks of 30 Nov 2026), not a typing box. The
     pencil opens the box to fix it; leaving the box, or Enter, shows the name as text again. Until a name is given the box
     shows, with "Type a name" as its light hint (rule 37). */
  const [editing, setEditing] = useState(false);
  const named = context.name.trim() !== '';
  return (
    <nav
      className={embedded ? 'wb-rail-embedded' : 'chrome'}
      aria-label="This visit"
      style={{
        /* As wide as the crew rail (the shared console page of 26 Nov 2026, rule 2); inside the menu, the menu's width. */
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
          {/* "PROJECT" ONCE, WITH THE PROJECT'S NAME AS THE HEADING (rule 37; the maintainer, 30 Nov 2026): the one
              word "Project" over the card, the name itself as the card's heading, then the record's facts under it. The
              small count and caret beside the name fold the facts away and open them again (rule 38); the explainer sits
              behind the (i). */}
          {/* "PROJECT RECORD" (rule 55, the walks of 30 Nov 2026), in place of "Project". */}
          <div className="eyebrow" style={{ margin: '0 0 10px', paddingLeft: 4 }}>
            Project record
          </div>

          {/* The project card. One card, one project — the visit's. */}
          <div
            style={{
              background: 'var(--card)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--r-md)',
              padding: '12px 14px 11px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <span
                aria-hidden
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 'var(--r-pill)',
                  background: 'var(--ink-4)',
                  flex: 'none',
                }}
              />
              {/* THE NAME SHOWS ONCE, HERE — look pass, 8 Sep 2026. The card
                  is where a visitor names the project, by typing or by telling
                  Wellington; the record below no longer repeats it.
                  FROM 21 NOV 2026, the maintainer's word, the input is a clear
                  place to type: a "Project name" label over a box, and
                  Wellington asks for the name in the chat. */}
              {/* THE PROJECT NAME IS EASY TO FIX (the shared console page of 26 Nov 2026, rule 10):
                  always a box, whoever gave the name. A name typed here is the visitor's own and is
                  never overwritten (src/lib/visit.ts). From rule 37 it has no visible label of its own:
                  the word above says "Project", the name is the card's heading, and the box's light hint says "Type a
                  name". */}
              {named && !editing ? (
                <>
                  <span id="wb-project-name" className="wb-rail-name wb-rail-name-text" aria-label={`${RECORD_TITLES.name}: ${context.name}`}>
                    {context.name}
                  </span>
                  <button
                    type="button"
                    className="wb-rail-pencil"
                    onClick={() => setEditing(true)}
                    aria-label="Fix the project's name"
                    title="Fix the name"
                  >
                    <PencilIcon />
                  </button>
                </>
              ) : (
                <input
                  id="wb-project-name"
                  className="wb-rail-name wb-rail-name-box wb-rail-name-heading"
                  type="text"
                  aria-label={RECORD_TITLES.name}
                  value={context.name}
                  onChange={(e) => onTyped('name', e.target.value)}
                  onFocus={() => setEditing(true)}
                  onBlur={() => setEditing(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur();
                  }}
                  autoFocus={editing}
                  placeholder={NAME_PLACEHOLDER}
                  maxLength={160}
                  style={{ flex: 1, minWidth: 0 }}
                />
              )}
              {/* THE FOLD ARROW OPENS AND FOLDS THE RECORD (rule 55). The count beside it and the (i) with its note went
                  with rule 55: every fact is listed now (rule 56), and the record says what it is in its label. */}
              <button
                type="button"
                className="wb-record-toggle"
                onClick={() => {
                  setPeek(false);
                  setRecordOpen(!recordShown);
                }}
                aria-expanded={recordShown}
                aria-controls="wb-record-facts"
                aria-label={recordShown ? 'Fold the project record' : 'Open the project record'}
                title={recordShown ? 'Fold the record' : 'Open the record'}
              >
                <RecordCaret open={recordShown} />
              </button>
            </div>
          </div>

          {/* THE RECORD'S FACTS, under the name: every one, the empty ones as light "not given yet" lines (rule 56). */}
          {recordShown && (
            <div id="wb-record-facts" style={{ marginTop: 6 }}>
              {rows.map((row, i) => <RecordRow key={row.label} {...row} fresh={fresh.has(row.label)} last={i === rows.length - 1} />)}
            </div>
          )}

          {/* THE RAIL'S ORDER IS THE SHARED ONE (shared console rule 18, NAV_RAIL.md, 29 Nov 2026): Collapse, the project
              and its record, then the progress of the current work, then Register your interest at the foot. From 30 Nov 2026 the Export
              button sits at the foot, just above Register your interest (below). */}
          {/* PROGRESS, IN THE RAIL (rule 2; rule 40, 29 Nov 2026): a small bar beside the word, for the steps closed so
              far, then the counts. Phoebe 0.3.0's tally, per funding path, in her own words; then each closed step's line:
              Bridget's basin, and each calculator's first figure as soon as it is worked out. */}
          {/* PROGRESS NAMES ITS STEP (rule 54, the walks of 30 Nov 2026): "Eligibility progress" while Phoebe works, then
              "Progress". From the moment she starts, every pathway she reads is listed, each in full words, "2 of 4
              criteria met" (rules 57 and 59), so her progress takes the folded record's place at once. */}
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
          fills and scrolls. Quiet: blue is for the one main next step. */}
      {open && report.show && (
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

      {/* THE SCOPE SENTENCE, out of the typing box (the shared console page, rule 27, 28 Nov 2026): what WaterBots
          covers today, core's SCOPE_NOTE (0.6.3), at the rail's foot from 1280 pixels. Under 1280 the menu shows it after the
          steps, as NAV_RAIL.md orders it (App.tsx), so the rail drawn in the menu leaves it out. The box keeps one quiet line
          (ScreenChat.tsx). */}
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

/** The type row's value: the standard's name, in core's one copy of the words. No class is shown: none is asked. */
function typeWords(context: VisitContext): string {
  return (context.type ? projectType(context.type) : undefined)?.name ?? '';
}

/** The one-line definition, behind the value on hover. */
function typeHint(context: VisitContext): string | undefined {
  return (context.type ? projectType(context.type) : undefined)?.plain;
}

/**
 * One row of the record. A value once known, a dash until then, and the
 * source in a small caption. A hint, where the row has one, is the
 * definition behind the value, shown on hover. Name and place carry a quiet input so a visitor
 * who never chats can still say them; the input shows only when the field is
 * blank or was typed, so a value from the conversation reads as a value.
 */
function RecordRow({
  label,
  value,
  hint,
  provenance,
  editable,
  fresh = false,
  last,
}: {
  label: string;
  value: string;
  hint?: string;
  provenance: Provenance;
  editable?: { value: string; onChange: (v: string) => void; placeholder: string };
  /** An agent has just added or changed this fact: the line is marked for a moment (rule 38). */
  fresh?: boolean;
  last?: boolean;
}) {
  const showInput = editable !== undefined && (provenance === '' || provenance === 'typed');
  return (
    <div className={fresh ? 'wb-record-row is-fresh' : 'wb-record-row'} style={{ padding: '8px 4px', borderBottom: last ? 0 : '1px solid var(--line)' }}>
      <div
        className="t-mono"
        style={{ fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-4)' }}
      >
        {label}
      </div>
      {showInput ? (
        <input
          className="wb-rail-input"
          type="text"
          value={editable!.value}
          onChange={(e) => editable!.onChange(e.target.value)}
          placeholder={editable!.placeholder}
          aria-label={label}
          maxLength={160}
        />
      ) : (
        <div
          title={value ? hint : undefined}
          className={value ? undefined : 'wb-record-empty'}
          style={{
            fontSize: 12.5,
            lineHeight: 1.45,
            marginTop: 3,
            color: value ? 'var(--ink)' : 'var(--ink-3)',
            overflowWrap: 'anywhere',
          }}
        >
          {value || NOT_GIVEN}
        </div>
      )}
      {PROVENANCE_LABEL[provenance] !== '' && (
        <div className="t-caption" style={{ fontSize: 9.5, marginTop: 2, color: 'var(--ink-4)' }}>
          {PROVENANCE_LABEL[provenance]}
        </div>
      )}
    </div>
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

/** The small pencil beside a given name, which opens the box to fix it (rule 55). In the text's own colour. */
function PencilIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden style={{ flex: 'none' }}>
      <path d="M10.5 3 13 5.5 6 12.5H3.5V10L10.5 3Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="m9 4.5 2.5 2.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/** The record's caret: pointing down when open, right when collapsed. */
function RecordCaret({ open }: { open: boolean }) {
  return (
    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden style={{ flex: 'none', transform: open ? 'rotate(-90deg)' : 'rotate(180deg)', transition: `transform var(--dur) var(--ease)` }}>
      <path d="M10 3.5 5.5 8l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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
