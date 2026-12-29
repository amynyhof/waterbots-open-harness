/**
 * Phoebe's screen — her seat on the agent screen. Item S16, slice 3,
 * 9 Sep 2026. It replaces PhoebePanel, her dock on the right, which is
 * retired; the crew rail with the save button stands where it stood.
 *
 * THIS FILE IS IDENTITY, WIRING AND HER SIDE EFFECT, and nothing else. The
 * screen (src/screen/AgentScreen.tsx) draws the tabs; ScreenChat draws the
 * conversation; the transcript and every citation are the chat layer's. Her
 * conversation, in bubbles on her Anemone tint, is in the right rail (from
 * 2 Dec 2026, rules B1 and B2). Her tabs: Tool, the
 * eligibility worksheet, which the shell still holds so her verdicts and its
 * rows cannot disagree; Knowledge pack, every approved card set in both her
 * packs, water then carbon, assembled from her package (@waterbots/phoebe) so every
 * word is a committed card's — the two water sets she reads from today and
 * the five she does not yet, said so on the tab (23 Sep 2026);
 * Credentials, exam and scores only, honest that no exam has been sat.
 *
 * THE CONVERSATION IS HELD HERE, by her seat — one conversation per agent,
 * and a frame never starts its own. The screen and the chat are frames.
 *
 * THE SIDE EFFECT IS HERS, SO IT LIVES HERE. Phoebe moves worksheet rows when
 * an answer lands. That happens inside `ask` below, before the turn is handed
 * back, and the layer never learns that worksheets exist. THE LOOP — 7 Sep
 * 2026: the record goes to Phoebe with every ask; her verdicts come back
 * through onCriteriaUpdate to the criteria, and her row on the desk follows.
 *
 * THE HAND-BACK IS A FIELD, AND THIS SEAT ACTS ON IT — contract line 8, item
 * A15. When her answer sets handBack to "wellington" — her part done, or the
 * question out of her lane — Wellington joins this chat with the next step
 * and its button (the maintainer's ruling of 14 Nov 2026), built from the field
 * and never from her prose.
 *
 * NO OPENING PARAGRAPH. The dock carried a "Where to start" paragraph above
 * an empty conversation; the desk lost its intro paragraph on 8 Sep 2026 and
 * the screen follows the desk. What that paragraph said now lives where it
 * belongs: the record is on the left rail, what she reads from is on the
 * Knowledge pack tab. The beta tag beside her name is gone from 21 Nov 2026,
 * the maintainer's word: the site says it is early once, beside waterbots.ai.
 */

import type { TaskWaits } from '@waterbots/core/agentMap';
import { openAgent } from '../screen/openAgent';
import { crewMember } from '../lib/crew';
import { readKindFacts } from '@waterbots/core/projectKinds';
import type { PhoebeLearned } from '@waterbots/phoebe';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ToolFocusFrame, type ToolFocus } from '@waterbots/core/toolFocus';
import phoebePortrait from '../../brand/assets/bots/phoebe.svg';
import type { AgentHost, AgentTurn, TurnButton } from '@waterbots/core/heroChat/evidence';
import { newTurnId } from '../chat/turnId';
import { useConversation } from '@waterbots/core/heroChat/useConversation';
import {
  APPROVED_ON,
  CARBON_APPLIES,
  CARBON_ELIGIBILITY,
  CARBON_ELIGIBILITY_PARTS,
  CARBON_PACK,
  CARBON_ROUTES,
  CONSIDERATIONS,
  CONSIDERATION_GROUPS,
  CRITERIA,
  WATER_APPLIES,
  WATER_PACK,
  WATER_ROUTES,
  type AppliesCard,
  type PackInfo,
  type Phase,
  type RouteCard,
  HER_PACKS,
  applyUpdates,
  type Citation,
  type Sheet,
  type Verdicts,
} from '@waterbots/phoebe';
import { EligibilityWorksheet } from '@waterbots/phoebe/screen';
import { ToolPage, TOOL_PAGE_WORDS } from '@waterbots/core/ConsoleFrame';
import { addGivenFacts, emptyRecord, type ProjectFacts } from '@waterbots/core/record';
import '../styles/phoebe.css';
import { chipsFor, withWayOn } from '../lib/chips';
import { answersHim, hisTurn } from '../screen/useCalculatorChat';
import { askPhoebe, carriedSheet } from '../lib/phoebeClient';
import type { CarriedRecord } from '../lib/carry';
import type { Surface } from '../lib/surfaces';
import { herClass, nothingLeftToAsk, onePathDone } from '../lib/visit';
import AgentScreen from '../screen/AgentScreen';
import CredentialsTab from '../screen/CredentialsTab';
import KnowledgePackTab, {
  type PackLayer,
  type PackRow,
  type PackSection,
  type PackView,
} from '../screen/KnowledgePackTab';
import { AgentPanel } from '@waterbots/core/ConsoleFrame';
import { useSpoke } from '../chat/railChat';

