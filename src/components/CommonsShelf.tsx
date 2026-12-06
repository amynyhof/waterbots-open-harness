/**
 * The Agent Commons page's centre — the opening, how it works, and the list
 * of modules. Item S18, slice 2, built 11 Sep 2026 as a shelf of cards;
 * rewritten on 28 Oct 2026 to the maintainer's words of that day: an
 * opening in two paragraphs and four points on how it works (her words
 * exactly, from a later ruling the same day), a "Build a module with us" button to the main site's Consulting page at the right of the
 * header, and the modules as one vertical list, one row each.
 *
 * ONE ROW PER MODULE: the agent's picture, name and role; one line on what
 * it does; its method; its stage, one of six, as a name and a bar; its
 * owner; its grade; its community rating; and the row's action. The rows come from src/lib/commonsShelf.ts,
 * which reads the content file src/content/commons-modules.json and the registries (S26); nothing here names a
 * pack. An agent's row also shows its installed package's version, and an installed agent with no row gets one of its
 * own, after the planned module (S32). Every row is drawn by one component (Row), so the same parts stand in the same places. ONE LIST, the
 * maintainer's word of 28 Oct 2026: the built modules, then the planned one,
 * then the modules seeking partners, after them, in the same list.
 *
 * THE ACTION. Open hands the entry up to the Commons page, which opens the
 * holder's screen alone (slice 3); only a module marked `opens` has it (core's live list says which). An installed agent that works
 * on the console and not here says "Open in the console" and opens it (the close walk, 5 Dec 2026). A module that is not built says
 * "Not built". A module seeking partners also has "Work with us", and its stage's
 * name does the same: both open an email to the team, its subject
 * "Partnering on: <module name>".
 *
 * PLAIN TEXT, NOT CHIPS: method and grade are plain text from 28 Oct 2026,
 * her word; a method is a link where she has given one. The stage is its
 * name and a small bar, from her later word the same day.
 *
 * EVERY GRADE READS "NOT YET GRADED", and will until a real card from the one
 * public exam exists — the maintainer's ONE GRADER and REAL ONLY rulings of
 * 9 Sep 2026. A module seeking partners shows a dash: nothing exists to grade.
 * The grading note says where a grade would come from and that none has run.
 *
 * THE COMMUNITY RATING IS DISPLAY ONLY: five empty stars and "No ratings yet"
 * on every row, and no way to rate. Nothing is counted or stored.
 */

import { COMMONS_WORDS } from '@waterbots/core/commons';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { COMMONS_HOW_PATH, pathForPage } from '../lib/pages';
import {
  INSTALLED_WITHOUT_ROW,
  PLANNED,
  SEEKING,
  SHELF,
  STAGES,
  stageNumber,
  type InstalledModule,
  type ModuleStage,
  type PlannedModule,
  type ShelfCard,
} from '../lib/commonsShelf';
import { CONSULTING_URL, linkTo, partnerMailto } from '../lib/site';
import { OPENING_LINE } from './CommonsHow';
import AgentFace from './AgentFace';
import { CREW, type CrewMember } from '../lib/crew';

export default function CommonsShelf({
  onOpen,
  onConsole,
  onHow,
}: {
  onOpen: (card: ShelfCard) => void;
  /** Opens the console, where an agent that does not open in the Commons works. */
  onConsole: () => void;
  /** Opens "How the Commons works" (/commons/how-it-works), where the long opening, the four points and the grading note moved. */
  onHow: () => void;
}) {
  return (
    /* The scrollbar's room is kept on both edges, so the centred page sits
       exactly under the bar, which has no scrollbar beside it. */
    <div className="wb-shelf-scroll">
      <div className="wb-shelf-page">
        {/* THE SHORT TOP (the new look, rule 7, 3 Dec 2026): the label "OPEN LIBRARY", the title, one line, and one link to the longer
            explanation. The long text moved to its own page (src/components/CommonsHow.tsx); nothing was deleted. The button that
            asks a partner in stays at the right. The one line is the opening's first sentence, in the live words. */}
        <div className="wb-shelf-head">
          <div style={{ flex: '1 1 480px', maxWidth: 820 }}>
            <p className="wb-shelf-label">Open library</p>
            <h1 className="wb-shelf-title">
              <span>Agent</span> Commons
            </h1>
            <p className="wb-shelf-line">
              {OPENING_LINE}{' '}
              <a
                className="wb-how-link"
                href={linkTo(COMMONS_HOW_PATH)}
                onClick={(e) => {
                  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  onHow();
                }}
              >
                How the Commons works <span aria-hidden>›</span>
              </a>
            </p>
          </div>
          <a className="btn wb-hit wb-shelf-build" href={linkTo(CONSULTING_URL)}>
            Build a module with us
          </a>
        </div>

        {/* Below 1280px the header row is hidden, and its two (i)s with it, so
            they stand here instead. */}
        <div className="wb-module-tips-phone">
          <span>
            Stages <InfoTip label="The six stages">{STAGE_LEGEND}</InfoTip>
          </span>
          <span>
            Grades and ratings <InfoTip label="Grades and ratings">{GRADE_AND_RATING}</InfoTip>
          </span>
        </div>

        {/* ONE WHITE CARD HOLDS THE TABLE (rule 7): every live row and every live column, each row with the agent's colour on its left edge. */}
        <div className="wb-shelf-card">
        <ul className="wb-module-list">
          {[
            ...SHELF.map((card) => moduleRow(card, () => onOpen(card), onConsole)),
            ...PLANNED.map((planned) => unbuiltRow(planned, false)),
            ...INSTALLED_WITHOUT_ROW.map((installed) => installedRow(installed, onConsole)),
            ...SEEKING.map((planned) => unbuiltRow(planned, true)),
          ].map((row) => (
            <Row key={row.key} row={row} />
          ))}
        </ul>
        </div>
      </div>
    </div>
  );
}

