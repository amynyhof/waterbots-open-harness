/**
 * Calvin's carbon calculator — the open core's, installed from the release
 * calvin-v0.7.0 (@waterbots/calvin 0.7.0, core 0.3.0, engine gs4gg-carbon 0.19.0) from 25 Nov 2026, after
 * calvin-v0.6.0 on 23 Nov 2026,
 * calvin-violet-v0.5.1 and v0.5.0 on 22 Nov 2026; calvin-v0.4.1 from 21 Nov 2026; calvin-v0.3.0 from 16 Nov 2026; first calvin-v0.2.0, on the maintainer's word of 14 Nov 2026 (proposal the open-core proposal on #156,
 * step 2).
 *
 * THE SAME CALCULATOR AND LOOK AS THE PAID SITE, LOCKED TO EX-ANTE. The state
 * hook is given `exAnteOnly: true`: every run is ex-ante, a saved ex-post
 * analysis would open as ex-ante, and the sliders are on.
 *
 * ONE SWITCH. From the maintainer's ruling of 25 Dec 2026 (F4.41) the hero numbers stay pinned with the
 * tiles, so `unpinFigureBlock` is no longer passed; on a phone only the tiles pin. `hideExportButton` on
 * Quantify: the left rail's "Export screening report" is the one export there, and it
 * carries his figure and full working; the Commons, which has no screening report,
 * keeps his export, as ruled on 16 Nov 2026 (it was hidden by its title until then). The engine does every
 * sum; this file draws nothing but the frame around the core's work surface (the
 * controls, the derivation, the version tabs, the tags).
 *
 * HIS PLACE FROM 0.6.0 (J2, 23 Nov 2026). The host names it: the Free site on Quantify, the Agent Commons on
 * his seat there. Neither has a note box. His export in both carries his own notes on the values still blank
 * or assumed, under the label core gives them.
 *
 * NO SAVE BUTTON. The core draws Save only when a host passes `onSave`, and
 * this site passes none: the save door is this site's, the site menu's one button.
 *
 * THE HOST'S HEADER. The work surface takes the host's own top (from calvin 0.12.0; before it, the lens did). On the console it says
 * only what the record still lacks, when it lacks something: the introduction
 * that stood there ("Calvin reads the facts from your project record, on the
 * left …") came out on 22 Nov 2026, her word on #189, as Calvin's 0.5.0 README
 * offers. On the Commons, which holds no record, it is a small form
 * (CommonsSeats.tsx).
 *
 * STYLED BY THIS SITE'S TOKENS. The wrapper is `.wb-calvin`: src/styles/calvin.css
 * maps the core's colour names to this site's, and its classes are copied,
 * scoped, by scripts/build-calvin-css.mjs. The package's own print rules come
 * with it, so its report prints.
 */

import { useEffect, useRef, type MutableRefObject, type ReactNode } from 'react';
import { isoDay } from '@waterbots/core/report';
import { siteExportMode } from '../lib/exportReport';
import { leavePart } from '../lib/reportParts';
import {
  CalculatorWork,
  calvinReportPart,
  useCalculatorState,
  type CalcState,
  type CalculatorState,
  type CalvinProject,
  calvinProgress,
} from '@waterbots/calvin/screen';
import type { NoteLine } from '@waterbots/core/notes';
import type { Place } from '@waterbots/core/places';
/* Core's base classes (this site's scoped copy, in calvin.css) first, then his own stylesheet over them, as calvin
   0.10.1 builds it: his text sizes (14 pixels and up) and tap sizes (44) are his, and win over the base's. */
import '../styles/calvin.css';
import '@waterbots/calvin/styles.css';
import { CALVIN_PACKAGE_VERSION } from '../lib/calvinProject';


export default function CalvinCalculator({
  calc,
  project,
  header,
  asking = null,
  onOpenRecord,
}: {
  calc: CalculatorState;
  project: CalvinProject;
  header?: ReactNode;
  /** The key his chat is asking about: that box is marked the module frame's way (calvin 0.15.0). */
  asking?: string | null;
  /** Opens the project record, beside the facts his screen reads from it. */
  onOpenRecord?: () => void;
}) {
  /* ONE COLUMN, ONE SCROLL — the maintainer's word of 16 Nov 2026 on #174, after her tablet walk. FROM CALVIN 0.12.0 (3 Dec
     2026) THE CONTROLS ARE DRAWN BY THE WORK SURFACE ITSELF: `CalculatorLens` is gone, and the host's top, the line saying what
     the record still lacks, goes to `CalculatorWork` as its `header`. This site sets no read-only seat, so it passes no
     `readOnlyReason`. Nothing of the controls is in the left rail any more (the maintainer, 2 Dec 2026, B9: a tool is in the
     centre; the rail only lists it). */
  return (
    <div className="wb-calvin wb-calvin-stack">
      <div style={{ padding: '14px 0 24px' }}>
        <CalculatorWork calc={calc} project={project} appVersion={CALVIN_PACKAGE_VERSION} tab="calculator" header={header} asking={asking} {...(onOpenRecord ? { onOpenRecord } : {})} />
      </div>
    </div>
  );
}