export const PHOEBE: AgentHost = {
  name: 'Phoebe',
  /* One role word per agent, the crew file's (the shared console page of 26 Nov 2026, rule 7; A14). */
  role: crewMember('Phoebe').role,
  portrait: phoebePortrait,
  colourToken: '--bot-phoebe',
  composerPlaceholder: 'Tell her about your project, or ask her a question.',
  /* No line under her chat box, the maintainer's word of 13 Nov 2026, as Wellington's
     went on 12 Nov: the daily cap still says so when it is reached. */
  /* A visitor's words for what she is doing — canon rule 4, 8 Sep 2026. */
  thinkingLine: 'Phoebe is reviewing the criteria…',
  /* Her closing question is set in bold — display only, the maintainer's word,
     30 Sep 2026. Nothing about her prompt, her relay or the record changes. */
  boldClosingQuestion: true,
};

/**
 * Her one helper chip: "Learn more about …", only where she named an idea in
 * learnMore — the maintainer's word of 14 Nov 2026 (P22), which took away the
 * blue button that moved her on, the same day. A quiet chip, not blue (P24). It
 * sends a real message the visitor can see in their bubble.
 */
function learnMoreChip(learnMore: string, send: (text: string) => void): TurnButton | undefined {
  if (!learnMore) return undefined;
  return { label: `Learn more about ${learnMore}`, go: () => send(`Tell me more about ${learnMore}.`) };
}

/**
 * The chips under her latest message, from 24 Nov 2026 (src/lib/chips.ts): the
 * answers to the question she just asked, the one that opens her tool where she
 * points at it (the Commons only: on the console her tool is in the centre beside her chat, so a chip that only opens a tab
 * is gone, 2 Dec 2026), then her one helper. Shared by the console and the Commons.
 */
export function phoebeButtons(
  answer: { answers: readonly string[]; learnMore: string; showTool: boolean },
  send: (text: string) => void,
  tool: { label: string; open: () => void } | null
): TurnButton[] | undefined {
  return chipsFor({
    answers: answer.answers,
    send,
    tab: answer.showTool ? tool : null,
    helper: learnMoreChip(answer.learnMore, send),
  });
}