/* ONE ROW, ONE SHAPE (the close walk, 5 Dec 2026). Every row in the list puts the same parts in the same places: the agent's picture,
   name and role; the title and its line; the method; the stage; the owner; the grade; the rating; and the action. A module with no
   agent still has a name place and a role place, and a fact that is not known is a dash in its place, never a missing cell. */
interface RowView {
  key: string;
  label: string;
  /** The agent's identity token; none where there is no agent. */
  token?: string;
  portrait: ReactNode;
  name: string;
  nameColour: string;
  role: string;
  title: string;
  line: string;
  version?: string;
  method: ReactNode;
  stage: ReactNode;
  owner: ReactNode;
  grade: ReactNode;
  action: ReactNode;
}

const NONE = <span style={{ color: 'var(--ink-3)' }}>—</span>;

function Row({ row }: { row: RowView }) {
  return (
    <li className="wb-module-row" aria-label={row.label} style={row.token ? ({ '--row-accent': `var(${row.token})` } as CSSProperties) : undefined}>
      {/* The agent, as the crew row draws them: a tinted square, the name in the accent where it may carry text, the role beneath. */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0 }}>
        <Portrait token={row.token}>{row.portrait}</Portrait>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: 14, fontWeight: 600, lineHeight: 1.2, color: row.nameColour }}>{row.name}</span>
          <Role>{row.role}</Role>
        </span>
      </div>

      <Module title={row.title} line={row.line} version={row.version} />

      <div className="wb-module-facts">
        <Cell label="Method">{row.method}</Cell>
        <Cell label="Stage">{row.stage}</Cell>
        <Cell label="Owner">{row.owner}</Cell>
        <Cell label="Grade">{row.grade}</Cell>
        <Cell label="Community rating">
          <Rating />
        </Cell>
      </div>
      <div>{row.action}</div>
    </li>
  );
}

/* WHAT IS REALLY INSTALLED AND WORKING, from core's reader and the package's own version (the close walk, 5 Dec 2026). An agent
   that opens in the Commons says "Open". An agent that is installed and works on the console says so and opens there. Nothing here
   is a typed status: the words follow what core reports, so they cannot go stale. */
function installedAction(opens: boolean, onOpen: () => void, onConsole: () => void): ReactNode {
  return opens ? (
    <button type="button" className="wb-row-action wb-hit" onClick={onOpen}>
      Open
    </button>
  ) : (
    <a
      className="wb-row-action wb-hit"
      href={linkTo(pathForPage('console'))}
      style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onConsole();
      }}
    >
      Open in the console
    </a>
  );
}

function crewRow(holder: CrewMember) {
  return {
    token: holder.token,
    portrait: <AgentFace portrait={holder.portrait} name={holder.name} size={24} />,
    name: holder.name,
    nameColour: holder.nameInAccent ? `var(${holder.textToken ?? holder.token})` : 'var(--ink)',
    role: holder.role,
  };
}