/** What a host needs back from the calculator: the figure its screen shows, and the facts it still needs. */
export interface CalvinSummary {
  /** Set only when the calculator's own screen shows a figure. */
  figure: { er: number; version: string } | null;
  /** The facts it still needs, in a visitor's words. */
  missing: string[];
  /** His notes on the values still blank or assumed, for the screening report. */
  noteLines: NoteLine[];
}

export const NO_SUMMARY: CalvinSummary = { figure: null, missing: [], noteLines: [] };

/**
 * THE CALCULATOR, WITH ITS STATE, STARTED FRESH WHEN THE TECHNOLOGY BECOMES
 * KNOWN. Found on the 0.3.0 walk, 16 Nov 2026, and present with 0.2.0 too:
 * the core sets its starting values once, when it opens, and with the sliders
 * on a community system's days start at the slider's own starting value (347)
 * only when the technology is known at that moment. On this site the page
 * opens before Wellington has heard anything, so the days stayed at the core's
 * general 365 while the slider said "starts at 347 d", and the figure ran
 * about 5% high. So the state lives here, keyed by the technology: when the
 * record names it, the calculator opens again with the facts, and every
 * starting value is the package's own. This site types no number for it.
 * A host gets back only the figure and the facts still needed.
 */
export function CalvinCarbon({
  project,
  header,
  onSummary,
  screening = false,
  place,
  seat,
  onInputs,
  asking = null,
  onOpenRecord,
  onProgress,
}: {
  project: CalvinProject;
  /** The boxes as they stand, for the save (`calvinPack`). */
  onInputs?: (inputs: CalcState) => void;
  /** The key his chat is asking about. */
  asking?: string | null;
  /** Opens the project record. */
  onOpenRecord?: () => void;
  /** His count of performance values given, for the tool page's header (calvin 0.15.0). */
  onProgress?: (progress: { done: number; total: number }) => void;
  /** Where Calvin is working: the Free site or the Agent Commons (J2, 23 Nov 2026). */
  place: Place;
  /** The calculator as it stands, for his chat to read and fill (25 Nov 2026). */
  seat?: MutableRefObject<CalculatorState | null>;
  /** The host's top of the lens, given the facts still needed. */
  header?: (missing: string[]) => ReactNode;
  onSummary?: (summary: CalvinSummary) => void;
  /** On the console's Quantify step: no export of his own, and his working goes into the screening report. */
  screening?: boolean;
}) {
  return (
    <CalvinCarbonState key={project.technology ?? 'none'} project={project} header={header} onSummary={onSummary} screening={screening} place={place} seat={seat} {...(onInputs ? { onInputs } : {})} asking={asking} {...(onOpenRecord ? { onOpenRecord } : {})} {...(onProgress ? { onProgress } : {})} />
  );
}