export default function PhoebeScreen({
  onVerdicts,
  onHeard,
  record,
  carried,
  sheet,
  visible,
  eligibilityDone,
  invite = '',
  onWellington,
  waits,
  onHost,
  eligibilityLine,
  onward,
  onHandedOn,
  onWorkedAgain,
  heAsks,
  onReplyToHim,
}: {
  onVerdicts: (verdicts: Verdicts) => void;
  /** What the visitor told her about the project, for the one record (Phoebe 0.10.3). */
  onHeard: (learned: PhoebeLearned) => void;
  /** The project's facts as the one record holds them: her class is read from them. */
  record: ProjectFacts;
  /** The one record as it travels, read as each turn is sent (src/lib/carry.ts). */
  carried: () => CarriedRecord | null;
  /** The worksheet as the shell holds it, per pack and per row. */
  sheet: Sheet;
  onNavigate: (surface: Surface) => void;
  /** True while Eligibility is the visible step — first-open runs then, not on mount. */
  visible: boolean;
  /** Every criterion has a verdict — she should send them back to Wellington. */
  eligibilityDone: boolean;
  /**
   * Wellington's handoff line, shown at the top of her page before her hello —
   * the maintainer's word of 14 Nov 2026 (W22). Display only: it is his real
   * words with his face, and it is never sent to her as one of her turns.
   */
  invite?: string;
  /** True while he is writing that line: she waits for it, so it heads her page whatever way the visitor came (24 Nov 2026). */
  /** Brings Wellington into her chat with the next step, once her part is done. */
  onWellington?: (at: Surface, composerId: string) => Promise<AgentTurn | null>;
  /** Set while this agent's task is not ready (core's `taskWaits`): it says what it does and starts nothing, and Wellington hosts here. */
  waits?: TaskWaits | null;
  /** He hosts in this chat, once, when the page opens while the task waits. */
  onHost?: (at: Surface, composerId: string) => Promise<AgentTurn | null>;
  /** Wellington has asked something here, so the visitor's next words are for him (25 Nov 2026). */
  heAsks?: () => boolean;
  onReplyToHim?: (text: string, at: Surface, composerId: string) => Promise<AgentTurn | null>;
  /** "N of M criteria met", from her package (`recordEligibilityLine`): it sits on the eligibility check's own card, not in the rail (rule 10). Null until she has a criterion to ask about. */
  eligibilityLine: string | null;
  /** The buttons to what comes next, under her replies once her step is done (core's `turnButtons`, src/lib/turnButtons.ts). */
  onward?: () => TurnButton[];
  /** Tells the shell her step is ended: she handed the visitor on with a path done or closed (24 Nov 2026). */
  onHandedOn?: () => void;
  /** Tells the shell she has worked her readings out again, after a fact they rest on changed (core 0.5.0). */
  onWorkedAgain?: () => void;
}) {

  /* WELLINGTON COMES TO YOU — the maintainer's ruling of 14 Nov 2026. When her
     answer sets handBack (her part done, or a question not hers) he joins this
     chat with the next step and its button, under his own face, where a link
     back to the desk used to be. No agent sends the visitor back to him. */
  /* Whether her check waits, read when a turn is sent. */
  const waitsRef = useRef(waits);
  waitsRef.current = waits;

  async function wellingtonJoins() {
    if (!onWellington) return;
    const turn = await onWellington('eligibility', 'wb-phoebe-composer');
    if (turn) chatRef.current.append([hisTurn(turn, heAsks, (text) => void chatRef.current.sendText(text))]);
    else joined.current = false;
  }
  const joined = useRef(false);

  /* The card sets she has been given this visit. Staged loading (ruling R6)
     sends only what the visit has reached, and a set she has already used must
     not vanish from under her, so the console remembers what came back and
     sends it with the next ask. It is visit state, not memory: a reload clears
     it with everything else. */
  const loaded = useRef<string[]>([]);
  /* The one fact her last reply asked for, so the visitor's next words are read as its answer (Phoebe 0.10.3). */
  const asked = useRef<string | undefined>(undefined);
  /* THE TOOL FOLLOWS HER (core 0.8.0): the row she names in her answer is scrolled into view and marked. Visit state, never kept. */
  const [focus, setFocus] = useState<ToolFocus | null>(null);

  async function ask(
    history: { role: 'user' | 'agent'; text: string }[],
    signal: AbortSignal,
    meta?: { opened?: boolean; introduced?: boolean },
    onLive?: (text: string | null) => void
  ): Promise<AgentTurn> {
    const last = history[history.length - 1];
    if (!meta?.opened && last?.role === 'user' && answersHim(chatRef.current.turns, heAsks)) {
      const his = await onReplyToHim?.(last.text, 'eligibility', 'wb-phoebe-composer');
      if (his) return hisTurn(his, heAsks, (text) => void chatRef.current.sendText(text));
    }
    const sent = carried();
    const answer = await askPhoebe(
      history.map(({ role, text }) => ({
        role: role === 'agent' ? ('assistant' as const) : ('user' as const),
        content: text,
      })),
      sent,
      signal,
      /* The rows go with every ask — contract line 3, 21 Sep 2026 — so she
         sees what is filled in and what is still missing. */
      {
        opened: meta?.opened === true,
        introduced: meta?.opened === true && meta.introduced === true,
        waits: waitsRef.current ?? null,
        eligibilityDone,
        sheet: carriedSheet(sheet, HER_PACKS),
        read: { sheet, gsClass: herClass(record) },
        loaded: loaded.current,
        asked: asked.current,
        door: 'free-site',
        /* Her reply shows as it is written (13 Nov 2026). */
        onLive,
      }
    );

    if (answer.loaded) loaded.current = answer.loaded;
    asked.current = answer.asking;
    /* WHAT THE VISITOR TOLD HER goes into the one record, before anything reads it. */
    if (answer.context) onHeard(answer.context);
    const kindNow = answer.context ? addGivenFacts({ ...emptyRecord(), facts: record }, 'phoebe', readKindFacts(answer.context)).record.facts : record;
    if (meta?.opened !== true) setFocus(answer.focus);
    /* She was told a fact changed, and this turn worked every reading out again: her results go on the record, and the
       mark comes off (`addPhoebeResults`, phoebe 0.2.0). Her first hello sets nothing, so it clears nothing. */
    if (sent?.again && meta?.opened !== true) onWorkedAgain?.();

    /* Her side effect, fired before the turn is returned so a failed request
       never half-moves the worksheet. */
    const moved = answer.rows.length > 0 || answer.pathways.length > 0;
    if (moved || answer.sorts.length > 0) {
      onVerdicts({ rows: answer.rows, pathways: answer.pathways, sorts: answer.sorts });
    }

    /* He joins once her answer has landed, from the field alone. */
    /* HE COMES AT THE END OF HER STEP, EVERY TIME (24 Nov 2026). It hung on her remembering the field. Where nothing
       is left for her to ask, and she was told so on this ask, he comes whether or not she set it, once. */
    const done = eligibilityDone && nothingLeftToAsk(sheet, herClass(kindNow)) && meta?.opened !== true && !joined.current;
    const joins = answer.handBack === 'wellington' || done;
    const after = applyUpdates(sheet, {
      rows: answer.rows,
      pathways: answer.pathways,
      sorts: answer.sorts,
    });
    if (answer.handBack === 'wellington' && !answer.abstained && onePathDone(after, herClass(kindNow))) onHandedOn?.();
    if (joins) {
      /* Coming for a question that is not hers, part-way, is not the end of her step. */
      if (nothingLeftToAsk(after, herClass(kindNow))) joined.current = true;
      window.setTimeout(() => void wellingtonJoins(), 0);
    }

    return {
      role: 'agent',

      id: newTurnId(),
      text: answer.reply,
      /* No citations in her chat, the maintainer's word of 12 Nov 2026: they
         stay on the worksheet rows, beside the row each one supports. What she
         cites still travels in answer.evidence; the chat just does not draw it,
         and a stray marker is dropped from the text for want of evidence. */
      evidence: [],
      abstained: answer.abstained,
      /* No line under her turn (Phoebe 0.3.0, the shared console page of 26 Nov 2026, rule 2):
         her progress is data for the left rail (worksheetTally), never a line in the chat. */
      /* The chips that answer what she just asked, then "Learn more about …" where
         she named an idea (P22). No helper under her first hello, and nothing once
         she has handed back, because his buttons come next. */
      ...(joins
        ? {}
        : {
            buttons: withWayOn(
              phoebeButtons(
                meta?.opened ? { ...answer, learnMore: '', showTool: false } : answer,
                (text) => void chatRef.current.sendText(text),
                null
              ),
              nothingLeftToAsk(after, herClass(kindNow)) ? onward?.() : undefined
            ),
          }),
    };
  }

  const chat = useConversation(ask, PHOEBE.name);
  useSpoke('eligibility', chat.turns);

  const opened = useRef(false);
  const chatRef = useRef(chat);
  chatRef.current = chat;
  useEffect(() => {
    if (!visible || opened.current) return;
    opened.current = true;
    /* Her own opening, and nothing of his above it (the maintainer, 16 Dec): when he handed the person to her, she does not say who she is. */
    const host = waitsRef.current && onHost ? onHost : null;
    void openAgent(
      () => chatRef.current.askOpened({ opened: true, introduced: invite.trim() !== '' }),
      host === null ? null : () => host('eligibility', 'wb-phoebe-composer'),
      (his) => chatRef.current.append([hisTurn(his, heAsks, (text) => void chatRef.current.sendText(text))])
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when her page first shows; the wait and his host are read as they stand then.
  }, [visible, invite]);

  return (
    <AgentScreen
      host={PHOEBE}
      toolLabel={TOOL_PAGE_WORDS['eligibility-check'].title}
      tabs={{
        chat: (onAbout) => <AgentPanel host={PHOEBE} chat={chat} composerId="wb-phoebe-composer" {...(onAbout ? { onAbout } : {})} />,
        tool: (
          <div className="wb-phoebe-tool">
            {/* CORE'S CENTRE FRAME (the new look, rule 3): a title, one quiet line, and one white card. The worksheet draws no Save
                or Export of its own, and the screening's Export is the rail's, so the card's title row holds no second action. No quiet
                line of this site's about the check filling in as you talk (core 0.8.4, Phoebe 0.10.4): her worksheet says it. */}
            {/* IN CORE'S TOOL PAGE (one console, round 2). Her worksheet carries its own title, so the card has none (`cardTitle={null}`). */}
            <ToolPage tool="eligibility-check" cardTitle={null} notes>
            {eligibilityLine && <p className="wb-card-count">{eligibilityLine}</p>}
            <ToolFocusFrame focus={focus}>
              <EligibilityWorksheet
                sheet={sheet}
                gsClass={herClass(record)}
                herPacks={HER_PACKS}
                portrait={phoebePortrait}
                resetsOnReload
                focusKey={focus?.key ?? null}
              />
            </ToolFocusFrame>
            </ToolPage>
          </div>
        ),
        pack: <KnowledgePackTab view={PHOEBE_PACK} />,
        credentials: <CredentialsTab host={PHOEBE} />,
      }}
    />
  );
}

/* --------------------------------------------------------------------------
   Her Knowledge Pack, assembled from the registry — every approved set in
   both packs, water then carbon, one row per card (build-order step 1,
   23 Sep 2026, rulings R1 to R5). The version, the document name, the source
   and the canonical link are read from the packs' own files, never re-typed.
   The carbon cards are shown and not yet read by her, and the tab says so
   (R3); the line is struck at build-order step 3.
   -------------------------------------------------------------------------- */

const FIRST = CRITERIA[0].citation;
const FIRST_CARBON = CARBON_ELIGIBILITY[0].citation;

const EVIDENCE_HEADING = 'What a project owner would be asked to show';

/** The pack's source line, in the words of its eligibility file's source table. */
function sourceLine(pack: PackInfo, citation: Citation): ReactNode {
  return (
    <>
      {pack.source.document}. {citation.version}. {pack.source.publisher}. Every card is reworded in
      our own words and cites its section and page. Canonical link:{' '}
      <a className="wb-row-action" href={citation.href} target="_blank" rel="noopener noreferrer">
        {citation.href.replace(/^https?:\/\//, '')}
      </a>
    </>
  );
}

/** The Phase layer is drawn only when the card carries a "Kept up by" clause; the word is the row's tag. */
function phaseLayer(phase: Phase): PackLayer[] {
  return phase.keptUp ? [{ heading: 'Phase', text: `${phase.phase}. ${phase.keptUp}` }] : [];
}

function appliesRow(prefix: string, card: AppliesCard): PackRow {
  return {
    id: `${prefix}-applies-${card.id}`,
    badge: card.id,
    title: card.title,
    layers: [
      { heading: 'The test in plain words', text: card.test },
      { heading: 'Applies to', text: card.appliesTo },
      { heading: EVIDENCE_HEADING, bullets: card.evidence },
      { heading: card.ifNo.heading, text: card.ifNo.text },
    ],
    citation: card.citation,
    moreLinks: card.moreLinks,
  };
}

function routeRow(prefix: string, card: RouteCard): PackRow {
  return {
    id: `${prefix}-routes-${card.id}`,
    badge: card.id,
    title: card.title,
    layers: [
      { heading: 'The gap', text: card.gap },
      { heading: 'The route in plain words', text: card.route },
      { heading: 'What it does not promise', text: card.notPromise },
    ],
    citation: card.citation,
    moreLinks: card.moreLinks,
  };
}

const approved = (date: string) => `approved ${date}`;

const WATER_SECTION: PackSection = {
  key: 'water',
  label: 'Volumetric water benefits pathway',
  tags: [FIRST.document],
  version: WATER_PACK.version,
  source: sourceLine(WATER_PACK, FIRST),
  sets: [
    {
      label: `APPLIES · ${WATER_APPLIES.length} QUESTIONS · DOES THIS PATHWAY APPLY?`,
      approved: approved(APPROVED_ON.waterApplies),
      rows: WATER_APPLIES.map((c) => appliesRow('water', c)),
    },
    {
      label: `ELIGIBILITY · ${CRITERIA.length === 6 ? 'SIX' : CRITERIA.length} CRITERIA, ALL MUST BE MET`,
      approved: approved(APPROVED_ON.waterEligibility),
      rows: CRITERIA.map((c) => ({
        id: `water-eligibility-${c.number}`,
        badge: String(c.number),
        title: c.title,
        tag: c.phase.phase,
        layers: [
          { heading: 'The rule in plain words', text: c.rule },
          { heading: 'Can it be fixed?', text: c.fixable.text },
          ...phaseLayer(c.phase),
          { heading: EVIDENCE_HEADING, bullets: c.evidence },
        ],
        citation: c.citation,
        moreLinks: c.moreLinks,
      })),
    },
    ...CONSIDERATION_GROUPS.map((group, i) => ({
      label: `FEASIBILITY · ${group.label.toUpperCase()} · GUIDANCE ONLY`,
      approved: i === 0 ? approved(APPROVED_ON.waterFeasibility) : null,
      rows: CONSIDERATIONS.filter((c) => c.group === group.key).map((c) => ({
        id: `water-feasibility-${c.number}`,
        badge: `B-${c.number}`,
        title: c.title,
        layers: [
          { heading: 'The consideration in plain words', text: c.summary },
          { heading: 'Why it matters', text: c.why },
          { heading: 'How to weigh it', bullets: c.weigh },
        ],
        citation: c.citation,
      })),
    })),
    {
      label: `ROUTES · ${WATER_ROUTES.length} CITED FIXES`,
      approved: approved(APPROVED_ON.waterRoutes),
      rows: WATER_ROUTES.map((c) => routeRow('water', c)),
    },
  ],
};

const CARBON_SECTION: PackSection = {
  key: 'carbon',
  label: 'Carbon pathway',
  tags: [FIRST_CARBON.document],
  version: CARBON_PACK.version,
  source: sourceLine(CARBON_PACK, FIRST_CARBON),
  sets: [
    {
      label: `APPLIES · ${CARBON_APPLIES.length} QUESTIONS · DOES THIS PATHWAY APPLY?`,
      approved: approved(APPROVED_ON.carbonApplies),
      rows: CARBON_APPLIES.map((c) => appliesRow('carbon', c)),
    },
    ...CARBON_ELIGIBILITY_PARTS.map((part, i) => ({
      label: `ELIGIBILITY · ${part.label.toUpperCase()} · ${part.range}`,
      approved: i === 0 ? approved(APPROVED_ON.carbonEligibility) : null,
      rows: CARBON_ELIGIBILITY.filter((c) => c.part === part.key).map((c) => ({
        id: `carbon-eligibility-${c.id}`,
        badge: c.id,
        title: c.title,
        tag: c.phase.phase,
        layers: [
          { heading: 'The rule in plain words', text: c.rule },
          { heading: 'Can it be fixed?', text: c.fixable.text },
          ...phaseLayer(c.phase),
          { heading: 'Applies to', text: c.appliesTo },
          { heading: 'External standard', text: c.external },
          { heading: EVIDENCE_HEADING, bullets: c.evidence },
        ],
        citation: c.citation,
        moreLinks: c.moreLinks,
      })),
    })),
    {
      label: `ROUTES · ${CARBON_ROUTES.length} CITED FIXES`,
      approved: approved(APPROVED_ON.carbonRoutes),
      rows: CARBON_ROUTES.map((c) => routeRow('carbon', c)),
    },
  ],
};

export const PHOEBE_PACK: PackView = {
  heading: "Phoebe's Knowledge Pack",
  /* THE HONEST LINE IS GONE, 25 SEP 2026. It said she read the water pathway
     today and the carbon cards were shown but not hers. Both packs are hers
     from build-order step 3, pull request B, so the line stopped being true
     and was removed rather than reworded. Ruling R3 of 23 Sep 2026 asked for
     it only while it was true; the old wording is in the pack CHANGELOG. */
  note:
    'Phoebe reads both pathways from these cards. A set she has not been given on a turn is one ' +
    'she asks for; she never answers from a card that is not in front of her.',
  sections: [WATER_SECTION, CARBON_SECTION],
  /* Two sets are drafted and wait for the maintainer's grading; neither is
     committed and Phoebe does not read a draft. Named here so the tab is
     honest about what she does not yet hold; parked until after v1 (item K1).
     Struck when they are graded. */
  drafts: [
    { badge: 'C', title: 'Activity types, Appendix C' },
    { badge: 'G', title: 'Definitions, the glossary' },
  ],
  evals: true,
};