function moduleRow(card: ShelfCard, onOpen: () => void, onConsole: () => void): RowView {
  return {
    key: card.key,
    label: card.title,
    ...crewRow(card.holder),
    title: card.title,
    line: card.line,
    version: card.version,
    method: <Method text={card.tag} href={card.tagHref} />,
    stage: <Stage stage={card.stage} />,
    owner: card.owner,
    grade: COMMONS_WORDS.notGraded,
    action: installedAction(card.opens, onOpen, onConsole),
  };
}

/* AN INSTALLED AGENT WITH NO ROW (S32): its name and role from the crew list, its job in core's words, its package's version, a dash
   for what is not known of it (method, stage, owner), and the way to where it works. */
function installedRow(installed: InstalledModule, onConsole: () => void): RowView {
  const member = CREW.find((m) => m.name === installed.agent);
  return {
    key: installed.key,
    label: installed.packageName,
    ...(member
      ? crewRow(member)
      : { portrait: null, name: installed.agent, nameColour: 'var(--ink)', role: installed.role }),
    title: installed.title,
    line: installed.line,
    version: installed.version,
    method: NONE,
    stage: NONE,
    owner: NONE,
    grade: COMMONS_WORDS.notGraded,
    action: installedAction(false, () => undefined, onConsole),
  };
}

/* A MODULE THAT IS NOT BUILT says so, in its role place and its action place, and has no owner: it names no partner. A named agent
   shows its name with an empty square, as no portrait exists for it; with none, the row says so. A module seeking partners also
   links its stage and its action to the team's inbox. */
function unbuiltRow(planned: PlannedModule, seeking: boolean): RowView {
  const mail = partnerMailto(planned.title);
  return {
    key: planned.key,
    label: planned.title,
    portrait: null,
    name: planned.agent ?? 'No agent yet',
    nameColour: planned.agent ? 'var(--ink)' : 'var(--ink-3)',
    role: 'Not built',
    title: planned.title,
    line: planned.line,
    method: planned.method,
    stage: <Stage stage={planned.stage} href={seeking ? mail : undefined} hrefLabel={`${planned.stage}: email us about partnering on ${planned.title}`} />,
    owner: NONE,
    /* A module not built has nothing to grade: a dash, her word of 28 Oct 2026. */
    grade: NONE,
    action: seeking ? (
      <span style={{ display: 'grid', gap: 4, justifyItems: 'start' }}>
        <Quiet>Not built</Quiet>
        <a className="wb-row-action wb-hit" href={mail} style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}>
          Work with us
        </a>
      </span>
    ) : (
      <Quiet>Not built</Quiet>
    ),
  };
}

/** Beside the Grade and Rating headings — her words exactly, 28 Oct 2026. */
const GRADE_AND_RATING =
  'Grades come from an independent exam on real projects. Ratings come from people who’ve used ' +
  'the agent on their own projects.';

/** The six stages, one line each, each with its own bar. */
const STAGE_LEGEND = (
  <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 9 }}>
    {STAGES.map((stage) => (
      <li key={stage.name}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StageBar stage={stage.name} />
          <strong style={{ fontWeight: 600, color: 'var(--ink)' }}>{stage.name}</strong>
        </span>
        <span style={{ display: 'block', marginTop: 2 }}>{stage.line}</span>
      </li>
    ))}
  </ol>
);

/** A tinted square in the agent's accent; an empty, quiet one where there is no agent. */
export function Portrait({ token, children }: { token?: string; children?: ReactNode }) {
  return (
    <span
      aria-hidden
      style={{
        width: 34,
        height: 34,
        borderRadius: 'var(--r-md)',
        flex: 'none',
        display: 'grid',
        placeItems: 'center',
        background: token ? `color-mix(in oklab, var(${token}) 12%, var(--card))` : 'var(--card)',
        border: token
          ? `1px solid color-mix(in oklab, var(${token}) 30%, transparent)`
          : '1px dashed var(--line)',
        overflow: 'hidden',
      }}
    >
      {children}
    </span>
  );
}

function Role({ children }: { children: ReactNode }) {
  return (
    <span
      className="t-mono"
      style={{
        display: 'block',
        fontSize: 10,
        letterSpacing: '0.13em',
        textTransform: 'uppercase',
        color: 'var(--ink-3)',
        marginTop: 3,
      }}
    >
      {children}
    </span>
  );
}

/** The module's name and line; for an agent's row, its installed package's version, read at build time (S32). */
function Module({ title, line, version }: { title: string; line: string; version?: string }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.3 }}>{title}</div>
      <div style={{ marginTop: 2, fontSize: 13, lineHeight: 1.45, color: 'var(--ink-2)' }}>{line}</div>
      {version && <div style={{ marginTop: 2, fontSize: 12, lineHeight: 1.45, color: 'var(--ink-3)' }}>Version {version}</div>}
    </div>
  );
}

