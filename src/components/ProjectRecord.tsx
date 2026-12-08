/**
 * The project record — in the centre, where the work is.
 *
 * MOVED OUT OF THE LEFT RAIL, 2 Dec 2026 (the shared console page, rules B3 and B5, and its open question O1): the record
 * is what the agents need to do any work, not a step of the journey, so the rail no longer draws it. While the team lead
 * gathers the first facts it is what the centre shows, and the person watches it fill beside his chat in the right rail.
 * The rail keeps one line that opens it again (src/components/NavRail.tsx). FROM 3 DEC 2026 (the new look, rule 8) the team lead is the
 * hero in the centre and the record opens in his place from "Project record" in the rail, with a plain way back to him
 * (src/components/Desk.tsx); it is drawn in core's centre frame.
 *
 * Its rows, titles, "not given yet" lines and the brief highlight are the rail's, carried over as they were, and drawn from 4 Dec 2026
 * one line to a fact, in two columns on a wide screen, with the help hidden until asked for:
 *
 * THE ORDER IS THE SEATS' — ruled 5 Sep 2026: what it does (Phoebe, Calvin), what type and the stage (Phoebe, Calvin),
 * people served (a water supply project, ruling R4 of 27 Sep 2026, households kept as households), where it is (Phoebe,
 * Bridget before any pin, Calvin). Wellington asks in this order. **A visitor who never chats loses nothing**: the name
 * stays typeable here, and a typed entry is never overwritten by what he heard.
 *
 * THE TITLES ARE THE SHARED ONES (rule 39, 29 Nov 2026), the same in the screening report (src/lib/recordTitles.ts). EVERY
 * FACT THE RECORD NEEDS IS LISTED (rule 56, the walks of 30 Nov 2026), the empty ones as light "not given yet" lines, so
 * the person watches it fill. WHEN AN AGENT ADDS OR CHANGES A FACT (rule 38) its line is marked for a moment.
 *
 * THE NAME, ONCE GIVEN, IS PLAIN TEXT WITH A SMALL PENCIL (rule 55): the pencil opens the box to fix it; leaving the box,
 * or Enter, shows the name as text again. Until a name is given the box shows, with "Type a name" as its light hint
 * (rule 37). The project card is one card, one project — the visit's.
 */

import { useEffect, useRef, useState } from 'react';
import { typeWords as projectType } from '@waterbots/core/projectWords';
import { FACT_NAMES } from '@waterbots/core/factNames';
import { WATER_SUPPLY_TYPES, servedWords, type MapPin, type Provenance, type VisitContext } from '../lib/visit';
import { RECORD_TITLES, locationWords, stageHint, stageWords } from '../lib/recordTitles';

/** The name box's light hint while it is empty (rule 37, 29 Nov 2026). */
const NAME_PLACEHOLDER = 'Type a name';

/** How long a new line stays marked after an agent adds or changes a fact (rule 38). */
const MARK_MS = 4000;

/**
 * What sits under a row. Look pass, 8 Sep 2026: "from the conversation" and "typed" are gone — a value is a value. The map
 * pin keeps its line, because a place the pin wrote is the basin's own name for itself and a visitor should know it was
 * not theirs.
 */
const PROVENANCE_LABEL: Record<Provenance, string> = {
  '': '',
  typed: '',
  chat: '',
  pin: 'from the map pin',
};

/** A fact the record needs that nobody has given yet (rule 56): a light line, so the person sees what is still to come. */
const NOT_GIVEN = 'not given yet';

/** The start date's title, in core's own words for the fact (core 0.8.3). */
const STARTED_TITLE = FACT_NAMES.startDate.charAt(0).toUpperCase() + FACT_NAMES.startDate.slice(1);

