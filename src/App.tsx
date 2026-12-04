/**
 * The console shell.
 *
 * Working Surface Standard §1 and §2: a full-viewport frame, a fixed left rail
 * and a fixed right column, and only the centre scrolls. Chrome is one
 * hairline row; content starts high with no dead padding above it.
 *
 * THE PRODUCTION SHAPE, FROM 2 Sep 2026 — maintainer's ruling C, item S11.
 * Under the top bar the centre carries a journey bar of six phases and a row
 * ~~of four tabs~~ — one row from 7 Sep 2026, item S15 — and the surfaces open beneath it. The left rail names the
 * visit's project; the right column is the agent who is helping, with the chat in it (from 2 Dec 2026: the crew list that stood
 * there is gone). The look is the saved production desk's, brought in by
 * the maintainer's hand; nothing else of it is — not its data, not its live
 * composer, not organizations, roles or saving.
 *
 * THE VISIT LIVES HERE. Everything this console knows about the project in
 * front of it — the eligibility rows Phoebe is filling in, the pinned basin,
 * the calculator's answers, the project context — is plain component state
 * in this file, so that the desk can derive its rows from it and no two
 * surfaces can disagree about it. Nothing writes it to storage. A reload
 * starts over, and the page says so: that is the no-memory-across-visits
 * ruling of 21 Aug 2026, unchanged. The shape is src/lib/visit.ts.
 *
 * Three planes and no fourth (BRAND.md §2.3), and two grounds. The frame —
 * top bar, journey bar, rail, and the right column's ground — sits on --frame
 * #FBFBFE. The content canvas is --paper #F6F5FA, and the map, the desk and
 * the worksheets sit on it. Content warm, frame lighter and receding.
 * Maintainer's ruling, 29 Aug 2026; the record is item S9.
 *
 * FOUR SURFACES, AND WHAT HOLDS STATE IS NOT UNMOUNTED WHEN YOU LEAVE IT.
 * Switching surface hides what you left rather than throwing it away — the
 * map, all three chat docks, and from 3 Sep 2026 the desk, which holds
 * Wellington's conversation. The two worksheets hold no state of their own,
 * so they are mounted only while open.
 *
 * For the map, unmounting would throw away the Level 6 layer and re-fetch
 * 8.44 MB on the way back, which is a real cost to a visitor on a metered
 * connection, and it would lose the reader's zoom and position.
 *
 * FOR THE CHAT DOCKS, UNMOUNTING THREW AWAY THE CONVERSATION. A visitor could
 * work through several criteria with Phoebe, glance at the map, come back, and
 * find the worksheet still filled in but every word of the conversation gone.
 * The worksheet survived because its state is held here; the conversation did
 * not, because it is held inside the dock. That mismatch read as the product
 * losing someone's work (found 23 Aug 2026, item S4).
 *
 * Each surface brings its own host: Wellington at the desk, Bridget with the
 * map, Phoebe with the eligibility worksheet, Calvin with the quantification
 * step. Phoebe answers from her cards through the relay; ~~Wellington answers
 * on the paid site~~ Wellington answers here from 3 Sep 2026; Bridget's and
 * Calvin's chats are not built, and their screens say so.
 *
 * EVERY SURFACE IS AN AGENT SCREEN FROM 9 Sep 2026 (item S16, four slices).
 * The chat docks that stood in the right column are retired; each agent's
 * screen holds its own chat in the centre, its tool beside it as a tab, and
 * the right column is the crew with the save button on every step. From 2 Dec 2026
 * (the shared console page, rules B1 and B2) the chat is in the right column on every screen, the centre is the work, and the
 * crew column is gone. The four
 * screens stay mounted, hidden when off-surface, for the reasons above — a
 * conversation, a drawn map and a chosen tab all survive a step away.
 *
 * TWO PAGES FROM 11 Sep 2026 (item S18, slice 2): the console at "/", and the
 * Agent Commons at "/commons" — a list of modules and the sign-up door. From
 * 28 Oct 2026 the main site's menu sits over both (src/components/SiteMenu.tsx):
 * Open Source and Agent Commons move between them, the wordmark goes to
 * waterbots.ai, and the browser's back button works. The console is HIDDEN under the Commons, not
 * unmounted, for the reason every surface above is: stepping out to the
 * Commons and back must not empty a conversation or redraw the map. The
 * address is the one home in src/lib/pages.ts.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readCarriedFacts, readCarriedQuestion, withoutCarried } from './lib/carried';
import { pageFromPath, pathForInterest, pathForPage, type Page } from './lib/pages';
import { SITE_URL, linkTo } from './lib/site';
import { type MapStatus } from './components/BasinMap';
import NavRail from './components/NavRail';
import NarrowBar from './components/NarrowBar';
import AgentFace from './components/AgentFace';
import { AgentHead } from '@waterbots/core/ConsoleFrame';
import type { AgentId } from '@waterbots/core/record';
import Desk from './components/Desk';
import ScreeningReport from './components/ScreeningReport';
import { NO_SUMMARY, type CalvinSummary } from './components/CalvinCalculator';
import { calvinProjectFrom, countryIsoFor } from './lib/calvinProject';
import { carriedRecord } from './lib/phoebeClient';
import { NO_CALCULATOR_YET, callOf, closedBy, counted as countedBy, mapForWellington, metFrom, nextStep, noCalculatorFor, projectRecord, siteMap, waterHasNoCalculator, type MapNote, type NextStep } from './lib/projectRecord';
import { toldVisit, turnFacts } from './lib/told';
import type { GivenFacts } from '@waterbots/core/record';
import { onward, type Ending } from './lib/steps';
import type { CarbonFigure, VisitContext } from './lib/visit';
import { exportSaid as saidFor, printScreeningReport } from './lib/exportReport';
import { leaveWarning } from '@waterbots/core/consoleWords';
import type { AgentTurn, TurnButton } from './chat/evidence';
import Commons from './components/Commons';
import InterestPage from './components/InterestPage';
import SupportersPage from './components/SupportersPage';
import {
  HandoffError,
  NO_PERSON,
  buildSeal,
  handoffAddress,
  sealVisit,
  teamRows,
  type PersonAsk,
  type SealState,
} from './lib/handoff';
import BridgetScreen from './components/BridgetScreen';
import PhoebeScreen from './components/PhoebeScreen';
import CalvinScreen from './components/CalvinScreen';
import NotCalled, { NoCalculatorYet } from './components/NotCalled';
import VioletScreen from './components/VioletScreen';
import SiteBar from './components/SiteBar';
import { useNarrow, usePhone } from './lib/phone';
import { blueButton, meetShowing } from './lib/blue';
import type { SaveDoor } from './components/SaveDoor';
import { Reached } from './chat/reached';
import { DeskHandOff } from './chat/deskHandOff';
import { AgentAbout, AgentSpoke, RailChat } from './chat/railChat';
import { DEFAULT_SURFACE, SURFACES, type Surface } from './lib/surfaces';
import { CREW } from './lib/crew';
import { useConversation } from './chat/useConversation';
import { WELLINGTON, wellingtonAsk } from './lib/wellington';
import { EMPTY_SHEET, HER_PACKS, applyUpdates as applySheetUpdates, recordEligibilityLine, type Sheet, type Verdicts } from '@waterbots/phoebe';
import { RECORD_ITEM } from '@waterbots/core/journey';
import { ITEM_OF_SURFACE, PHASE_OF_SURFACE, surfaceOfItem } from './lib/journey';
import { phoebeDone } from './lib/visit';
import {
  EMPTY_VISIT,
  applyEligibilityProgress,
  applyWellingtonRoute,
  handedOver,
  inviteFor,
  learnedContext,
  openedEligibility,
  pathStatus,
  pinnedVisit,
  placedContext,
  somethingOnRecord,
  typedContext,
  type Learned,
  type MapPin,
  type Teller,
  type Visit,
  type WaterEstimate,
} from './lib/visit';


/** The desks that have a right rail: every specialist agent's. The team lead is the hero in the centre, with no right rail (rule 8). */
const RAILED = SURFACES.filter((desk) => desk !== 'desk');