function CalvinCarbonState({
  project,
  header,
  onSummary,
  screening,
  place,
  seat,
  onInputs,
  asking,
  onOpenRecord,
  onProgress,
}: {
  project: CalvinProject;
  place: Place;
  asking: string | null;
  onOpenRecord?: () => void;
  onProgress?: (progress: { done: number; total: number }) => void;
  seat?: MutableRefObject<CalculatorState | null>;
  /** The boxes as the person left them, after every change: the save seals his part from them (`calvinPack`). */
  onInputs?: (inputs: CalcState) => void;
  header?: (missing: string[]) => ReactNode;
  onSummary?: (summary: CalvinSummary) => void;
  screening: boolean;
}) {
  /* THE HERO NUMBERS STAY IN VIEW (the maintainer's ruling of 25 Dec 2026, F4.41, which replaces the 21 Nov one): the tabs and the row
     of hero numbers do not scroll, so they update in view as values are filled or sliders move. No unpin switch is passed. */
  const calc = useCalculatorState(project, {
    exAnteOnly: true,
    hideExportButton: screening,
    place,
    /* Rule 22 (calvin 0.10.1): his Export opens the report in its own tab inside a browser built into an app; under 600 pixels core does so itself. */
    exportMode: siteExportMode(),
  });
  if (seat) seat.current = calc;
  /* HIS BOXES REACH THE SAVE (the walk of 14 Dec 2026): the save sealed no carbon pack, because `onInputs` stopped at the outer
     component, and his package's `onInputsChange` skips the first state, so boxes he filled from the record and the chat, with
     nobody typing in them, never came up. The live state is handed up every time it changes, the first time included. */
  const inputsTo = useRef(onInputs);
  inputsTo.current = onInputs;
  useEffect(() => {
    inputsTo.current?.(calc.state);
  }, [calc.state]);
  /* THE COUNT FOLLOWS THE RECORD. The core reads the number served only when
     it opens, so a count said afterwards is handed on, the way a record save
     reaches a seat already open. Found on the first look, 14 Nov 2026. */
  const patchCalc = calc.patch;
  const served = project.population?.served ?? null;
  const lastServed = useRef<number | null>(null);
  useEffect(() => {
    if (served === lastServed.current) return;
    lastServed.current = served;
    if (served !== null) patchCalc({ populationCount: served });
  }, [served, patchCalc]);

  /* Only a figure the calculator's own screen shows: every fact present, an
     official fNRB, and — for a project credited under V1.0, which this site
     does not yet pass (A29) — its filed V1.0 fNRB. */
  const missing = calc.missingFacts.map((fact) => fact.label);
  const shown = calc.result && missing.length === 0 && !calc.fnrbRefusal && !calc.filedFnrbRefusal;
  const er = shown && calc.result ? calc.result.result.ER : null;
  const version = shown && calc.result ? calc.result.version : '';
  const missingKey = JSON.stringify(missing);
  const notesKey = JSON.stringify(calc.noteLines);
  useEffect(() => {
    onSummary?.({
      figure: er === null ? null : { er, version },
      missing: JSON.parse(missingKey) as string[],
      noteLines: JSON.parse(notesKey) as NoteLine[],
    });
  }, [er, version, missingKey, notesKey, onSummary]);

  /* HIS COUNT IN THE TOOL PAGE'S HEADER (the module frame): how many of his performance values the visitor has given. */
  const progressTo = useRef(onProgress);
  progressTo.current = onProgress;
  const { done, total } = calvinProgress(calc.state, calc.sliders);
  useEffect(() => {
    progressTo.current?.({ done, total });
  }, [done, total]);

  return (
    <>
      <CalvinCalculator calc={calc} project={project} header={header?.(missing)} asking={asking} {...(onOpenRecord ? { onOpenRecord } : {})} />
      {screening && <PartForReport calc={calc} project={project} shown={Boolean(shown)} />}
    </>
  );
}

/**
 * CALVIN'S PART OF THE ONE SCREENING REPORT (core 0.6.4, calvin 0.11.0; rules 45 to 52). His package makes it from his
 * screen's own run (`calvinReportPart`): his section, his full working for the appendix, his assumed values and his
 * version, as data for core's frame, never a second report inside it. It is made when the report is drawn, at export
 * (src/lib/reportParts.ts), with the day of the export. A new project has no V1.0 side, so the transition parts stay out,
 * as on his screen. Draws nothing here.
 */
function PartForReport({ calc, project, shown }: { calc: CalculatorState; project: CalvinProject; shown: boolean }) {
  const now = useRef({ calc, project, shown });
  now.current = { calc, project, shown };
  useEffect(() => {
    leavePart('carbon', () => {
      const { calc: c, project: p, shown: s } = now.current;
      if (!s || !c.result || !c.paaResult) return null;
      const legacy = c.transition && c.legacyResult && c.waterfall ? c.legacyResult : null;
      return calvinReportPart({
        project: p,
        state: c.state,
        result: c.result,
        legacyER: legacy ? legacy.result.ER : undefined,
        paaER: c.paaResult.result.ER,
        waterfall: legacy && c.waterfall ? c.waterfall : undefined,
        warning: c.warning,
        /* His day is the export's, as the report reads it (calvin 0.11.0: a day, YYYY-MM-DD). */
        generatedAt: isoDay(new Date()),
        appVersion: CALVIN_PACKAGE_VERSION,
        canonPopulation: p.population?.served,
        creditingPeriodYears: c.creditingPeriodYears,
        tables: c.tables,
        noteLines: c.noteLines,
      });
    });
    return () => leavePart('carbon', undefined);
  }, []);
  return null;
}

/**
 * The console's header: only what the record still lacks, in a visitor's
 * words, and nothing when it lacks nothing. The left rail has no box for the place, so the line never says to type it
 * there. FROM 1 DEC 2026 (the maintainer's ruling) it sends the visitor to the agent whose tab it is, in her chat:
 * "Still needed: [fact]. Tell Violet in the chat." It is a backup only; the agent asks for the fact herself.
 */
export function RecordFacts({ missing, agent }: { missing: string[]; agent: string }) {
  /* A project a calculator does not count gives no figure, and core says why in its own words on the calculator's screen,
     or the agent map does not call the calculator at all (core 0.4.0, 26 Nov 2026): no line of this site's says it. */
  if (missing.length === 0) return null;
  return (
    <div style={{ marginBottom: 12 }}>
      <p className="t-caption" style={{ margin: 0, color: 'var(--ink-2)' }}>
        Still needed: {missing.join(', ')}. Tell {agent} in the chat.
      </p>
    </div>
  );
}
