/**
 * The console shell — one console, round 2 (14 Dec 2026), on core 0.9.0.
 *
 * EVERY PIECE OF THE FRAME IS CORE'S. Core's `ConsoleShell` owns every width; the top bar is core's white free bar (src/components/SiteBar.tsx);
 * the left rail is core's journey and nothing else (src/components/NavRail.tsx); the right rail is the agent who is helping, in core's
 * `AgentPanel`; every screen in the centre sits in core's frame (`ToolPage`, `AboutAgentPage`, `ReportReader`). Core's parts take only what
 * this file passes them; they never read or write.
 *
 * THE RECORD IS HELD HERE, IN MEMORY, AND THE FORM IS WHAT EDITS IT (the form ruling of 12 Dec 2026). `held` is the project's facts as the
 * person wrote them on core's record form, with the facts Phoebe's package writes from what she heard and the calculators' own inputs set
 * by a chip. Each write is core's (`writeRecordRow`, `addGivenFacts`, `addPhoebeFacts`). What the screen reads is `held` with the pin, her
 * results, her saved ruling and the calculators' parts on top (src/lib/projectRecord.ts). Nothing is written to storage: a reload starts
 * over, and the page warns before it does (the no-memory-across-visits ruling of 21 Aug 2026, unchanged).
 *
 * WELLINGTON STARTS AS THE HERO, in the centre. When a project starts (core's `projectStarted`: a fact is on the record, or the person
 * opens the record, or answers his first question) he moves to the right rail and the centre is core's record form, which has no Done
 * button (core F1.129). He stays in the rail. It is one conversation, held here, in both seats.
 *
 * WHAT COMES NEXT IS CORE'S: the buttons under a turn (`turnButtons`), which calculators show (`calculatorsShown`) and the crew
 * (`crewShown`, whose list this file keeps and passes back each time). This file works none of them out.
 *
 * EVERY SCREEN STAYS MOUNTED, hidden when off-surface (src/components/Pane.tsx), so a conversation, a drawn map and a calculator's boxes all
 * survive a step away. The Agent Commons, Register your interest and Supporters are pages at their own addresses (src/lib/pages.ts); the
 * console stays mounted under them.
 */

import type { FrameTab } from '@waterbots/core/moduleFrame';
import { CALC_TAB_WORDS } from './lib/frameHandOff';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readCarriedFacts, readCarriedQuestion, withoutCarried } from './lib/carried';
import { pageFromPath, pathForInterest, pathForPage, type Page } from './lib/pages';
import { SITE_URL, linkTo } from './lib/site';
import { type MapStatus } from './components/BasinMap';
import NavRail from './components/NavRail';
import NarrowBar from './components/NarrowBar';
import { AgentPanel, ConsoleShell, HandOffPart, Notice, type DispatchItem } from '@waterbots/core/ConsoleFrame';
import { ReportReader } from '@waterbots/core/consoleParts';
import type { RecordChange } from '@waterbots/core/RecordForm';
import { chipWrite, fieldChips, writeRecordRow, type FieldChip, type RecordRowKey } from '@waterbots/core/recordRows';
import Pane from './components/Pane';
import Desk, { type DeskFace } from './components/Desk';
import ScreeningReport from './components/ScreeningReport';
import { NO_SUMMARY, type CalvinSummary } from './components/CalvinCalculator';
import { calvinProjectFrom } from './lib/calvinProject';
import { carry } from './lib/carry';
import { makeHandoff } from '@waterbots/core/handoff';
import { emptyRecord, factText, type AgentId, type GivenFacts, type ProjectRecord } from '@waterbots/core/record';
import { changeWords } from '@waterbots/core/changes';
import { recordBasicsNeeded, rulingAgain, taskWaits } from '@waterbots/core/agentMap';
import { DESK_PLACES, calculatorsShown, crewShown, handOffFor, hostWayBack, projectStarted, readyLine, turnChips, type HandOff } from '@waterbots/core/consoleCalls';
import { prefillForm, prefillLine, theirWords, type Fill } from '@waterbots/core/prefill';
import { TEAM_LEAD_WORDS, dispatchesView, formReactionAsks, pickUp } from '@waterbots/core/teamLead';
import { MAP_LOAD_WORDS, MAP_READOUT_WORDS, leaveWarning } from '@waterbots/core/consoleWords';
import { countryName } from '@waterbots/core/countryNames';
import { calvinPack, type CalcState } from '@waterbots/calvin/screen';
import { violetPack } from '@waterbots/violet/screen';
import type { D3Input } from '@waterbots/violet/engine';
import type { SealPack } from '@waterbots/core/seal';
import { useKeptRecord, WRITERS } from './lib/keptRecord';
import { mapForWellington, metFrom, projectRecord, siteMap, type MapNote } from './lib/projectRecord';
import { toldRecord, type Teller } from './lib/told';
import { SURFACE_OF_PLACE, askOf, buttonsUnder, type Ending } from './lib/turnButtons';
import { newTurnId } from './chat/turnId';
import type { CarbonFigure } from './lib/visit';
import { siteExportMode } from './lib/exportReport';
import type { AgentTurn, TurnButton } from '@waterbots/core/heroChat/evidence';
import Commons from './components/Commons';
import SupportersPage from './components/SupportersPage';
import { HandoffError, NO_PERSON, buildSeal, handoffAddress, sealVisit, teamRows, type PersonAsk, type SealState } from './lib/handoff';
import BridgetScreen from './components/BridgetScreen';
import PhoebeScreen from './components/PhoebeScreen';
import CalvinScreen from './components/CalvinScreen';
import NotCalled, { notCalledBecause } from './components/NotCalled';
import VioletScreen from './components/VioletScreen';
import SiteBar from './components/SiteBar';
import { useNarrow, usePhone } from './lib/phone';
import type { SaveDoor } from './components/SaveDoor';
import { Reached } from '@waterbots/core/heroChat/reached';
import { DeskHandOff } from '@waterbots/core/heroChat/deskHandOff';
import { AgentAbout, AgentSpoke, RailChat } from './chat/railChat';
import { DEFAULT_SURFACE, SURFACES, type Surface } from './lib/surfaces';
import { crewOn } from './lib/crew';
import { useConversation } from '@waterbots/core/heroChat/useConversation';
import { WELLINGTON, keepChattingButton, wellingtonAsk, type HisTurn } from './lib/wellington';
import { chipsFor } from './lib/chips';
import type { WellingtonAnswer } from './lib/wellingtonClient';
import { EMPTY_SHEET, HER_PACKS, addPhoebeFacts, applyUpdates as applySheetUpdates, type PhoebeLearned, type Sheet, type Verdicts } from '@waterbots/phoebe';
import { RECORD_ITEM, type RailItem } from '@waterbots/core/journey';
import { ITEM_OF_SURFACE, PHASE_OF_SURFACE, surfaceOfItem } from './lib/journey';
import { settled } from './screen/useCalculatorChat';
import {
  EMPTY_VISIT,
  applyEligibilityProgress,
  applyWellingtonRoute,
  openedEligibility,
  pathStatus,
  phoebeDone,
  pinnedVisit,
  somethingOnRecord,
  type MapPin,
  type Visit,
  type WaterEstimate,
} from './lib/visit';

/** The desks with an agent of their own in the right rail. Wellington's place there is drawn by this file, once a project starts. */
const RAILED = SURFACES.filter((desk) => desk !== 'desk');