/** The agent each desk's right rail draws, as core knows it (for its slim head and colour). The team lead has none. */
const AGENT_OF_DESK: Record<(typeof RAILED)[number], AgentId> = { eligibility: 'phoebe', map: 'bridget', quantification: 'calvin', water: 'violet' };

export default function App() {
  const [status, setStatus] = useState<MapStatus | null>(null);
  const onStatus = useCallback((s: MapStatus) => setStatus(s), []);

  /* BACK GOES BACK A STEP — the maintainer's word of 21 Nov 2026. Every move
     to another step pushes a history entry at the same address, carrying the
     step, and the browser's Back button returns to the step before. Nothing
     else about the visit is kept in the history, and a reload still starts
     the visit over. */
  const [surface, setSurfaceOnly] = useState<Surface>(DEFAULT_SURFACE);
  const surfaceRef = useRef<Surface>(DEFAULT_SURFACE);
  const setSurface = useCallback((next: Surface) => {
    if (next === surfaceRef.current) return;
    window.history.pushState({ ...(window.history.state ?? {}), wbStep: next }, '', window.location.pathname);
    surfaceRef.current = next;
    setSurfaceOnly(next);
  }, []);
  const openMap = useCallback(() => setSurface('map'), [setSurface]);

  /* THE STEPS THIS VISIT HAS REACHED, by any way — a crew card, a Meet
     button, Back. A Meet button to a reached step is drawn quiet (21 Nov 2026). */
  const [reached, setReached] = useState<ReadonlySet<Surface>>(() => new Set([DEFAULT_SURFACE]));
  useEffect(() => {
    setReached((r) => (r.has(surface) ? r : new Set([...r, surface])));
  }, [surface]);
  const reachedRef = useRef(reached);
  reachedRef.current = reached;
  const seenWaterRef = useRef(false);

  /* WHICH PAGE — the console or the Agent Commons — read from the address on
     arrival and written back to it on every move, so a reload, a shared link
     and the browser's back button all land where the visitor was. Item S18,
     slice 2. */
  /* From 28 Oct 2026 the shell holds the whole PATH, not only the page, so a
     Commons module's own address (/commons/phoebe) is read and written in the
     same one place; the page is derived from it. */
  const [path, setPath] = useState(() => window.location.pathname);
  const page: Page = pageFromPath(path);
  /* The push happens OUTSIDE the state updater. Inside it, React's
     development mode ran the updater twice and pushed two entries per move,
     so the back button landed on the same page — found in slice 2's first
     browser walk. A move to the address already shown does nothing. */
  const navigate = useCallback((next: string, options?: { replace?: boolean }) => {
    if (next === window.location.pathname) return;
    /* The step rides along, so Back across a page change lands on the step the visitor left. */
    const state = { wbStep: surfaceRef.current };
    if (options?.replace) window.history.replaceState(state, '', next);
    else window.history.pushState(state, '', next);
    setPath(next);
  }, []);
  /* The menu's links: "Agent Commons" on a module's page returns to the list,
     because the list's address differs from the module's. */
  const goTo = useCallback((next: Page) => navigate(pathForPage(next)), [navigate]);
  useEffect(() => {
    /* The first entry carries the opening step, so Back from the first move lands on it. */
    window.history.replaceState({ ...(window.history.state ?? {}), wbStep: surfaceRef.current }, '', window.location.pathname);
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

  /* UNDER 1280 PIXELS the journey (the menu) and the agent are panels that slide over the page, one at a time, opened from
     the slim bar — the maintainer's word of 29 Oct 2026 for the left rail, and of 2 Dec 2026 (O2) for the agent, with the
     centre keeping the screen (src/lib/phone.ts). A step change, a page change or a wider window closes whichever is open. */
  const phone = usePhone();
  /* Under 1280 pixels the journey and the agent are slide-overs (the shared console page, rule 19, and O2 of 2 Dec 2026). True on a phone too. */
  const narrow = useNarrow();
  const [drawer, setDrawer] = useState<'menu' | 'agent' | null>(null);
  /* What the site said after an export that opened no print window (rule 13). */
  const [exportSaid, setExportSaid] = useState('');
  const exportReport = useCallback(() => {
    setExportSaid('');
    void printScreeningReport().then((outcome) => setExportSaid(saidFor(outcome)));
  }, []);
  const closeDrawer = useCallback(() => setDrawer(null), []);
  useEffect(() => {
    setDrawer(null);
  }, [surface, page, phone, narrow]);

  /* The worksheet lives here so Phoebe's answers and the rows she is filling
     in cannot disagree. It is plain component state and nothing writes it to
     storage — v1 keeps no memory across visits, and a reload starts over. */
  const [sheet, setSheet] = useState<Sheet>(EMPTY_SHEET);
  /* Read at send time, like the visit, so Wellington sees what Phoebe found
     on the ask that follows her last verdict (item A17). */
  const sheetRef = useRef(sheet);
  sheetRef.current = sheet;

  const onVerdicts = useCallback((verdicts: Verdicts) => {
    /* The ref moves with it, so Wellington, who joins her chat right after, reads what she just found. */
    sheetRef.current = applySheetUpdates(sheetRef.current, verdicts);
    setSheet((current) => applySheetUpdates(current, verdicts));
  }, []);

  /* The rest of the visit: the project context, the pin, the pack answers. */
  const [visit, setVisit] = useState<Visit>(EMPTY_VISIT);
  /* Read at send time, not from the last paint. A carried first turn writes
     this ref before the deferred send, so Wellington sees the URL facts on
     the same ask that seeds his first bubble. */
  const visitRef = useRef(visit);
  visitRef.current = visit;

  /* Three writers into one context, each under its own rule in
     src/lib/visit.ts: the visitor's typing, Wellington's hearing, the pin. */
  const onTyped = useCallback((field: 'name' | 'place', value: string) => {
    setVisit((v) => ({ ...v, context: typedContext(v.context, field, value) }));
  }, []);

  const onLearned = useCallback((learned: Learned) => {
    /* The ref moves with it, so the buttons under this same answer are the map's after it (25 Nov 2026). */
    visitRef.current = { ...visitRef.current, context: learnedContext(visitRef.current.context, learned) };
    setVisit((v) => ({ ...v, context: learnedContext(v.context, learned) }));
  }, []);

  /* What the visitor tells Calvin or Violet joins the visit, and so the shared record (src/lib/told.ts). */
  const onTold = useCallback((agent: Teller, given: GivenFacts): string[] => {
    const tell = (v: Visit) => toldVisit(v, agent, given);
    const { visit: next, refused } = tell(visitRef.current);
    visitRef.current = next;
    setVisit((v) => tell(v).visit);
    return refused;
  }, []);
  const calvinTold = useCallback((given: GivenFacts) => onTold('calvin', given), [onTold]);
  const violetTold = useCallback((given: GivenFacts) => onTold('violet', given), [onTold]);
  /* The project's facts, which the relay works out what each calculator does from (core 0.4.0), read as a turn is sent. */
  const kindIs = useCallback(() => turnFacts(visitRef.current), []);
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

  const onRouted = useCallback((route: 'none' | 'eligibility' | 'quantification' | 'water' | 'map' | 'paid', reply: string) => {
    setVisit((v) => applyWellingtonRoute(v, route, reply));
  }, []);

  /* A pin fills the place if the visitor left it blank — ruling A, 2 Sep
     2026 — and never overwrites a place they typed or told Wellington.
     Unpinning clears only a place the pin wrote. From 30 Oct 2026 (A22) a pin
     at Partners also finishes that step, where a pathway read allows Quantify
     (pinnedVisit, in src/lib/visit.ts). */
  /* WHO THE MAP CALLS decides it from 23 Nov 2026 (J4): Quantify is next where Calvin or Violet is called. The
     site's own rule, pathwayAllowsQuantify, is switched off (src/lib/visit.ts). */
  const setPin = useCallback((pin: MapPin | null) => {
    setVisit((v) => {
      /* Asked with the pin in place: a calculator is called once Bridget has finished (core 0.3.0). */
      const now = siteMap(projectRecord({ visit: { ...v, pin }, sheet: sheetRef.current }));
      return pinnedVisit(v, pin, callOf(now, 'calvin').called || callOf(now, 'violet').called);
    });
  }, []);

  /* The water estimate, Violet's, as her screen hands it over after every
     change (src/components/VioletWater.tsx). Kept in the visit, so the crew
     line, the report and the save read it. */
  /* Her screen follows the record from the first fact Wellington hears, so it hands over an estimate before the
     visitor has been to her desk. It counts only once they have (23 Nov 2026): her line never says "started"
     about work nobody began. */
  const setWater = useCallback((water: WaterEstimate) => {
    if (!seenWaterRef.current) return;
    setVisit((v) => ({ ...v, water }));
  }, []);

  /* WELLINGTON'S ONE CONVERSATION, held here rather than inside the desk so
     that any second frame around it — the hero chat, when its reference
     arrives — shows the same thread: never a second panel, never duplicated.
     Maintainer's ruling, 3 Sep 2026. A route in his answer opens the console
     at that tab. */
  /* Look pass, 8 Sep 2026: his route no longer draws a button under his turn.
     He names the step in words, and the next steps live in the right rail. */
  /* THE AGENT MAP GOES WITH EVERY ASK (J4, 23 Nov 2026), read at send time from what the shell holds. */
  const mapNow = useRef<() => MapNote>(() => {
    const record = projectRecord({ visit: visitRef.current, sheet: sheetRef.current, carbon: carbonRef.current });
    return mapForWellington(record, siteMap(record, metFrom(reachedRef.current)));
  });
  /* WHAT COMES NEXT, read at answer time (24 Nov 2026, src/lib/steps.ts), and what the console does at the end. */
  const nextNow = useRef<() => NextStep>(() => {
    const record = projectRecord({ visit: visitRef.current, sheet: sheetRef.current, carbon: carbonRef.current });
    return nextStep(record, siteMap(record, metFrom(reachedRef.current)));
  });
  /* The maintainer's sentence, where volumetric water benefits stay in play with no calculator (25 Nov 2026). */
  const noticeNow = useRef<() => string>(() => {
    const record = projectRecord({ visit: visitRef.current, sheet: sheetRef.current, carbon: carbonRef.current });
    return waterHasNoCalculator(siteMap(record)) ? NO_CALCULATOR_YET : '';
  });
  const endingRef = useRef<Ending>({ open: setSurface, report: () => undefined, save: () => undefined });
  const ask = useMemo(
    () =>
      wellingtonAsk(
        onLearned,
        () => visitRef.current,
        onRouted,
        () => sheetRef.current,
        setSurface,
        () => mapNow.current(),
        (to, line) => setVisit((v) => handedOver(v, to, line)),
        (text) => sayToHim.current(text),
        () => nextNow.current(),
        { open: (to) => setSurface(to), report: () => endingRef.current.report(), save: () => endingRef.current.save() },
        () => noticeNow.current()
      ),
    [onLearned, onRouted]
  );
  const chat = useConversation(ask, WELLINGTON.name);
  /* A chip under his reply sends its words as the visitor's own message (24 Nov 2026), read at tap time. */
  const sayToHim = useRef<(text: string) => void>(() => undefined);
  sayToHim.current = (text) => void chat.sendText(text);

  /* THE RECEIVER (item S13, built 9 Sep 2026; facts 15 Sep 2026). A visitor
     who typed a question into the production landing's box arrives here with
     it in the address — and, from 15 Sep 2026, optional does, name and place
     beside it. Once, on the first paint: read them, write any good facts into
     the visit as chat provenance so the card holds them, take the parameters
     out of the address so a reload or a shared link cannot send them twice,
     and if there is a question, open Dispatches and hand it to Wellington as
     the visitor's first turn — in a bubble, so his answer is the first thing
     they see. Nothing is kept. A missing, blank, over-long or unreadable
     field is ignored without a word; one bad field does not drop the others.
     The page opens as it always does. The contract for production's sender
     is in src/lib/carried.ts.

     ~~Wellington's chat is not rewritten in this slice: the visit card and
     Phoebe receive the facts; he still only sees the conversation.~~ **From
     16 Sep 2026 he receives the same record on every ask.** The card still
     stamps first; the ref is written before the deferred send so the first
     turn is not blank.

     THE SEND IS DEFERRED ONE TICK, and the reason was found on the first real
     call: in development React mounts twice (StrictMode), and the second
     mount's cleanup aborts whatever the first one had in flight — the
     question sat in its bubble with no answer and no error. The address is
     read once and held in a ref; the timer is cleared by a repeated mount and
     set again by the next, so the question is sent exactly once, after the
     mounting has settled. */
  const carried = useRef<string | null | undefined>(undefined);
  const carriedFacts = useRef<Learned | null>(null);
  const sendCarried = chat.sendText;
  useEffect(() => {
    if (carried.current === undefined) {
      carried.current = readCarriedQuestion(window.location.search);
      const facts = readCarriedFacts(window.location.search);
      carriedFacts.current = facts.does || facts.name || facts.place ? facts : null;
      const cleaned = withoutCarried(window.location.href);
      if (cleaned !== window.location.href) window.history.replaceState(null, '', cleaned);
    }
    if (carriedFacts.current) {
      const learned = carriedFacts.current;
      /* Write the ref NOW, before the deferred send. setVisit has not
         re-rendered yet; without this the first ask would still be blank. */
      visitRef.current = {
        ...visitRef.current,
        context: learnedContext(visitRef.current.context, learned),
      };
      setVisit((v) => ({ ...v, context: learnedContext(v.context, learned) }));
    }
    const question = carried.current;
    if (question === null) return;
    const timer = window.setTimeout(() => {
      carried.current = null;
      /* The contract's address is the console's. A question carried to the
         Commons' address is out of contract but not ignored: Dispatches is
         where it lands, so the page moves there and the address follows. */
      if (pageFromPath(window.location.pathname) !== 'console') {
        navigate(pathForPage('console'), { replace: true });
      }
      setSurface('desk');
      void sendCarried(question, { carried: true });
    }, 0);
    return () => window.clearTimeout(timer);
    /* On purpose, with no dependencies: the address is read on arrival and
       never again. */
  }, []);

  /* HE SPEAKS FIRST — W29, the maintainer's word of 16 Nov 2026. The first
     time the desk shows on the console, and only when no question was carried
     in from the paid site's landing, the desk sends him one opening turn, the
     way Phoebe's and Bridget's screens greet: no bubble for the visitor, and
     he writes it himself under his voice card. It counts as one of his thirty.
     A carried question is answered first instead, as before. Declared after
     the receiver above, so the address has been read when this runs; deferred
     one tick for the same StrictMode reason. */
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

  /* Opening Eligibility during learn starts that stage. Completing the
     worksheet — every criterion a verdict — hands the visit back to Wellington. */
  useEffect(() => {
    if (surface === 'eligibility') setVisit((v) => openedEligibility(v));
  }, [surface]);
  useEffect(() => {
    setVisit((v) => applyEligibilityProgress(v, sheet));
  }, [sheet]);

  /* HE GREETS THE VISITOR BACK — item A17, ruling R2, 26 Sep 2026. The first
     time Dispatches shows after Phoebe's worksheet is done, the desk sends him
     one turn, once, the way her screen greets on opening: no bubble for the
     visitor, and his answer knows what she found. It counts as one of his
     thirty, like any answer. A visitor who went from her straight to the map
     and pinned there reaches him at Quantify, and is greeted the same way. */
  const greetedBack = useRef(false);
  const askReturned = chat.askOpened;
  useEffect(() => {
    if (greetedBack.current || surface !== 'desk') return;
    if (visit.stage !== 'partners' && visit.stage !== 'quantify') return;
    greetedBack.current = true;
    void askReturned();
  }, [surface, visit.stage, askReturned]);

  /* CALVIN'S CARBON CALCULATOR IS THE OPEN CORE'S — @waterbots/calvin 0.6.0
     from 23 Nov 2026 (0.5.1 and 0.5.0 on 22 Nov, 0.4.1 from 21 Nov, 0.3.0 from 16 Nov, 0.2.0 from 14 Nov), the maintainer's word,
     and the water calculator is Violet's D-3, on her own desk. The project
     comes from the shared project record alone (src/lib/calvinProject.ts); the engine
     does every sum. ITS STATE LIVES WITH THE CALCULATOR from 16 Nov 2026
     (CalvinCarbon in src/components/CalvinCalculator.tsx), which opens again
     once the record names the technology, so every starting value is the
     package's own; the shell keeps only what it reads back: the figure the
     calculator's screen shows, and the facts still needed. The figure is
     shown elsewhere only once the visitor has opened Quantify. */
  const [calvinSummary, setCalvinSummary] = useState<CalvinSummary>(NO_SUMMARY);
  const [seenQuantify, setSeenQuantify] = useState(false);
  useEffect(() => {
    if (surface === 'quantification') setSeenQuantify(true);
    if (surface === 'water') {
      seenWaterRef.current = true;
    }
  }, [surface]);
  const carbonSeen: CarbonFigure | null = seenQuantify ? calvinSummary.figure : null;

  /* THE SHARED PROJECT RECORD AND THE AGENT MAP (J3 and J4, 23 Nov 2026; src/lib/projectRecord.ts), worked out
     again from the facts as they stand whenever one changes. Calvin's figure is added after his desk reads the
     record, so a closed desk's figure never shows anywhere. */
  const facts = useMemo(() => projectRecord({ visit, sheet }), [visit, sheet]);
  const closed = useMemo(() => {
    const m = siteMap(facts);
    return { calvin: closedBy(m, 'calvin'), violet: closedBy(m, 'violet') };
  }, [facts]);
  /* What core works out from the project's facts decides whether a figure shows (core 0.4.0, 26 Nov 2026). */
  const counts = useMemo(() => ({ calvin: countedBy(facts, 'calvin'), violet: countedBy(facts, 'violet') }), [facts]);
  const carbon: CarbonFigure | null = closed.calvin || !counts.calvin ? null : carbonSeen;
  const carbonRef = useRef<CarbonFigure | null>(null);
  carbonRef.current = carbon;
  const record = useMemo(() => projectRecord({ visit, sheet, carbon }), [visit, sheet, carbon]);
  const map = useMemo(() => siteMap(record, metFrom(reached)), [record, reached]);
  const project = useMemo(() => calvinProjectFrom(facts), [facts]);
  /* What was worked out at a closed desk is not part of the screening: not on the crew's lines, the report or the save. */
  const counted = useMemo<Visit>(() => ((closed.violet || !counts.violet) && visit.water ? { ...visit, water: null } : visit), [visit, closed.violet, counts.violet]);
  const closedDesks = useMemo<Surface[]>(() => [...(closed.calvin ? (['quantification'] as const) : []), ...(closed.violet ? (['water'] as const) : [])], [closed]);
  /* WELLINGTON COMES TO YOU — the maintainer's ruling of 14 Nov 2026. When an
     agent's step is done he joins the visitor in that agent's chat with the
     next step and its button. It is one ask on his own conversation, so his
     desk holds the same turn and he knows where the visitor left off; the
     agent's screen shows a copy with his face. Once he has come, the desk's
     own greet-back is not sent again. */
  const askHim = chat.askOpened;
  const wellingtonComes = useCallback(
    async (at: Surface, composerId: string): Promise<AgentTurn | null> => {
      if (at === 'desk') return null;
      greetedBack.current = true;
      return askHim({ opened: true, at, composerId });
    },
    [askHim]
  );

  /* HE ASKS WHERE HE IS (25 Nov 2026). The map has him ask one thing more, home use, at the end of a step, in that agent's
     chat. The visitor's next words there are his, so they go to his one conversation and his answer comes back with his
     face. Read at the moment they are sent. */
  const heAsks = useCallback((): boolean => {
    const n = nextNow.current();
    return n.kind === 'gather' && n.homeUse === true;
  }, []);
  const sendHim = chat.sendText;
  const replyToHim = useCallback(
    async (text: string, at: Surface, composerId: string): Promise<AgentTurn | null> => (at === 'desk' ? null : sendHim(text, { at, composerId })),
    [sendHim]
  );

  /* THE SAME HAND-OFF FOR EVERY AGENT — the maintainer's ruling of 24 Nov 2026 (the shared console behaviours, line 5).
     His line heads a desk when the visitor came by his "Meet <name>" button. By the crew list there was none, and a
     desk's line was never asked for. Now the first time a desk shows without his line, and the map has not closed it,
     he gives it: one ask on his own conversation, like his joining an agent's chat. The agent waits for it. If he
     cannot answer, the desk opens without it and the agent says who they are (agent rule 17). */
  const [linesAsked, setLinesAsked] = useState<ReadonlySet<Surface>>(() => new Set());
  const [handingTo, setHandingTo] = useState<Surface | null>(null);
  const needsLine = onConsole && surface !== 'desk' && !linesAsked.has(surface) && !closedDesks.includes(surface) && inviteFor(visit, surface) === '';
  const hePends = chat.pending;
  useEffect(() => {
    if (!needsLine || hePends) return;
    setLinesAsked((s) => new Set([...s, surface]));
    setHandingTo(surface);
    void askHim({ opened: true, at: 'handoff', to: surface }).finally(() => setHandingTo(null));
  }, [needsLine, hePends, surface, askHim]);
  const waitsForHim = (desk: Surface): boolean => handingTo === desk || (needsLine && surface === desk);

  /* THE BRIDGE (item S7, built 8 Sep 2026). The click seals the visit as it
     stands — the record with its source tags, the pin, the worksheet, each
     pack's answers as typed — and on a ticket coming back moves this window
     to production's sign-up with only the ticket in the address. Nothing is
     kept here, and every state on the way is shown on the row. */
  const [sealing, setSealing] = useState<SealState>({ kind: 'idle' });
  /* The door to a person (item A18): the box shows once a row is Blocked, and
     the tools line once a row is Fixable or Unknown. A tick whose box is no
     longer shown is not sent. */
  const [person, setPerson] = useState<PersonAsk>(NO_PERSON);
  /* From 14 Nov 2026 the box shows whenever a path is unlikely, Blocked or
     not applying — the ruling of 23 Sep 2026, confirmed that day. */
  const showPerson = useMemo(
    () => HER_PACKS.some((pack) => pathStatus(visit, sheet, pack) === 'unlikely'),
    [visit, sheet]
  );
  const onSeal = useCallback(async () => {
    setSealing({ kind: 'sealing' });
    try {
      const seal = buildSeal(counted, sheet, showPerson ? person : NO_PERSON);
      const { ticketId } = await sealVisit(seal, seal.wantsHuman ? teamRows(sheet) : undefined);
      setSealing({ kind: 'sealed' });
      window.location.assign(handoffAddress(ticketId));
    } catch (error) {
      setSealing({
        kind: 'failed',
        message:
          error instanceof HandoffError
            ? error.message
            : 'Something went wrong on our side. Nothing was kept.',
      });
    }
  }, [counted, sheet, person, showPerson]);

  /* A DESK OPENS AT ITS TOP (the shared console page of 26 Nov 2026, rule 5; S34).
     Each desk keeps its own scroll while hidden, so moving from Calvin's long desk
     to Violet's short one could open hers part way down, looking blank. On every
     move, the desk now in view starts at its top. Only scrolled boxes that show
     are touched, after the move has drawn. */
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      for (const box of document.querySelectorAll<HTMLElement>('.wb-page-console div')) {
        if (box.scrollTop > 0 && getComputedStyle(box).visibility === 'visible') box.scrollTop = 0;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [surface]);

  /* A WARNING BEFORE UNSAVED WORK IS LOST (the shared console page of 26 Nov 2026,
     rule 12; RULINGS.md section 5; S36). Leaving or reloading with something on the
     record, and before the save has sent it, the browser asks first. A browser
     shows its own words for this; no site can set them. The save's own move to
     the paid site is not stopped.

     THE WORDS ARE CORE'S, the paid site's (leaveWarning, core 0.6.2; the
     maintainer, 28 Nov 2026). This site has one of its three cases: unsaved
     work. A save that is still running is never warned about here, because the
     save itself is what moves the visitor on, and nothing may stop it. Nothing
     names what the work is on, so core says "this page". */
  const unsaved = somethingOnRecord(visit) && sealing.kind !== 'sealing' && sealing.kind !== 'sealed';
  useEffect(() => {
    const warning = leaveWarning({ unsaved, saving: false });
    if (!warning) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      /* Most browsers show their own words in place of a site's. */
      event.returnValue = warning.body;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  /* THE RIGHT RAIL IS THE AGENT WHO IS HELPING (the shared console page of 2 Dec 2026, rules B1 and B2): one place in it for
     each desk's chat, drawn into by that desk's screen (src/chat/railChat.ts). The places are made once and kept, so every
     conversation stays mounted. Under 1280 pixels the same rail is the agent's slide-over. */
  const [places, setPlaces] = useState<Partial<Record<Surface, HTMLElement | null>>>({});
  const placeRefs = useMemo(
    () =>
      Object.fromEntries(
        RAILED.map((desk) => [desk, (el: HTMLElement | null) => setPlaces((p) => (p[desk] === el ? p : { ...p, [desk]: el }))])
      ) as Record<(typeof RAILED)[number], (el: HTMLElement | null) => void>,
    []
  );
  /* THE DOT ON THE AGENT'S BUTTON (O2): how many turns each agent has spoken, and how many the person has had in view. */
  const [spoke, setSpoke] = useState<Partial<Record<Surface, number>>>({});
  const [seenSpoke, setSeenSpoke] = useState<Partial<Record<Surface, number>>>({});
  const heard = useCallback((desk: Surface, turns: number) => setSpoke((p) => (p[desk] === turns ? p : { ...p, [desk]: turns })), []);
  useEffect(() => {
    if (drawer !== 'agent') return;
    setSeenSpoke((p) => ((p[surface] ?? 0) === (spoke[surface] ?? 0) ? p : { ...p, [surface]: spoke[surface] ?? 0 }));
  }, [drawer, surface, spoke]);
  const agentUnread = (spoke[surface] ?? 0) > (seenSpoke[surface] ?? 0);

  /* "ABOUT [NAME]" (the maintainer, 3 Dec 2026): an agent's Knowledge pack and Credentials open from a small link at the head of
     this rail and show in the centre, with a way back to the tool. Which desk's is showing is held here; a step change closes it. */
  const [aboutShown, setAboutShown] = useState<Partial<Record<Surface, boolean>>>({});
  const setAbout = useCallback((desk: Surface, shown: boolean) => setAboutShown((p) => ((p[desk] ?? false) === shown ? p : { ...p, [desk]: shown })), []);
  useEffect(() => {
    setAboutShown({});
  }, [surface]);
  const about = useMemo(() => ({ shown: aboutShown, set: setAbout }), [aboutShown, setAbout]);

  /* THE RECORD IS ASKED FOR FROM THE LEFT RAIL (rule B5): it opens in the centre, which is the team lead's screen, showing the record. */
  const [heroView, setHeroView] = useState<'chat' | 'tool'>('chat');
  const openRecord = useCallback(() => {
    setAbout('desk', false);
    setHeroView('tool');
    setSurface('desk');
    setDrawer(null);
  }, [setSurface, setAbout]);

  /* THE JOURNEY IS CORE'S (core 0.7.1, the new look of 3 Dec 2026): the rail is drawn from the project record, the current phase, the
     item open in the centre and what the installed packages bring (src/lib/journey.ts), and gives the clicks back. THE CURRENT PHASE
     IS THE ONE THE OPEN SCREEN SITS IN, and none where none is truly current (rule 10): the team lead's screen. "YOU ARE HERE" shows
     only on a current phase. The rail never changes the agent by itself: only an item opened in it moves the centre, and so the agent
     beside it. There is no journey bar across the top (rule 2). */
  const openItem = surface === 'desk' ? (heroView === 'tool' ? RECORD_ITEM : undefined) : ITEM_OF_SURFACE[surface];
  const journey = {
    record,
    current: PHASE_OF_SURFACE[surface],
    openItem,
    name: visit.context.name,
    /* This site has no list of projects to go back to: "‹ Main site" opens the front page, in a new tab, so the visit and its unsaved
       work stay where they are. */
    onHome: () => void window.open(linkTo(SITE_URL), '_blank', 'noopener,noreferrer'),
    onRecord: openRecord,
    onOpen: (item: string) => {
      const to = surfaceOfItem(item);
      if (to === null) return;
      setAbout(to, false);
      setSurface(to);
    },
  };
  const railProps = {
    journey,
    report: { show: somethingOnRecord(visit), onExport: exportReport, said: exportSaid, onDismiss: () => setExportSaid('') },
    onInterest: () => navigate(pathForInterest()),
    onPage: goTo,
  };

  endingRef.current = { open: setSurface, report: exportReport, save: () => void onSeal() };
  /* The way on from each desk, by what the map says is next. */
  const next = useMemo(() => nextStep(record, map), [record, map]);
  const wayOn = (here: Surface) => onward(next, endingRef.current, here);
  /* Read when an agent's answer lands, from what the shell holds then. */
  const wayOnNow = useRef<(here: Surface) => TurnButton[]>(() => []);
  wayOnNow.current = (here) => onward(nextNow.current(), endingRef.current, here);
  /* The agent in the rail now: the desk in view's. Its name heads the slide-over under 1280 pixels. */
  const who = CREW.find((member) => member.surface === surface);
  const agentName = who?.name ?? '';

  const onDesk = surface === 'desk';
  const onMap = surface === 'map';
  const onEligibility = surface === 'eligibility';
  const onQuantification = surface === 'quantification';
  const onWater = surface === 'water';

  /* ONE BLUE BUTTON AT A TIME — the maintainer's word of 16 Nov 2026
     (src/lib/blue.ts). Meet <name> under the latest turn on the step in view,
     else Save once something is on the record, else the menu's Sign up. */
  const [meetOn, setMeetOn] = useState({ eligibility: false, map: false });
  const onPhoebeMeet = useCallback((showing: boolean) => setMeetOn((m) => (m.eligibility === showing ? m : { ...m, eligibility: showing })), []);
  /* The map's line in the menu shows only while Bridget's Map tab is in view (21 Nov 2026). */
  const [mapTabOpen, setMapTabOpen] = useState(false);
  const onBridgetMeet = useCallback((showing: boolean) => setMeetOn((m) => (m.map === showing ? m : { ...m, map: showing })), []);
  const meetInView =
    onConsole &&
    !(narrow && drawer !== null) &&
    ((onDesk && meetShowing(chat.turns, reached)) || (onEligibility && meetOn.eligibility) || (onMap && meetOn.map));
  /* Save is the site menu's one button (21 Nov 2026). On a phone an open panel covers the menu, so it counts only while no panel is open. */
  const saveInView = onConsole && somethingOnRecord(visit) && (!narrow || drawer === null);
  /* A page with a form of its own — the interest form, and the supporters page from 18 Nov 2026 — makes its Send the blue one. */
  const blue = blueButton({ meet: meetInView, save: saveInView, form: onInterest || onSupporters });

  /* THE ONE SAVE DOOR — the maintainer's word of 21 Nov 2026
     (src/components/SaveDoor.tsx): the site menu's one button, Sign up until
     something is on the record and Save after, with the team box under it. */
  const saveDoor: SaveDoor = {
    show: somethingOnRecord(visit),
    sealing,
    onSeal,
    showPerson,
    person,
    onPerson: setPerson,
  };

  return (
    <div
      className="wb-app"
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--paper)',
        color: 'var(--ink)',
      }}
    >
      {/* THE TOP BAR, on every page (the new look of 3 Dec 2026, rule 1): core's, 66 pixels tall. The bright blue bar of the free
          screening on the console, the white public bar on the Agent Commons and the pages under it. src/components/SiteBar.tsx. */}
      <SiteBar
        kind={onConsole ? 'free' : 'public'}
        page={page}
        onPage={goTo}
        buttonBlue={blue === 'save' || blue === 'signup'}
        save={onConsole ? saveDoor : undefined}
      />

      {/* THE TWO PAGES STACK, and the one you are not on is hidden, not
          unmounted — see the note at the head of this file. */}
      <div className="wb-pages" style={{ flex: 1, minHeight: 0, position: 'relative' }}>
      {/* The rail is fixed; the column beside it carries the journey bar, the
          tabs, and then the centre and the right column. The centre takes no
          minimum width — a full-viewport working shell must never scroll
          sideways, and a horizontal scrollbar is a worse failure than a narrow
          map. The rail collapses instead, and the map holds a zoom floor so it
          stays readable rather than shrinking to a postage stamp. */}
      <Reached.Provider value={reached}>
      {/* Each desk's hand-off, at the end of its tab row under 1280 pixels (rules 28 and 29): the hand-offs alone. "Continue with [next agent]" is that hand-off button, in the chat (the maintainer, 2 Dec 2026); the band across the desk that named what was still open is gone. */}
      <DeskHandOff.Provider value={(here) => wayOn(here).filter((button) => button.handoff !== undefined)}>
      <RailChat.Provider value={places}>
      <AgentSpoke.Provider value={heard}>
      <AgentAbout.Provider value={about}>
      <div
        className={onConsole ? 'wb-page wb-page-console' : 'wb-page wb-page-console is-off'}
        style={{ position: 'absolute', inset: 0, display: 'flex', overflow: 'hidden', visibility: onConsole ? 'visible' : 'hidden' }}
        aria-hidden={!onConsole}
      >
        {!narrow && <NavRail {...railProps} />}

        <div style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          {/* No journey bar across the top (rule 2). Under 1280 pixels a slim row holds the buttons for the two slide-overs. */}
          {narrow && (
            <NarrowBar
              active={surface}
              menu={{ open: drawer === 'menu', onOpen: () => setDrawer('menu'), agent: { open: drawer === 'agent', onOpen: () => setDrawer('agent'), unread: drawer !== 'agent' && agentUnread } }}
            />
          )}
          {/* THE MAP'S ONE LINE (the layer readout) stood in the old menu bar; the new bar has no room for it, so it stands here,
              above the map, only while Bridget's map is in view. */}
          {onMap && mapTabOpen && status && (
            <p className="t-mono wb-map-readout" role="status">
              {status.stressError ? (
                <span style={{ color: 'var(--state-warn-text)' }}>Water stress data unavailable — basins are shown unfilled</span>
              ) : status.detailError ? (
                <span style={{ color: 'var(--state-warn-text)' }}>Detailed basins unavailable — showing the world view</span>
              ) : status.loadingDetail ? (
                'Loading detailed basins…'
              ) : visit.pin ? (
                'Click the pinned basin to unpin it, or another basin to pin that one.'
              ) : (
                'Click a basin to pin it.'
              )}
            </p>
          )}

          <div style={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden' }}>
            <main style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
              {/* THE DESK STAYS MOUNTED, hidden when off-surface, because it
                  holds Wellington's conversation. Unmounting threw the
                  transcript away when a visitor stepped to a tab he had sent
                  them to and came back — the item S4 fault, found again on
                  3 Sep 2026 in the first browser walk and fixed the same way.

                  THE OPEN SURFACE INHERITS VISIBILITY rather than setting it —
                  all four wrappers below, from 11 Sep 2026. An explicit
                  "visible" overrides the page's "hidden" above, and the desk
                  showed through the Agent Commons in slice 2's first capture.
                  The same fault, and the same fix, as the agent screen's
                  panels in slice 4. */}
              <div
                style={{ position: 'absolute', inset: 0, visibility: onDesk ? undefined : 'hidden' }}
                aria-hidden={!onDesk}
              >
                  <Desk chat={chat} context={visit.context} onTyped={onTyped} pin={visit.pin} view={heroView} onView={setHeroView} />
              </div>

              {/* BRIDGET'S SCREEN, kept mounted, hidden when off-surface — see
                  the note above. The map stands beside her chat (item A22,
                  31 Oct 2026) and is mounted for the whole visit, as it was
                  when the shell drew it here. The rail offers Quantify exactly
                  when the stage is Quantify (currentInvite), so that is what
                  tells her whether Calvin or Wellington is next. */}
              <div
                style={{ position: 'absolute', inset: 0, visibility: onMap ? undefined : 'hidden' }}
                aria-hidden={!onMap}
              >
                <BridgetScreen
                  onStatus={onStatus}
                  pin={visit.pin}
                  onPin={setPin}
                  place={visit.context.provenance.place === 'pin' ? '' : visit.context.place}
                  onNavigate={setSurface}
                  phone={phone}
                  visible={onMap}
                  invite={visit.partnersInvite}
                  onward={() => wayOnNow.current('map')}
                  onPlace={(place) => setVisit((v) => ({ ...v, context: placedContext(v.context, place, (text) => countryIsoFor(text) !== null) }))}
                  onHandedOn={() => {
                    visitRef.current = { ...visitRef.current, partnersDone: true };
                    setVisit((v) => ({ ...v, partnersDone: true }));
                  }}
                  waiting={waitsForHim('map')}
                  onWellington={wellingtonComes}
                  heAsks={heAsks}
                  onReplyToHim={replyToHim}
                  onMeet={onBridgetMeet}
                  onMapTab={setMapTabOpen}
                  record={carriedRecord(visit.context)}
                />
              </div>

              {/* PHOEBE'S SCREEN STAYS MOUNTED, hidden when off-surface, for
                  the same reason as the desk: her seat holds her conversation
                  (item S16, slice 3, 9 Sep 2026). Her worksheet is its Tool
                  tab; the shell still holds the worksheet's rows. THE LOOP —
                  7 Sep 2026: the record goes to Phoebe with every ask; her
                  verdicts come back through applyUpdates to the criteria, and
                  her row on the desk follows. */}
              <div
                style={{ position: 'absolute', inset: 0, visibility: onEligibility ? undefined : 'hidden' }}
                aria-hidden={!onEligibility}
              >
                <PhoebeScreen
                  onVerdicts={onVerdicts}
                  record={visit.context}
                  sheet={sheet}
                  onOpenMap={openMap}
                  onNavigate={setSurface}
                  visible={onEligibility}
                  eligibilityDone={phoebeDone(visit, sheet)}
                  invite={visit.eligibilityInvite}
                  onward={() => wayOnNow.current('eligibility')}
                  onHandedOn={() => {
                    visitRef.current = { ...visitRef.current, eligibilityHanded: true };
                    setVisit((v) => ({ ...v, eligibilityHanded: true }));
                  }}
                  onWorkedAgain={() => {
                    const worked = (c: VisitContext): VisitContext => ({ ...c, readingsOff: false });
                    visitRef.current = { ...visitRef.current, context: worked(visitRef.current.context) };
                    setVisit((v) => ({ ...v, context: worked(v.context) }));
                  }}
                  waiting={waitsForHim('eligibility')}
                  onWellington={wellingtonComes}
                  heAsks={heAsks}
                  onReplyToHim={replyToHim}
                  onMeet={onPhoebeMeet}
                  eligibilityLine={recordEligibilityLine(record)}
                />
              </div>

              {/* CALVIN'S SCREEN, kept mounted like the others so its tab
                  stays where the visitor left it. His carbon calculator is its
                  Tool tab; when the agent map closes his desk (J4), what would
                  change it stands in the calculator's place. */}
              <div
                style={{ position: 'absolute', inset: 0, visibility: onQuantification ? undefined : 'hidden' }}
                aria-hidden={!onQuantification}
              >
                <CalvinScreen
                  project={project}
                  counts={counts.calvin}
                  kindIs={kindIs}
                  onSummary={setCalvinSummary}
                  invite={visit.quantifyInvite}
                  wayOn={wayOn('quantification')}
                  waiting={waitsForHim('quantification')}
                  visible={onQuantification}
                  onTold={calvinTold}
                  onDone={calvinEnded}
                  onward={() => wayOnNow.current('quantification')}
                  onWellington={wellingtonComes}
                  heAsks={heAsks}
                  onReplyToHim={replyToHim}
                  closed={closed.calvin ? <NotCalled pathway="carbon" reading={facts.pathways.carbon} onCommons={() => goTo('commons')} /> : null}
                />
              </div>

              {/* VIOLET'S DESK, her own from 23 Nov 2026 (J5). What she gives
                  back is the shell's, in the visit, as it was. */}
              <div
                style={{ position: 'absolute', inset: 0, visibility: onWater ? undefined : 'hidden' }}
                aria-hidden={!onWater}
              >
                <VioletScreen
                  record={facts}
                  counts={counts.violet}
                  kindIs={kindIs}
                  onWater={setWater}
                  invite={visit.waterInvite}
                  wayOn={wayOn('water')}
                  waiting={waitsForHim('water')}
                  visible={onWater}
                  onTold={violetTold}
                  onDone={violetEnded}
                  onward={() => wayOnNow.current('water')}
                  onWellington={wellingtonComes}
                  heAsks={heAsks}
                  onReplyToHim={replyToHim}
                  closed={noCalculatorFor(map, 'violet') ? <NoCalculatorYet /> : closed.violet ? <NotCalled pathway="vwba" reading={facts.pathways.vwba} onCommons={() => goTo('commons')} /> : null}
                />
              </div>
              </div>
            </main>

            {/* THE RIGHT RAIL BELONGS TO THE SPECIALIST AGENTS, beside their own tools (the new look, rules 5 and 8): core's slim head
                (the tile, the name, the role, "About" at the right, under a 3-pixel line in the agent's colour) over the agent's
                one continuous chat, in the place the desk in view draws it into (src/chat/railChat.ts). The team lead is the hero in
                the centre, so his screen has no right rail at all. Save is in the top bar, so it is reachable from every step. Under
                1280 pixels this same rail is the agent's slide-over, opened from the slim bar (base.css), and it stays mounted so no
                conversation is lost. */}
            <div
              id="wb-agent-rail"
              className={`wb-right-rail wb-drawer wb-drawer-right${onDesk ? ' is-none' : ''}${drawer === 'agent' ? ' is-open' : ''}`}
              {...(narrow ? { role: 'dialog', 'aria-label': agentName, 'aria-hidden': drawer !== 'agent' } : {})}
            >
              {narrow && (
                <div className="wb-agent-rail-top">
                  <button type="button" className="wb-drawer-close wb-agent-rail-close" onClick={closeDrawer} aria-label="Close the chat">
                    Close
                  </button>
                </div>
              )}
              {!onDesk && (
                <AgentHead
                  agent={AGENT_OF_DESK[surface as (typeof RAILED)[number]]}
                  picture={who ? <AgentFace portrait={who.portrait} name={who.name} size={34} /> : undefined}
                  /* ABOUT [NAME] (3 Dec 2026): the agent's Knowledge pack and Credentials, shown in the centre. */
                  onAbout={() => {
                    setAbout(surface, aboutShown[surface] !== true);
                    /* Under 1280 pixels the rail is a slide-over: it closes, so the centre it just changed is in view. */
                    if (narrow) setDrawer(null);
                  }}
                />
              )}
              <div className="wb-rail-chat">
                {RAILED.map((desk) => (
                  <div
                    key={desk}
                    ref={placeRefs[desk]}
                    className={desk === surface ? 'wb-rail-chat-place is-active' : 'wb-rail-chat-place'}
                    aria-hidden={desk !== surface}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* THE JOURNEY UNDER 1280 PIXELS (the shared console page, rule 26; the agent has its own slide-over, above): the steps and the
            rail, in one panel that slides over the page from the slim bar's menu button. The shade behind closes it. The desk's tabs
            and its hand-off stay on the page (rule 29, 29 Nov 2026). */}
        {narrow && (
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
            {/* The journey, as core draws it, with the foot: the menu links, Register your interest, the scope sentence and the sign-up line.
                There is no phase bar to show first (rule 2). */}
            <section className="wb-console-menu-part">
              <NavRail {...railProps} embedded />
            </section>
          </div>
        )}
        {narrow && drawer !== null && <div className="wb-scrim" aria-hidden onClick={closeDrawer} />}
      </div>
      </AgentAbout.Provider>
      </AgentSpoke.Provider>
      </RailChat.Provider>
      </DeskHandOff.Provider>
      </Reached.Provider>

      {/* THE AGENT COMMONS (item S18, slices 2 and 3): the shelf, and a pack
          opened on its holder's screen, alone. No left rail, no journey bar,
          no crew column, no record and no save button, because the Commons
          holds no visit and an agent there stands on its own — maintainer's
          ruling, 11 Sep 2026. */}
      <main
        className={onCommons ? 'wb-page wb-page-commons' : 'wb-page wb-page-commons is-off'}
        style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', visibility: onCommons ? 'visible' : 'hidden' }}
        aria-hidden={!onCommons}
      >
        <Commons path={path} navigate={navigate} />
      </main>

      {/* REGISTER YOUR INTEREST — a third page at /interest, approved
          16 Nov 2026. Like the Commons it holds no visit; the console stays
          mounted, hidden, so a visit in progress survives the step away. */}
      <main
        className={onInterest ? 'wb-page wb-page-commons' : 'wb-page wb-page-commons is-off'}
        style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', visibility: onInterest ? 'visible' : 'hidden' }}
        aria-hidden={!onInterest}
      >
        <InterestPage shown={onInterest} onSupporters={() => navigate(pathForPage('supporters'))} />
      </main>

      {/* SUPPORTERS — a fourth page at /supporters, approved 16 Nov 2026 on
          #176: only entries the maintainer approved, reached from the Commons
          and the interest form. Like them it holds no visit. */}
      <main
        className={onSupporters ? 'wb-page wb-page-commons' : 'wb-page wb-page-commons is-off'}
        style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', visibility: onSupporters ? 'visible' : 'hidden' }}
        aria-hidden={!onSupporters}
      >
        <SupportersPage shown={onSupporters} />
      </main>
      </div>

      {/* S21 — the screening report, print-only; "Export screening report"
          in the left rail opens the print dialog on it. */}
      {/* Core's one report frame (core 0.6.4, rules 45 to 52), with each agent's part. A calculator counts only where it was
          called and its figure shows here; a closed desk's figure is never in the report. */}
      <ScreeningReport record={record} pin={visit.pin} carbon={carbon !== null} water={counted.water !== null} />
    </div>
  );
}