/** One cell; below 1280px it carries its own small label, as the header row is hidden. */
function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ minWidth: 0, fontSize: 13, lineHeight: 1.4, color: 'var(--ink-2)' }}>
      <span className="wb-module-label">{label}</span>
      {children}
    </div>
  );
}

/**
 * A method, by name; a link where the maintainer has given one. A two-part
 * name breaks after its dot, never before it.
 */
export function Method({ text, href }: { text: string; href?: string }) {
  const words = text.replace(' · ', ' · ');
  if (!href) return <>{words}</>;
  return (
    <a className="wb-hit" href={href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--tide-text)' }}>
      {words}
    </a>
  );
}

/**
 * THE STAGE — the maintainer's word of 28 Oct 2026: its name, and a small bar
 * of six steps beneath it. A module seeking partners links its stage to the
 * team's inbox, as its chip did before. The "Beta" tag that rode beside it is
 * gone from 21 Nov 2026, the maintainer's word.
 */
export function Stage({
  stage,
  href,
  hrefLabel,
}: {
  stage: ModuleStage;
  href?: string;
  hrefLabel?: string;
}) {
  return (
    <span style={{ display: 'inline-grid', gap: 5, justifyItems: 'start' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        {href ? (
          <a className="wb-hit" href={href} aria-label={hrefLabel} style={{ color: 'var(--tide-text)', whiteSpace: 'nowrap' }}>
            {stage}
          </a>
        ) : (
          <span style={{ whiteSpace: 'nowrap' }}>{stage}</span>
        )}
      </span>
      <StageBar stage={stage} />
    </span>
  );
}

/* ONE COLOUR, PALE TO SOLID — her word of 28 Oct 2026, and no green: Tide,
   the brand's primary, mixed into the card at a rising share, so stage six is
   Tide itself. Every filled step takes its stage's shade, so the bar darkens
   as a module moves on. */
const STAGE_SHARE = [32, 46, 60, 74, 87, 100];

function StageBar({ stage }: { stage: ModuleStage }) {
  const n = stageNumber(stage);
  const shade = `color-mix(in oklab, var(--tide) ${STAGE_SHARE[n - 1]}%, var(--card))`;
  return (
    <span className="wb-stage-bar" role="img" aria-label={`Stage ${n} of ${STAGES.length}`}>
      {STAGES.map((s, i) => (
        <span key={s.name} style={i < n ? { background: shade } : undefined} />
      ))}
    </span>
  );
}

/**
 * THE (i) — a small button that opens a note beside a heading, and closes on
 * a second press, Escape, or a press anywhere else. The house (i), drawn as on
 * the project record; a button here because the note is longer than a title.
 * On a phone the note rises from the foot of the screen as a sheet, with a
 * Close button of its own (base.css, the maintainer's word of 29 Oct 2026).
 */
function InfoTip({
  label,
  align = 'left',
  children,
}: {
  label: string;
  align?: 'left' | 'right';
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return (
    <span ref={ref} className="wb-tip">
      <button
        type="button"
        className="wb-info wb-hit"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        i
      </button>
      {open && (
        <span role="note" className={align === 'right' ? 'wb-tip-panel is-right' : 'wb-tip-panel'}>
          {children}
          <button type="button" className="wb-tip-close" onClick={() => setOpen(false)}>
            Close
          </button>
        </span>
      )}
    </span>
  );
}

/** An action that is not one yet: quiet text, not clickable. */
function Quiet({ children }: { children: ReactNode }) {
  return <span style={{ fontSize: 12, color: 'var(--ink-3)', whiteSpace: 'nowrap' }}>{children}</span>;
}

/* THE COMMUNITY RATING — display only, her word of 28 Oct 2026: five empty
   stars and "No ratings yet". No way to rate, and nothing counted. */
export function Rating() {
  return (
    <span role="img" aria-label="No ratings yet" className="wb-rating" style={{ display: 'inline-block' }}>
      <span aria-hidden style={{ display: 'block', letterSpacing: '0.08em', color: 'var(--ink-4)', fontSize: 13 }}>
        ☆☆☆☆☆
      </span>
      <span aria-hidden style={{ display: 'block', fontSize: 11.5, color: 'var(--ink-3)', whiteSpace: 'nowrap' }}>
        No ratings yet
      </span>
    </span>
  );
}