export default function App() {
  const [status, setStatus] = useState<MapStatus | null>(null);
  const onStatus = useCallback((s: MapStatus) => setStatus(s), []);

  /* BACK GOES BACK A STEP — the maintainer's word of 21 Nov 2026. Every move to another step pushes a history entry at the same address,
     carrying the step, and the browser's Back button returns to the step before. A reload still starts the visit over. */
  const [surface, setSurfaceOnly] = useState<Surface>(DEFAULT_SURFACE);
  const surfaceRef = useRef<Surface>(DEFAULT_SURFACE);
  const setSurface = useCallback((next: Surface) => {
    if (next === surfaceRef.current) return;
    window.history.pushState({ ...(window.history.state ?? {}), wbStep: next }, '', window.location.pathname);
    surfaceRef.current = next;
    setSurfaceOnly(next);
  }, []);

  /* THE STEPS THIS VISIT HAS REACHED, by any way. A Meet button to a reached step is drawn quiet (21 Nov 2026). */
  const [reached, setReached] = useState<ReadonlySet<Surface>>(() => new Set([DEFAULT_SURFACE]));
  useEffect(() => {
    setReached((r) => (r.has(surface) ? r : new Set([...r, surface])));
  }, [surface]);
  const reachedRef = useRef(reached);
  reachedRef.current = reached;
  const seenWaterRef = useRef(false);

  /* WHICH PAGE, read from the address on arrival and written back to it on every move (item S18, slice 2). The push happens outside any
     state updater, so React's development mode cannot push it twice. A move to the address already shown does nothing. */
  const [path, setPath] = useState(() => window.location.pathname);
  const page: Page = pageFromPath(path);
  const navigate = useCallback((next: string, options?: { replace?: boolean }) => {
    if (next === window.location.pathname) return;
    const state = { wbStep: surfaceRef.current };
    if (options?.replace) window.history.replaceState(state, '', next);
    else window.history.pushState(state, '', next);
    setPath(next);
  }, []);
  const goTo = useCallback((next: Page) => navigate(pathForPage(next)), [navigate]);
  useEffect(() => {
    /* The address keeps its search and its fragment: the receiver below still has to read a question carried in from the main site's lobby
       (F1.19: this line dropped them, before the receiver ran, so a carried question never arrived). */
    window.history.replaceState({ ...(window.history.state ?? {}), wbStep: surfaceRef.current }, '', window.location.pathname + window.location.search + window.location.hash);
    const onPop = (e: PopStateEvent) => {
      setPath(window.location.pathname);
      const step = (e.state as { wbStep?: Surface } | null)?.wbStep;
      if (step) {
        surfaceRef.current = step;
        setSurfaceOnly(step);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const onConsole = page === 'console';
  const onCommons = page === 'commons';
  const onInterest = page === 'interest';
  const onSupporters = page === 'supporters';

  /* UNDER 1280 PIXELS the journey and the agent are panels that slide over the page, one at a time, opened from the slim bar. The
     narrow-window menus are the mobile sprint's (filed in family 4 this round); this round is checked at 1440 wide. */
  const phone = usePhone();
  const narrow = useNarrow();
  const [drawer, setDrawer] = useState<'menu' | 'agent' | null>(null);
  const closeDrawer = useCallback(() => setDrawer(null), []);
  useEffect(() => {
    setDrawer(null);
  }, [surface, page, phone, narrow]);

  /* THE REPORT opens in core's reader, over the console, from Export in the top bar. */
  const [reportOpen, setReportOpen] = useState(false);
  const openReport = useCallback(() => setReportOpen(true), []);

  /* Her worksheet lives here so her answers and the rows she is filling in cannot disagree. */
  const [sheet, setSheet] = useState<Sheet>(EMPTY_SHEET);
  const sheetRef = useRef(sheet);
  sheetRef.current = sheet;
  const onVerdicts = useCallback((verdicts: Verdicts) => {
    sheetRef.current = applySheetUpdates(sheetRef.current, verdicts);
    setSheet((current) => applySheetUpdates(current, verdicts));
  }, []);

  /* THE RECORD'S FACTS, as the person and the agents' own writers left them. The ref moves with every write, so a turn sent right after
     reads it. */
  const [held, setHeldOnly] = useState<ProjectRecord>(() => emptyRecord());
  const heldRef = useRef(held);
  const setHeld = useCallback((next: ProjectRecord) => {
    if (next === heldRef.current) return;
    heldRef.current = next;
    setHeldOnly(next);
  }, []);

  /* The rest of the visit: the pin, Violet's screen, and how far each step has come. */
  const [visit, setVisit] = useState<Visit>(EMPTY_VISIT);
  const visitRef = useRef(visit);
  visitRef.current = visit;
  /* THE RECORD'S REVISION, ITS CHANGE LIST AND HER HELD RULING (src/lib/keptRecord.ts). Each writer says who it is before it writes. */
  const kept = useKeptRecord(held, visit, sheet);

  /* THE FORM WRITES THE RECORD (the form ruling of 12 Dec 2026). A value core could not keep leaves the record as it was, and the form says
     so; anything else is written to the held facts by the same core write, so the pin, her results and the calculators stay on top. */
  /* Set when the form saves a box: his short line for it is read once the record has it (`formReaction`, below). */
  const formSaved = useRef(false);
  const onRecordChange = useCallback(
    (change: RecordChange) => {
      if (change.dropped) return;
      formSaved.current = true;
      kept.writer(WRITERS.form);
      setHeld(writeRecordRow(heldRef.current, { key: change.key, value: change.value, ...(change.unit !== undefined ? { unit: change.unit } : {}) }).record);
    },
    [kept.writer, setHeld]
  );

  /* What the visitor told Phoebe (her package writes it, Phoebe 0.10.3). */
  const onHeard = useCallback(
    (learned: PhoebeLearned) => {
      kept.writer(WRITERS.phoebe);
      setHeld(addPhoebeFacts(heldRef.current, learned).record);
      setVisit((v) => ({ ...v, heardByPhoebe: (v.heardByPhoebe ?? 0) + 1 }));
    },
    [kept.writer, setHeld]
  );

  /* A CHIP OR A BOX IN CALVIN'S OR VIOLET'S TOOL writes through the form's field, as the person's write (src/lib/told.ts). */
  const onTold = useCallback(
    (agent: Teller, given: GivenFacts): string[] => {
      kept.writer(WRITERS.form);
      const { record: next, refused } = toldRecord(heldRef.current, agent, given);
      setHeld(next);
      return refused;
    },
    [kept.writer, setHeld]
  );
  const calvinTold = useCallback((given: GivenFacts) => onTold('calvin', given), [onTold]);
  const violetTold = useCallback((given: GivenFacts) => onTold('violet', given), [onTold]);
  /* Their part of Step 3 is ended, by a figure that came from the visitor's answers (25 Nov 2026). */
  const calvinEnded = useCallback(() => {
    if (visitRef.current.calvinDone) return;
    visitRef.current = { ...visitRef.current, calvinDone: true };
    setVisit((v) => ({ ...v, calvinDone: true }));
  }, []);
  const violetEnded = useCallback(() => {
    if (visitRef.current.violetDone) return;
    visitRef.current = { ...visitRef.current, violetDone: true };
    setVisit((v) => ({ ...v, violetDone: true }));
  }, []);

  /* CALVIN'S BOXES, as the person left them, for the save (`calvinPack`). */
  const calvinInputs = useRef<CalcState | null>(null);
  const onCalvinInputs = useCallback((inputs: CalcState) => {
    calvinInputs.current = inputs;
  }, []);

  /* THE PLACE THE VISITOR GAVE BRIDGET, for her map only: where it opens, and what she is told. It is not a fact on the record; the
     country is the form's, from its list (Q2 of 12 Dec). */
  const [mapPlace, setMapPlace] = useState('');

  /* Her screen follows the record, so it hands over an estimate before the visitor has been to her desk. It counts only once they have. */
  const setWater = useCallback((water: WaterEstimate) => {
    if (!seenWaterRef.current) return;
    kept.writer(WRITERS.violetTool);
    setVisit((v) => ({ ...v, water }));
  }, []);

  /* CALVIN'S FIGURE, as his calculator's screen shows it, once the visitor has opened his desk. */
  const [calvinSummary, setCalvinSummary] = useState<CalvinSummary>(NO_SUMMARY);
  const [seenQuantify, setSeenQuantify] = useState(false);
  useEffect(() => {
    if (surface === 'quantification') setSeenQuantify(true);
    if (surface === 'water') seenWaterRef.current = true;
  }, [surface]);

  /* WHICH CALCULATORS SHOW, AND THE CREW: core's calls, with the list core gave last time passed back, so a calculator once shown stays. */
  const crewBefore = useRef<AgentId[]>([]);
  const factsMap = useMemo(() => siteMap(kept.facts, metFrom(reached), kept.log), [kept.facts, reached, kept.log]);
  const calculators = useMemo(() => calculatorsShown(factsMap, crewBefore.current), [factsMap]);
  useEffect(() => {
    crewBefore.current = crewShown(factsMap, crewBefore.current);
  }, [factsMap]);
  const calcState = (agent: 'calvin' | 'violet') => calculators.find((c) => c.agent === agent);
  const calvinShown = calcState('calvin')?.state === 'shown';
  const violetShown = calcState('violet')?.state === 'shown';
  /* THE MODULE FRAME'S TABS (29 Dec 2026): one per calculator when both are called, so each page shows the way to the other. */
  const calcTabs: FrameTab[] | undefined = calvinShown && violetShown
    ? [
        { id: 'carbon-calculator', label: CALC_TAB_WORDS.carbon, current: surface === 'quantification', onPick: () => setSurface('quantification') },
        { id: 'water-benefits-calculator', label: CALC_TAB_WORDS.water, current: surface === 'water', onPick: () => setSurface('water') },
      ]
    : undefined;

  const carbon: CarbonFigure | null = calvinShown && seenQuantify ? calvinSummary.figure : null;
  const carbonRef = useRef<CarbonFigure | null>(null);
  carbonRef.current = carbon;
  /* What was worked out at a calculator core does not show is not part of the screening: not in the record, the report or the save. */
  const counted = useMemo<Visit>(() => (!violetShown && visit.water ? { ...visit, water: null } : visit), [visit, violetShown]);
  const record = useMemo(
    () => projectRecord({ held, visit: counted, sheet, carbon, revision: kept.revision, ruling: kept.held }),
    [held, counted, sheet, carbon, kept.revision, kept.held]
  );
  const map = useMemo(() => siteMap(record, metFrom(reached), kept.log), [record, reached, kept.log]);
  const recordRef = useRef(record);
  recordRef.current = record;
  const mapRef = useRef(map);
  mapRef.current = map;

  /* THE ONE RECORD, as it goes to every relay with each turn (src/lib/carry.ts). While she is due to rule again, one line says what
     changed since her ruling (core's `changeWords`). */
  const seenBy = useRef<Partial<Record<AgentId, number>>>({});
  const carryNow = useRef<(to?: AgentId) => ReturnType<typeof carry>>(() => null);
  carryNow.current = (to) => {
    const again = rulingAgain(record, kept.log);
    const lastSeen = to ? seenBy.current[to] : undefined;
    /* What the person changed since this agent last read the record. A write her own check made is not the person's (the walk of 16 Dec). */
    const changes = lastSeen === undefined ? [] : kept.log.entries.filter((e) => e.revision > lastSeen && e.agent !== to && e.via !== 'her check');
    const around = to
      ? { ...(to !== 'wellington' ? { handoff: makeHandoff(record, map, 'wellington', to) } : {}), ...(lastSeen !== undefined && changes.length > 0 ? { changes, lastSeen } : {}) }
      : undefined;
    if (to) seenBy.current[to] = record.revision ?? 0;
    return carry(record, again ? changeWords(again.changes) : null, around);
  };

  /* A pin, and who it lets on: Quantify comes next where core shows a calculator (src/lib/visit.ts). The country it gives is core's, and
     only where the person left Country blank (`addPinCountry`, in src/lib/projectRecord.ts). */
  const setPin = useCallback((pin: MapPin | null) => {
    kept.writer(WRITERS.pin);
    setVisit((v) => {
      const after = siteMap(projectRecord({ held: heldRef.current, visit: { ...v, pin }, sheet: sheetRef.current }));
      return pinnedVisit(v, pin, calculatorsShown(after, crewBefore.current).some((c) => c.state === 'shown'));
    });
  }, []);

  /* THE FIELD WELLINGTON IS ASKING ABOUT, from his latest answer: the form outlines it. WHETHER A PROJECT HAS STARTED is core's
     (`projectStarted`, core 0.10.0): the person pressed to start (this site's press is the rail's "Project record"), or the record holds a
     fact. Never from his chat. It moves him from the centre to the right rail. */
  const [asking, setAsking] = useState<RecordRowKey | null>(null);
  const [startPressed, setStartPressed] = useState(false);
  const started = projectStarted(record, { startPressed });
  const startedRef = useRef(started);
  startedRef.current = started;
  /* OPENED BY A PRESS, not by her answer (core F1.146): the seat reads this, not `started`, to know whether her second line opens the record,
     because `started` can turn true before his turn is asked, and then he never introduced the record. */
  const openedByPress = useRef(false);
  /* PREFILL (the maintainer, 15 Dec; core 0.11.0): the boxes he heard a value for wait here until the form is open, then core writes
     them from the person's own words (below). What they typed in the lobby reaches the form the same way. */
  const [heardFills, setHeardFills] = useState<readonly Fill[]>([]);
  /* Every answer of his is a moment for core's prefill, even one with no fill: core also works out a country the person named (core F1.110). */
  const [prefillDue, setPrefillDue] = useState(0);
  const onWellingtonAnswer = useCallback((answer: WellingtonAnswer) => {
    setAsking(answer.asking);
    if (answer.fill.length > 0) setHeardFills((fills) => [...fills, ...answer.fill]);
    setPrefillDue((n) => n + 1);
    setVisit((v) => applyWellingtonRoute(v, answer.route, answer.reply));
  }, []);

  /* A FIELD CHIP OF HIS, PICKED (Wellington 0.7.0): core's `chipWrite`, the same write the form makes for that value, saved as a form
     change is. Never sent as chat. */
  const pickChip = useCallback(
    (chip: FieldChip) => {
      const write = chipWrite(heldRef.current, chip);
      if (write.dropped) return;
      kept.writer(WRITERS.form);
      setHeld(write.record);
      /* HE MOVES ON (the walk of 18 Dec, F1.84): once the box is on the record he asks the next blank one. When the record has just become
         ready, core's ready line and its button say that instead. */
      const ready = handOffFor(write.record, siteMap(write.record, metFrom(reachedRef.current), kept.log), null) !== null;
      if (!ready) void settled().then(() => recordTurnRef.current());
    },
    [kept.writer, setHeld]
  );

  /* WHAT THE CONSOLE DOES AT A HAND-OFF AND AT THE END OF THE WALK, read when a button is pressed. */
  const endingRef = useRef<Ending>({ open: setSurface, report: () => undefined, save: () => undefined });
  const ending: Ending = useMemo(() => ({ open: (to) => endingRef.current.open(to), report: () => endingRef.current.report(), save: () => endingRef.current.save() }), []);
  /* CORE'S BUTTONS UNDER A TURN on a screen, from what the shell holds when they are drawn. */
  const buttonsNow = useCallback(
    (here?: Surface, asking: RecordRowKey | null = null): TurnButton[] => buttonsUnder(recordRef.current, mapRef.current, ending, here, askOf(asking)),
    [ending]
  );

  /* THE BUTTONS UNDER A TURN OF HIS, drawn from the record as it is now: his chips through core's `turnChips` (a field's own chips write
     the form; his other chips send their words), then core's buttons, then "Keep chatting" in another agent's chat. */
  const hisTurns = useRef(new Map<string, HisTurn>());
  /* The way to the Project record, set where the rail's own handler is made. */
  const openRecordRef = useRef<() => void>(() => undefined);
  const drawHis = useCallback(
    (turn: HisTurn): TurnButton[] => {
      const now = recordRef.current;
      const asked = askOf(turn.asking);
      const fields = turn.ownDesk ? turnChips(now, asked, turn.fieldChips).map((chip): TurnButton => ({ label: chip.label, go: () => pickChip(chip) })) : [];
      const said = turn.ownDesk ? (chipsFor({ answers: turnChips(now, asked, turn.answers), send: (text) => sayToHim.current(text) }) ?? []) : [];
      /* Under his hosting turn the way back is core's (`hostWayBack`): the Project record while its facts are blank, or the agent whose
         part comes first. Nothing once the page's own agent is called. */
      const hosted = turn.hosting && turn.here ? crewOn(turn.here)?.id : undefined;
      const back = hosted === undefined ? undefined : hostWayBack(now, mapRef.current, hosted as AgentId);
      const way: TurnButton[] =
        back === undefined ? buttonsNow(turn.here, turn.asking) : back === null ? [] : back.kind === 'project record'
              ? [{ label: back.label, primary: true, go: () => { openRecordRef.current(); recordTurnRef.current(); } }]
              : buttonsNow(turn.here, null);
      /* HIS FIRST MESSAGE ON A NEW PROJECT (F1.11): "Get started" opens the record form and he asks its first box; "Keep chatting" focuses his box.
         Gone once the project has started. */
      if (turn.opening && !startedRef.current) {
        return [
          { label: TEAM_LEAD_WORDS.getStarted, primary: true, go: () => { openRecordRef.current(); recordTurnRef.current(); } },
          keepChattingButton(turn.composerId),
        ];
      }
      return [...fields, ...said, ...way, ...(turn.here ? [keepChattingButton(turn.composerId)] : [])];
    },
    [buttonsNow, pickChip]
  );

  /* WELLINGTON'S ONE CONVERSATION, held here, so the hero chat and the rail show the same thread: never a second panel. */
  const sayToHim = useRef<(text: string) => void>(() => undefined);
  const ask = useMemo(
    () =>
      wellingtonAsk({
        getStage: () => visitRef.current.stage,
        getSheet: () => sheetRef.current,
        /* THE MAP AS HER WORDS WILL LEAVE IT (core F1.145, F1.166): core's prefill of what she said runs after his answer, so a box her latest
           line fills would still read blank to his map, and he asked for it in the same turn it filled. His map is worked out from the record
           with her words read in, from her first turn; nothing is written here. */
        getMap: (said?: string): MapNote => {
          // From her first turn, not only once the record is open (core F1.166): on the turn it opens he asked a box that had just filled.
          if (said === undefined) return mapForWellington(recordRef.current, mapRef.current);
          const ahead = prefillForm(recordRef.current, [], said as ReturnType<typeof theirWords>).record;
          return ahead === recordRef.current ? mapForWellington(recordRef.current, mapRef.current) : mapForWellington(ahead, siteMap(ahead, metFrom(reachedRef.current), kept.log));
        },
        getCarried: () => carryNow.current('wellington'),
        isStarted: () => openedByPress.current,
        onAnswer: onWellingtonAnswer,
        draw: (turn) => drawHis(turn),
        remember: (id, turn) => void hisTurns.current.set(id, turn),
      }),
    [onWellingtonAnswer, drawHis]
  );
  const asked = useConversation(ask, WELLINGTON.name);
  sayToHim.current = (text) => void asked.sendText(text);
  /* His one conversation, as both his seats draw it: each turn of his with its buttons drawn from the record now (core's chat shows the
     latest turn's). */
  const chat = useMemo(
    () => ({
      ...asked,
      /* A turn he gave while hosting on another agent's page stays in that chat (the walk of 18 Dec, F1.13): it is not shown here. */
      turns: asked.turns
        .filter((t) => !(t.role === 'agent' && t.id !== undefined && hisTurns.current.get(t.id)?.hosting === true))
        .map((t) => {
          const his = t.role === 'agent' && t.id !== undefined ? hisTurns.current.get(t.id) : undefined;
          return his === undefined ? t : { ...t, buttons: drawHis(his) };
        }),
    }),
    // The record and the map are read through refs: they are listed so the buttons are drawn again when either changes.
    [asked, drawHis, record, map]
  );

  /* THE RECEIVER (item S13). A visitor who typed a question into the main site's box arrives with it in the address, and may bring a name
     and a description beside it. Once, on the first paint: the name and the description are written to the form as the person's own
     (`writeRecordRow`); the place is dropped, because the country comes from the form's list (Q2 of 12 Dec); the parameters leave the
     address; and the question goes to Wellington as the visitor's first turn. The send waits one tick, so React's development mode,
     which mounts twice, cannot cancel it. */
  const carried = useRef<string | null | undefined>(undefined);
  const carriedRows = useRef<{ key: 'name' | 'does'; value: string }[]>([]);
  const sendCarried = chat.sendText;
  useEffect(() => {
    if (carried.current === undefined) {
      carried.current = readCarriedQuestion(window.location.search);
      /* The facts carried with it wait for the record to open (F1.122): written now, they would open it before he has said a word. */
      const facts = readCarriedFacts(window.location.search);
      carriedRows.current = (['name', 'does'] as const).flatMap((key) => {
        const value = facts[key]?.trim();
        return value ? [{ key, value }] : [];
      });
      const cleaned = withoutCarried(window.location.href);
      if (cleaned !== window.location.href) window.history.replaceState(null, '', cleaned);
    }
    const question = carried.current;
    if (question === null) return;
    const timer = window.setTimeout(() => {
      carried.current = null;
      if (pageFromPath(window.location.pathname) !== 'console') navigate(pathForPage('console'), { replace: true });
      setSurface('desk');
      /* He orients the person once, here, with the record not yet on screen (core F1.112, F1.122); the record's own first turn does not again. */
      recordSeen.current = true;
      void sendCarried(question, { carried: true, first: true });
    }, 0);
    return () => window.clearTimeout(timer);
    /* On purpose, with no dependencies: the address is read on arrival and never again. */
  }, []);

  /* HE SPEAKS FIRST — W29, 16 Nov 2026. The first time his screen shows, and only when no question was carried in, he gives one opening
     turn. A carried question is answered first instead. */
  const openedDesk = useRef(false);
  const askOpening = chat.askOpened;
  const deskTurns = chat.turns.length;
  useEffect(() => {
    if (openedDesk.current || !onConsole || surface !== 'desk') return;
    if (carried.current !== null || deskTurns > 0) {
      if (deskTurns > 0) openedDesk.current = true;
      return;
    }
    const timer = window.setTimeout(() => {
      openedDesk.current = true;
      void askOpening({ opened: true, at: 'open' });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [onConsole, surface, askOpening, deskTurns]);

  /* Opening Eligibility during learn starts that stage; her worksheet's progress hands the visit back to Wellington. */
  useEffect(() => {
    if (surface === 'eligibility') setVisit((v) => openedEligibility(v));
  }, [surface]);
  useEffect(() => {
    setVisit((v) => applyEligibilityProgress(v, heldRef.current.facts, sheet));
  }, [sheet]);

  /* HE GREETS THE VISITOR BACK — item A17, 26 Sep 2026: once, the first time his screen shows after her worksheet is done. */
  const greetedBack = useRef(false);
  const askReturned = chat.askOpened;
  useEffect(() => {
    if (greetedBack.current || surface !== 'desk') return;
    if (visit.stage !== 'partners' && visit.stage !== 'quantify') return;
    greetedBack.current = true;
    void askReturned();
  }, [surface, visit.stage, askReturned]);

  const project = useMemo(() => calvinProjectFrom(kept.facts), [kept.facts]);

  /* WELLINGTON COMES TO YOU — 14 Nov 2026. When an agent's step is done he joins the visitor in that agent's chat with the next step. */
  const askHim = chat.askOpened;
  const wellingtonComes = useCallback(
    async (at: Surface, composerId: string): Promise<AgentTurn | null> => {
      if (at === 'desk') return null;
      greetedBack.current = true;
      /* The agent's last answer has to be on the record before he reads it (the walk of 16 Dec: he read the record from before her answer
         and sent the person back to her). */
      await settled();
      return askHim({ opened: true, at, composerId });
    },
    [askHim]
  );
  /* HE HOSTS (the maintainer, 18 Dec 2026: how a free screening works). There are no early hand-offs. When the person opens an agent's
     page before that agent's task is ready (core's `taskWaits`), he says, in that chat, where they are and the way back. The agent
     speaks for itself above him and starts nothing. */
  /* ON THE PROJECT RECORD (the walk of 18 Dec, F1.11 and F1.13): after "Get started", after the way back under his hosting turn, and after
     his chip fills a box, he asks the record's first blank box in a turn of his own. */
  /* The first record turn in this visit carries `first`: his screen has just split, and he orients the person before he carries on (core F1.98). */
  const recordSeen = useRef(false);
  const recordTurn = useCallback(() => {
    const first = !recordSeen.current;
    recordSeen.current = true;
    void askHim({ opened: true, at: 'record', ...(first ? { first: true } : {}) });
  }, [askHim]);
  const recordTurnRef = useRef(recordTurn);
  recordTurnRef.current = recordTurn;
  const hostComes = useCallback(
    async (at: Surface, composerId: string): Promise<AgentTurn | null> => (at === 'desk' ? null : askHim({ opened: true, at: 'host', to: at, composerId })),
    [askHim]
  );
  /* A CALCULATOR WHOSE TASK ONLY WAITS IS OPEN TO LOOK AROUND (the maintainer, 19 Dec 2026): the person sees every agent ahead of its turn,
     and one opened early says it is not assigned yet and may show how it works. Its figure counts for nothing until it is called
     (`counts`). A calculator the eligibility check ruled out stays closed, with the reason. */
  const waitsFor = (agent: AgentId) => taskWaits(map, agent);

  /* HE ASKS WHERE HE IS: while the map names one small question, the visitor's next words in that agent's chat are his. */
  const heAsks = useCallback((): boolean => mapRef.current.ask !== null, []);
  /* While an agent's task waits, he has asked nothing in its chat: he only hosts there. The person's words go to that agent, who answers
     what it does (the builder's walk of 18 Dec: a question typed to Phoebe went to him, and he said she could "take it from here"). */
  const heAsksAt = useCallback((agent: AgentId) => (): boolean => heAsks() && taskWaits(mapRef.current, agent) === null, [heAsks]);
  const sendHim = chat.sendText;
  const replyToHim = useCallback(
    async (text: string, at: Surface, composerId: string): Promise<AgentTurn | null> => (at === 'desk' ? null : sendHim(text, { at, composerId })),
    [sendHim]
  );

  /* THE HAND-OFF IS TWO BRIEF MESSAGES (the maintainer, 16 Dec; rule 17): his close, in his own turn, and then the agent's own opening.
     Nothing of his is asked for or shown at the top of the next agent's panel. An agent he has handed the person to opens without saying who
     it is; one the person opened themselves says it once. */

  /* THE SAVE (item S7; one console, round 2). The click seals the record already on the screen, with her ruling as saved and each shown
     calculator's own part, and on a ticket coming back moves this window to the paid site's sign-up with only the ticket in the address.
     Every state on the way is shown under the button. */
  const [sealing, setSealing] = useState<SealState>({ kind: 'idle' });
  const [person, setPerson] = useState<PersonAsk>(NO_PERSON);
  /* The team box shows whenever a path reads unlikely (the ruling of 23 Sep 2026; Q6 of 12 Dec: it stays). */
  const showPerson = useMemo(() => HER_PACKS.some((pack) => pathStatus(kept.facts.facts, sheet, pack) === 'unlikely'), [kept.facts, sheet]);
  const onSeal = useCallback(async () => {
    setSealing({ kind: 'sealing' });
    try {
      const packs: SealPack[] = [
        ...(calvinShown && calvinInputs.current ? [calvinPack(calvinInputs.current)] : []),
        ...(violetShown && counted.water ? [violetPack(counted.water.input as unknown as D3Input)] : []),
      ];
      const seal = buildSeal(record, packs, showPerson ? person : NO_PERSON);
      const { ticketId } = await sealVisit(seal, seal.wantsHuman ? teamRows(sheet) : undefined);
      setSealing({ kind: 'sealed' });
      window.location.assign(handoffAddress(ticketId));
    } catch (error) {
      setSealing({
        kind: 'failed',
        message: error instanceof HandoffError ? error.message : 'Something went wrong on our side. Nothing was kept.',
      });
    }
  }, [record, counted.water, calvinShown, violetShown, sheet, person, showPerson]);
  endingRef.current = { open: setSurface, report: openReport, save: () => void onSeal() };

  /* A DESK OPENS AT ITS TOP (rule 5; S34). */
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [surface]);

  /* A WARNING BEFORE UNSAVED WORK IS LOST (rule 12; RULINGS.md section 5), in core's words. The save's own move is never stopped. */
  const onRecord = somethingOnRecord(record, visit.pin);
  const unsaved = onRecord && sealing.kind !== 'sealing' && sealing.kind !== 'sealed';
  useEffect(() => {
    const warning = leaveWarning({ unsaved, saving: false });
    if (!warning) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = warning.body;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  /* THE RIGHT RAIL'S PLACES: one for each specialist agent's chat, kept for the whole visit, drawn into by that agent's screen. */
  const [places, setPlaces] = useState<Partial<Record<Surface, HTMLElement | null>>>({});
  const placeRefs = useMemo(
    () =>
      Object.fromEntries(RAILED.map((desk) => [desk, (el: HTMLElement | null) => setPlaces((p) => (p[desk] === el ? p : { ...p, [desk]: el }))])) as Record<
        (typeof RAILED)[number],
        (el: HTMLElement | null) => void
      >,
    []
  );
  /* THE DOT ON THE AGENT'S BUTTON under 1280 pixels: how many turns each agent has spoken, and how many the person has had in view. */
  const [spoke, setSpoke] = useState<Partial<Record<Surface, number>>>({});
  const [seenSpoke, setSeenSpoke] = useState<Partial<Record<Surface, number>>>({});
  const heard = useCallback((desk: Surface, turns: number) => setSpoke((p) => (p[desk] === turns ? p : { ...p, [desk]: turns })), []);
  useEffect(() => {
    if (drawer !== 'agent') return;
    setSeenSpoke((p) => ((p[surface] ?? 0) === (spoke[surface] ?? 0) ? p : { ...p, [surface]: spoke[surface] ?? 0 }));
  }, [drawer, surface, spoke]);
  const agentUnread = (spoke[surface] ?? 0) > (seenSpoke[surface] ?? 0);

  /* "ABOUT [NAME]": core's About page in the centre, from the link beside the agent's name. A step change closes it. */
  const [aboutShown, setAboutShown] = useState<Partial<Record<Surface, boolean>>>({});
  const setAbout = useCallback((desk: Surface, shown: boolean) => setAboutShown((p) => ((p[desk] ?? false) === shown ? p : { ...p, [desk]: shown })), []);
  useEffect(() => {
    setAboutShown({});
  }, [surface]);
  const about = useMemo(() => ({ shown: aboutShown, set: setAbout }), [aboutShown, setAbout]);

  /* THE RECORD IS ALWAYS THE FORM (the maintainer's ruling of 25 Dec, core F1.129): it has no Done button, each box is kept as it is filled,
     and his message carries the way on. */
  const theirTurns = chat.turns.filter((t) => t.role === 'user').length;
  /* THE SCREEN SWITCHES ON THEIR FIRST ANSWER (the maintainer's evening walk of 25 Dec, core F1.123, free F1.23): their first line, typed
     here or carried from the lobby, tells him what the project is; he asks one thing in the chat, usually the name; their answer to it opens
     the record, where core's prefill writes what they said and marks it. He never asks them to fill in the record. */
  useEffect(() => {
    if (theirTurns >= 2 && !startPressed) setStartPressed(true);
  }, [theirTurns, startPressed]);
  /* HER REPLY TO THE BOX HE ASKED (core F1.126): held as she sends it, before his answer names the next box, so core's prefill can read her
     answer to his question about the name. */
  const answerTo = useRef<{ box: RecordRowKey; text: string } | undefined>(undefined);
  useEffect(() => {
    const last = [...chat.turns].reverse().find((t) => t.role === 'user');
    answerTo.current = asking !== null && last !== undefined ? { box: asking, text: last.text } : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read the box he asked as it stood when she sent this line.
  }, [theirTurns]);
  /* The facts carried in from the lobby go on the record when it opens, by the person's press or their first answer. */
  useEffect(() => {
    if (!started || carriedRows.current.length === 0) return;
    let next = heldRef.current;
    for (const row of carriedRows.current) if (!factText(next, row.key)) next = writeRecordRow(next, row, { heard: true }).record;
    carriedRows.current = [];
    if (next === heldRef.current) return;
    kept.writer(WRITERS.intake);
    setHeld(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the record opening is the trigger; the store is read as it stands.
  }, [started]);
  /* DISPATCHES, THE WAY BACK TO HIM (the walk of 15 Dec, finding 6; core 0.11.0): the free bar's link opens his full chat in the centre, with
     the next step's button and core's cards of what is waiting (`dispatchesView`), worked out from the record. Leaving his screen, or opening
     the record, closes it. */
  const [dispatchesOpen, setDispatchesOpen] = useState(false);
  useEffect(() => {
    if (surface !== 'desk') setDispatchesOpen(false);
  }, [surface]);
  const face: DeskFace = !started || dispatchesOpen ? 'hero' : 'form';

  /* THE LINE AND THE BUTTON WHEN THE RECORD FIRST HAS WHAT THE NEXT AGENT NEEDS: core's `readyLine`, after each change to the record, with
     no model call. It goes at the foot of his chat as a turn of its own, in core's words, so core's chat draws the hand-off under it
     (core styles that button only inside a chat). Core gives the line once, when a hand-off appears or names another agent. */
  const shownHandOff = useRef<HandOff | null>(null);
  /* The turn that holds the ready line and its button, so Dispatches does not draw the same button again under the box. */
  const readyTurn = useRef<string | null>(null);
  const appendToHim = asked.append;
  /* HIS SHORT LINE WHEN THE FORM CHANGES (the walk of 15 Dec, finding 7b; core 0.11.0 `formReaction`), in core's words and with no model call:
     one line for the box he asked about, why when new boxes appear, and nothing for a box he did not ask about. */
  /* PREFILL, WRITTEN BY CORE (`prefillForm`): only when the box takes the value, the box is blank and the person's own turns hold it
     (`theirWords` keeps their turns alone). It is saved the way a form change is, and he says what went in, in core's words (`prefillLine`).
     No model call. */
  useEffect(() => {
    if (prefillDue === 0) return;
    /* ONE FULL FIRST LINE OPENS THE RECORD (core F1.144): when her first line already holds the basics, the record opens on his first answer,
       so it is introduced and filled; otherwise it opens on her second line, as above. The prefill runs again once it has opened. */
    if (!started) {
      const firstSaid = theirWords(chat.turns.map((turn) => ({ role: turn.role, text: turn.text })));
      if (theirTurns === 1 && recordBasicsNeeded(prefillForm(heldRef.current, heardFills, firstSaid).record).length === 0) {
        /* Opened here, after his first answer, so her second line does not open it again: he never says it "has just opened" a turn late
           (core F1.175, the builder's walk of 31 Dec). */
        openedByPress.current = true;
        setStartPressed(true);
      }
      return;
    }
    setPrefillDue(0);
    setHeardFills([]);
    const result = prefillForm(heldRef.current, heardFills, theirWords(chat.turns.map((turn) => ({ role: turn.role, text: turn.text }))), { log: kept.log, ...(answerTo.current ? { answer: answerTo.current } : {}) });
    const line = prefillLine(result);
    if (line === null) return;
    kept.writer(WRITERS.form);
    setHeld(result.record);
    const id = newTurnId();
    hisTurns.current.set(id, { asking: null, answers: [], fieldChips: [], ownDesk: true, composerId: 'wb-desk-composer' });
    /* WHAT WENT IN COMES BEFORE HIS QUESTION (core F1.155, the maintainer's walk of 29 Dec): the line goes above his latest answer, so his
       question, with its chips, stays the last thing she reads. */
    const filled = { role: 'agent' as const, id, text: line, evidence: [] };
    const turnsNow = asked.turns;
    const last = turnsNow[turnsNow.length - 1];
    if (last !== undefined && last.role === 'agent') asked.seed([...turnsNow.slice(0, -1), filled, last]);
    else appendToHim([filled]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the fills and the form opening are the triggers; the chat and the log are read as they stand.
  }, [started, prefillDue]);
  const recordBefore = useRef(record);
  useEffect(() => {
    const was = recordBefore.current;
    recordBefore.current = record;
    if (!formSaved.current || was === record) return;
    formSaved.current = false;
    const said = formReactionAsks(was, record, asking, (r) => siteMap(r, metFrom(reachedRef.current), kept.log));
    /* Core's form line is the ready line when the record becomes ready; the effect below says that one, with its button, so it is said once. */
    if (said === null || said.line === readyLine(record, map, { before: shownHandOff.current })?.line) return;
    /* The box the line names is the one he now asks, with its chips: the dropdown's own words (core F1.113, F1.114). */
    const asks = said.asks;
    if (asks !== null) setAsking(asks);
    const id = newTurnId();
    hisTurns.current.set(id, { asking: asks, answers: [], fieldChips: asks === null ? [] : fieldChips(asks), ownDesk: true, composerId: 'wb-desk-composer' });
    appendToHim([{ role: 'agent', id, text: said.line, evidence: [] }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a saved box is the one trigger; what he asked and the log are read as they stand.
  }, [record, appendToHim]);
  useEffect(() => {
    const line = readyLine(record, map, { before: shownHandOff.current });
    shownHandOff.current = handOffFor(record, map, null);
    if (line === null) return;
    const id = newTurnId();
    hisTurns.current.set(id, { asking: null, answers: [], fieldChips: [], ownDesk: true, composerId: 'wb-desk-composer' });
    readyTurn.current = id;
    appendToHim([{ role: 'agent', id, text: line.line, evidence: [] }]);
  }, [record, map, appendToHim]);

  const openRecord = useCallback(() => {
    setAbout('desk', false);
    setDispatchesOpen(false);
    openedByPress.current = true;
    setStartPressed(true);
    setSurface('desk');
    setDrawer(null);
  }, [setSurface, setAbout]);
  openRecordRef.current = openRecord;

  const openDispatchesRef = useRef<() => void>(() => undefined);
  /* THE JOURNEY IS CORE'S: the rail is drawn from the record, and an item's click comes back with the agent that brought it. */
  const journey = {
    record,
    current: PHASE_OF_SURFACE[surface],
    openItem: surface === 'desk' ? (started && !dispatchesOpen ? RECORD_ITEM : undefined) : ITEM_OF_SURFACE[surface],
    changes: kept.log,
    onHome: () => void window.open(linkTo(SITE_URL), '_blank', 'noopener,noreferrer'),
    /* The rail's "Project record" is a landing too (F1.5): he asks the record's first blank box, as after "Get started". */
    onRecord: () => {
      const already = page === 'console' && surface === 'desk' && started && !dispatchesOpen;
      openRecord();
      if (!already) recordTurn();
    },
    projectHome: { onClick: () => openDispatchesRef.current(), open: surface === 'desk' && (!started || dispatchesOpen), portrait: WELLINGTON.portrait, name: WELLINGTON.name },
    onOpen: (_id: string, _shelf: unknown, item: RailItem) => {
      const to = surfaceOfItem(item);
      if (to === null) return;
      setAbout(to, false);
      setSurface(to);
    },
  };

  const wayOn = (here: Surface) => buttonsUnder(record, map, ending, here);
  const onDesk = surface === 'desk';
  const onMap = surface === 'map';
  const onEligibility = surface === 'eligibility';
  const onQuantification = surface === 'quantification';
  const onWater = surface === 'water';
  const agentName = crewOn(surface)?.name ?? '';

  /* What his Dispatches shows, from core: the cards of what is waiting, each opening its agent's screen, and the next step's button. */
  /* HIS MESSAGE ON EACH LANDING (F1.5, core F1.97): each time the person opens Dispatches on a started project, he gives a fresh message
     from core's landing note; a later visit is one short line. Opening it while it is already open says nothing. */
  const dispatchesVisits = useRef(0);
  const openDispatches = () => {
    if (started && !(dispatchesOpen && surface === 'desk' && page === 'console')) {
      dispatchesVisits.current += 1;
      void askHim({ opened: true, at: 'dispatches', visits: dispatchesVisits.current });
    }
    setAbout('desk', false);
    setDispatchesOpen(true);
    if (page !== 'console') goTo('console');
    setSurface('desk');
    setDrawer(null);
  };
  openDispatchesRef.current = openDispatches;

  const dispatchesNow = dispatchesView(record, map);
  const waitingCards: DispatchItem[] = dispatchesNow.waiting.map((d) => {
    const to = SURFACE_OF_PLACE[DESK_PLACES[d.agent]];
    return { agent: d.agent, id: d.agent, project: d.project, message: d.message, onOpen: () => setSurface(to) };
  });
  /* "PICK UP WHERE I LEFT OFF" (the walk of 15 Dec, finding 7): core says where it goes; the record while set-up facts are blank. */
  const pickUpTo = pickUp(record, map);
  const pickUpChip = pickUpTo
    ? {
        onClick: () => {
          const to = SURFACE_OF_PLACE[pickUpTo.place];
          if (to === 'desk') openRecord();
          else setSurface(to);
        },
      }
    : null;
  const nextTo = dispatchesNow.handOff ? SURFACE_OF_PLACE[dispatchesNow.handOff.place] : null;
  const buttonIsLast = readyTurn.current !== null && chat.turns[chat.turns.length - 1]?.id === readyTurn.current;
  const nextStep =
    dispatchesNow.handOff && nextTo && !buttonIsLast ? (
      <HandOffPart handOff={dispatchesNow.handOff} portrait={crewOn(nextTo)?.portrait ?? ''} onOpen={() => setSurface(nextTo)} />
    ) : null;

  /* THE SAVE DOOR: core's button in the top bar, and its states under it. */
  const saveDoor: SaveDoor = { show: onRecord, sealing, onSeal, showPerson, person, onPerson: setPerson };

  /* THE RIGHT RAIL: on his screen once a project starts, Wellington in core's agent panel; on every other desk, that agent's place. */
  const wellingtonInRail = onDesk && started && !dispatchesOpen;
  const agentPlaces = (
    <div className="wb-rail-chat">
      {wellingtonInRail && (
        <div className="wb-rail-chat-place is-active">
          <AgentPanel host={WELLINGTON} chat={chat} composerId="wb-desk-composer" onAbout={() => setAbout('desk', true)} />
        </div>
      )}
      {RAILED.map((desk) => (
        <div key={desk} ref={placeRefs[desk]} className={desk === surface ? 'wb-rail-chat-place is-active' : 'wb-rail-chat-place'} aria-hidden={desk !== surface} />
      ))}
    </div>
  );

  /* THE MAP'S READOUT, above its card, in core's words (`MAP_READOUT_WORDS`). The three lines about loading the map's layers have no
     words in core yet, so they stay the site's, as an honest state. */
  const [mapTabOpen, setMapTabOpen] = useState(false);
  const readoutLine = (label: string, value: string | null | undefined, empty: string) => (
    <span key={label} style={{ marginRight: 18 }}>
      <strong>{label}:</strong> {value || empty}
    </span>
  );
  const country = record.place.country?.value;
  const mapReadout =
    onConsole && onMap && mapTabOpen ? (
      status?.stressError ? (
        <Notice tone="fail">{MAP_LOAD_WORDS.stressFailed}</Notice>
      ) : status?.detailError ? (
        <Notice tone="fail">{MAP_LOAD_WORDS.detailFailed}</Notice>
      ) : (
        <Notice tone="quiet">
          {status?.loadingDetail && <span style={{ marginRight: 18 }}>{MAP_LOAD_WORDS.detailLoading}</span>}
          {readoutLine(MAP_READOUT_WORDS.pin.label, visit.pin?.point ? `${visit.pin.point.lat.toFixed(3)}, ${visit.pin.point.lng.toFixed(3)}` : visit.pin ? `HYBAS ${visit.pin.hybasId}` : null, MAP_READOUT_WORDS.pin.empty)}
          {readoutLine(MAP_READOUT_WORDS.basin.label, visit.pin ? `HYBAS ${visit.pin.hybasId} · Level ${visit.pin.level}` : null, MAP_READOUT_WORDS.basin.empty)}
          {readoutLine(MAP_READOUT_WORDS.stress.label, visit.pin?.stressLabel, MAP_READOUT_WORDS.stress.empty)}
          {readoutLine(MAP_READOUT_WORDS.country.label, country ? countryName(country) : null, MAP_READOUT_WORDS.country.empty)}
        </Notice>
      )
    ) : null;

  const freeBar = !onCommons;
  return (
    <div className="wb-app">
      <Reached.Provider value={reached}>
        {/* Each desk's hand-off, at the end of its tab row under 1280 pixels: core's hand-off alone. */}
        <DeskHandOff.Provider value={(here) => wayOn(here).filter((button) => button.handoff !== undefined)}>
          <RailChat.Provider value={places}>
            <AgentSpoke.Provider value={heard}>
              <AgentAbout.Provider value={about}>
                <ConsoleShell
                  top={
                    <>
                      <SiteBar
                        kind={freeBar ? 'free' : 'public'}
                        page={page}
                        onPage={goTo}
                        onInterest={() => navigate(pathForInterest())}
                        {...(freeBar ? { save: saveDoor, onExport: openReport } : {})}
                      />
                      {onConsole && narrow && (
                        <NarrowBar
                          active={surface}
                          deskRailed={wellingtonInRail}
                          menu={{ open: drawer === 'menu', onOpen: () => setDrawer('menu'), agent: { open: drawer === 'agent', onOpen: () => setDrawer('agent'), unread: drawer !== 'agent' && agentUnread } }}
                        />
                      )}
                    </>
                  }
                  {...(onConsole && !narrow ? { left: <NavRail journey={journey} /> } : {})}
                  {...(onConsole && !narrow && (!onDesk || wellingtonInRail) ? { right: agentPlaces } : {})}
                >
                  <div className="wb-centre-stack">
                    {/* HIS SCREEN is drawn only while it is in view: core sizes the centre to one screen while a hero is in it. His
                        conversation is the shell's, so nothing is lost. */}
                    {onConsole && onDesk && (
                      <Desk
                        face={face}
                        chat={chat}
                        record={record}
                        map={map}
                        asking={asking}
                        log={kept.log}
                        onChange={onRecordChange}
                        {...(dispatchesOpen ? { dispatches: waitingCards, nextStep, pickUp: pickUpChip } : {})}
                      />
                    )}

                    <Pane shown={onConsole && onMap} keepSized>
                      <BridgetScreen
                        onStatus={onStatus}
                        pin={visit.pin}
                        onPin={setPin}
                        place={mapPlace}
                        onNavigate={setSurface}
                        phone={phone}
                        visible={onConsole && onMap}
                        invite={visit.partnersInvite}
                        onward={() => buttonsNow('map')}
                        onPlace={setMapPlace}
                        onHandedOn={() => {
                          visitRef.current = { ...visitRef.current, partnersDone: true };
                          setVisit((v) => ({ ...v, partnersDone: true }));
                        }}
                        onWellington={wellingtonComes}
                        waits={waitsFor('bridget')}
                        onHost={hostComes}
                        heAsks={heAsksAt('bridget')}
                        onReplyToHim={replyToHim}
                        onMapTab={setMapTabOpen}
                        carried={() => carryNow.current('bridget')}
                        readout={mapReadout}
                      />
                    </Pane>

                    <Pane shown={onConsole && onEligibility}>
                      <PhoebeScreen
                        onVerdicts={onVerdicts}
                        onHeard={onHeard}
                        record={kept.facts.facts}
                        carried={() => carryNow.current('phoebe')}
                        sheet={sheet}
                        onNavigate={setSurface}
                        visible={onConsole && onEligibility}
                        eligibilityDone={phoebeDone(kept.facts.facts, sheet)}
                        invite={visit.eligibilityInvite}
                        onward={() => buttonsNow('eligibility')}
                        onHandedOn={() => {
                          visitRef.current = { ...visitRef.current, eligibilityHanded: true };
                          setVisit((v) => ({ ...v, eligibilityHanded: true }));
                        }}
                        onWorkedAgain={() => kept.ruled()}
                        onWellington={wellingtonComes}
                        waits={waitsFor('phoebe')}
                        onHost={hostComes}
                        heAsks={heAsksAt('phoebe')}
                        onReplyToHim={replyToHim}
                      />
                    </Pane>

                    <Pane shown={onConsole && onQuantification}>
                      <CalvinScreen
                        project={project}
                        counts={calvinShown}
                        carried={() => carryNow.current('calvin')}
                        onSummary={setCalvinSummary}
                        onInputs={onCalvinInputs}
                        invite={visit.quantifyInvite}
                        wayOn={wayOn('quantification')}
                        visible={onConsole && onQuantification}
                        onTold={calvinTold}
                        onDone={calvinEnded}
                        onward={() => buttonsNow('quantification')}
                        {...(calcTabs ? { calcTabs } : {})}
                        onWellington={wellingtonComes}
                        waits={waitsFor('calvin')}
                        onHost={hostComes}
                        heAsks={heAsksAt('calvin')}
                        onReplyToHim={replyToHim}
                        onOpenRecord={() => setSurface('desk')}
                        closed={calvinShown || waitsFor('calvin') !== null ? null : <NotCalled state={calcState('calvin')} map={factsMap} />}
                        notCalled={notCalledBecause(factsMap, 'calvin')}
                      />
                    </Pane>

                    <Pane shown={onConsole && onWater}>
                      <VioletScreen
                        record={kept.facts}
                        counts={violetShown}
                        carried={() => carryNow.current('violet')}
                        onWater={setWater}
                        invite={visit.waterInvite}
                        wayOn={wayOn('water')}
                        visible={onConsole && onWater}
                        onTold={violetTold}
                        onDone={violetEnded}
                        onward={() => buttonsNow('water')}
                        {...(calcTabs ? { calcTabs } : {})}
                        onWellington={wellingtonComes}
                        waits={waitsFor('violet')}
                        onHost={hostComes}
                        heAsks={heAsksAt('violet')}
                        onReplyToHim={replyToHim}
                        onOpenRecord={() => setSurface('desk')}
                        closed={violetShown || waitsFor('violet') !== null ? null : <NotCalled state={calcState('violet')} map={factsMap} />}
                        notCalled={notCalledBecause(factsMap, 'violet')}
                      />
                    </Pane>

                    {/* THE AGENT COMMONS stays as it is this round (filed in family 4). */}
                    <Pane shown={onCommons} className="wb-page-commons">
                      <Commons path={path} navigate={navigate} />
                    </Pane>

                    {/* REGISTER YOUR INTEREST and SUPPORTERS, in core's frame (Q3 of 12 Dec). The console stays mounted under them. */}
                    {/* Register your interest is the wall (the maintainer, 19 Dec 2026); /supporters, where the email links point, opens the same page. */}
                    <Pane shown={onInterest || onSupporters} className="wb-page-commons">
                      <SupportersPage shown={onInterest || onSupporters} />
                    </Pane>
                  </div>
                </ConsoleShell>

                {/* THE JOURNEY AND THE AGENT UNDER 1280 PIXELS: each a panel that slides over the page, one at a time. */}
                {onConsole && narrow && (
                  <>
                    <div
                      id="wb-console-menu"
                      className={`chrome wb-drawer wb-drawer-left wb-console-menu${drawer === 'menu' ? ' is-open' : ''}`}
                      role="dialog"
                      aria-label="Menu"
                      aria-hidden={drawer !== 'menu'}
                    >
                      <div className="wb-console-menu-head">
                        <span className="eyebrow">Menu</span>
                        <button type="button" className="wb-drawer-close" onClick={closeDrawer} aria-label="Close the menu">
                          Close
                        </button>
                      </div>
                      <section className="wb-console-menu-part">
                        <NavRail journey={journey} />
                      </section>
                    </div>
                    <div
                      id="wb-agent-rail"
                      className={`wb-right-rail wb-drawer wb-drawer-right${drawer === 'agent' ? ' is-open' : ''}`}
                      role="dialog"
                      aria-label={agentName}
                      aria-hidden={drawer !== 'agent'}
                    >
                      <div className="wb-agent-rail-top">
                        <button type="button" className="wb-drawer-close wb-agent-rail-close" onClick={closeDrawer} aria-label="Close the chat">
                          Close
                        </button>
                      </div>
                      {agentPlaces}
                    </div>
                    {drawer !== null && <div className="wb-scrim" aria-hidden onClick={closeDrawer} />}
                  </>
                )}
              </AgentAbout.Provider>
            </AgentSpoke.Provider>
          </RailChat.Provider>
        </DeskHandOff.Provider>
      </Reached.Provider>

      {/* THE REPORT, in core's reader: the same parts as before, each its agent's. A calculator core does not show has no part in it. */}
      {reportOpen && (
        <ReportReader onClose={() => setReportOpen(false)} {...(siteExportMode() ? { mode: siteExportMode() } : {})}>
          <ScreeningReport record={record} pin={visit.pin} carbon={carbon !== null} water={counted.water !== null} />
        </ReportReader>
      )}
    </div>
  );
}