export default function ProjectRecord({
  context,
  onTyped,
  pin = null,
}: {
  context: VisitContext;
  onTyped: (field: 'name' | 'place', value: string) => void;
  /** The basin pinned with Bridget, for the record's Location (rule 39). */
  pin?: MapPin | null;
}) {
  const rows: { label: string; value: string; hint?: string; provenance: Provenance }[] = [
    { label: RECORD_TITLES.does, value: context.does, provenance: context.provenance.does },
    { label: RECORD_TITLES.type, value: typeWords(context), hint: typeHint(context), provenance: context.provenance.type },
    { label: RECORD_TITLES.stage, value: stageWords(context.stage), hint: stageHint(context.stage), provenance: context.provenance.stage },
    ...(context.startDate || context.stage === 'running'
      ? [{ label: STARTED_TITLE, value: context.startDate?.value ?? '', provenance: context.provenance.stage }]
      : []),
    ...(WATER_SUPPLY_TYPES.includes(context.type) || context.served
      ? [{ label: RECORD_TITLES.served, value: context.served ? servedWords(context.served) : '', provenance: context.provenance.served }]
      : []),
    { label: RECORD_TITLES.location, value: locationWords(context, pin), provenance: context.provenance.place },
  ];

  /* A fact an agent adds or changes is marked for a moment, with the brand's quiet Tide wash (rule 38). */
  const seen = useRef<Map<string, string> | null>(null);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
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
    const done = window.setTimeout(() => setFresh(new Set()), MARK_MS);
    return () => window.clearTimeout(done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowKey]);

  const [editing, setEditing] = useState(false);
  const named = context.name.trim() !== '';

  return (
    <div className="wb-record">
        <div className="wb-record-name">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span aria-hidden style={{ width: 7, height: 7, borderRadius: 'var(--r-pill)', background: 'var(--ink-4)', flex: 'none' }} />
            {/* THE PROJECT NAME IS EASY TO FIX (the shared console page of 26 Nov 2026, rule 10): always a box, whoever
                gave the name. A name typed here is the visitor's own and is never overwritten (src/lib/visit.ts). */}
            {named && !editing ? (
              <>
                <span id="wb-project-name" className="wb-rail-name wb-rail-name-text" aria-label={`${RECORD_TITLES.name}: ${context.name}`}>
                  {context.name}
                </span>
                <button type="button" className="wb-rail-pencil" onClick={() => setEditing(true)} aria-label="Fix the project's name" title="Fix the name">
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
          </div>
        </div>

        {/* THE RECORD'S FACTS, under the name: every one, the empty ones as light "not given yet" lines (rule 56). */}
        <div id="wb-record-facts" className="wb-record-facts">
          {rows.map((row) => (
            <RecordRow key={row.label} {...row} fresh={fresh.has(row.label)} />
          ))}
        </div>
    </div>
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
 * One line of the record, for one fact (section 12 of the new look's rules, 4 Dec 2026): its name, then its value, on one line; two
 * columns of them on a wide screen. A fact nobody has given reads "not given yet", which is the one mark an ordinary line carries, and
 * the pin's line stays where the pin wrote the place. The help for a fact, where it has one, is hidden until it is asked for, behind a
 * small "?", and says what the fact means in plain words (core's one-line definition).
 */
function RecordRow({
  label,
  value,
  hint,
  provenance,
  fresh = false,
}: {
  label: string;
  value: string;
  hint?: string;
  provenance: Provenance;
  /** An agent has just added or changed this fact: the line is marked for a moment (rule 38). */
  fresh?: boolean;
}) {
  const [asked, setAsked] = useState(false);
  return (
    <div className={fresh ? 'wb-record-row is-fresh' : 'wb-record-row'}>
      <div className="wb-record-line">
        <span className="t-mono wb-record-label">{label}</span>
        <span className={value ? 'wb-record-value' : 'wb-record-value wb-record-empty'}>{value || NOT_GIVEN}</span>
        {value && hint && (
          <button type="button" className="wb-record-help" aria-expanded={asked} aria-label={`What "${label}" means`} onClick={() => setAsked((open) => !open)}>
            ?
          </button>
        )}
      </div>
      {asked && hint && <p className="wb-record-hint">{hint}</p>}
      {PROVENANCE_LABEL[provenance] !== '' && <div className="t-caption wb-record-mark">{PROVENANCE_LABEL[provenance]}</div>}
    </div>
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
