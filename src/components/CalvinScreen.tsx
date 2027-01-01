/**
 * Calvin's screen — the calculator's seat on the agent screen. Item S16,
 * slice 4, 9 Sep 2026. It replaces CalvinPanel, his dock on the right, which
 * is retired; the crew rail with the save button stands where it stood.
 *
 * HIS CHAT IS LIVE FROM 25 NOV 2026 (the shared console behaviours, item 9): the screen opens on it, Wellington's line
 * heads it, and his calculator fills as the visitor answers (src/screen/useCalculatorChat.ts). In the Agent Commons it
 * is not, so his seat there still opens on Tool with the one plain line.
 *
 * THE DOCK'S CAVEAT STRIP IS NOT CARRIED OVER, and nothing is lost by that:
 * the worksheet says it is a first screening, not an official decision, on
 * its method strip and on the result, beside the consultant-review tag
 * (wording of 14 Nov 2026), wherever a figure renders. The
 * strip was a second statement of the same thing beside the first.
 *
 * HIS KNOWLEDGE PACK IS HIS CALCULATOR, THE OPEN CORE'S. Calvin carries no rule
 * cards: one row per version of the method, from @waterbots/calvin. Violet's D-3
 * moved to her own desk on 23 Nov 2026 (VioletScreen.tsx, J5). Each wears its
 * package's version (src/lib/calvinProject.ts, held to the lockfile
 * by scripts/check-calvin-package.mjs). The Evals section sits at the foot of
 * the tab (ruling R5), the same sentence every agent's tab carries.
 *
 * THERE IS NO "NEXT PHASE" ON QUANTIFY. The phase after it is Plan, which
 * opens with a saved project, so the way on is the save button at the foot
 * of the crew rail — the proposal's fourth slice, approved 8 Sep 2026.
 *
 * HIS ACCENT IS REEF from 31 Oct 2026, the maintainer's ruling; it was Plum,
 * Reggie's, by a knowing exception from 31 Aug. It is read from his token as
 * ever, and it never carries text: his text is Deep Reef, from 1 Nov 2026
 * (src/styles/tokens.css).
 */

import type { TaskWaits } from '@waterbots/core/agentMap';
import { crewMember } from '../lib/crew';
import { useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import type { CalcState, CalculatorState, CalvinProject } from '@waterbots/calvin/screen';
import type { Place } from '@waterbots/core/places';
import type { GivenFacts } from '@waterbots/core/record';
import { GS4GG_CALCULATOR_VERSION } from '@waterbots/calvin/engine';
import calvinPortrait from '../../brand/assets/bots/calvin.svg';
import type { AgentHost, AgentTurn, TurnButton } from '@waterbots/core/heroChat/evidence';
import type { CalculatorAnswer } from '../lib/calculatorClient';
import type { CarriedRecord } from '../lib/carry';
import type { Surface } from '../lib/surfaces';
import AgentScreen from '../screen/AgentScreen';
import CredentialsTab from '../screen/CredentialsTab';
import KnowledgePackTab, { type PackView } from '../screen/KnowledgePackTab';
import { AgentPanel, ToolPage, TOOL_PAGE_WORDS } from '@waterbots/core/ConsoleFrame';
import type { FrameTab } from '@waterbots/core/moduleFrame';
import { handOffBar } from '../lib/frameHandOff';
import { useSpoke } from '../chat/railChat';
import { settled, useCalculatorChat } from '../screen/useCalculatorChat';
import { RailNotCalled } from './NotCalled';
import type { NotCalled as Because } from '@waterbots/core/agentMap';
import { CalvinCarbon, type CalvinSummary } from './CalvinCalculator';
import { CALVIN_PACKAGE_VERSION, CALVIN_RELEASE } from '../lib/calvinProject';
import { GS_SDWS_LEGACY_V1, GS_SDWS_PAA_V2 } from '../lib/gsSdws';

export const CALVIN: AgentHost = {
  name: 'Calvin',
  /* One role word per agent, the crew file's (the shared console page of 26 Nov 2026, rule 7; A14). */
  role: crewMember('Calvin').role,
  portrait: calvinPortrait,
  colourToken: '--bot-calvin',
  nameToken: '--bot-calvin-text',
  composerPlaceholder: 'Reply to Calvin',
  thinkingLine: 'Calvin is working it out…',
};

/** The one plain line — ruling 1, 9 Sep 2026. A visitor's words. In the Agent Commons alone from 25 Nov 2026. */
export const CALVIN_NOT_LIVE_LINE =
  'Calvin is not answering here yet. The calculator works: type in what you know.';

/**
 * THE TOOL TAB HOLDS HIS CARBON CALCULATOR, the open core's (CalvinCalculator.tsx), locked to ex-ante.
 * FROM 23 NOV 2026 THE OLD WATER CHIP IS GONE (J5): Violet is her own crew member and her D-3 screen is on
 * her own desk (VioletScreen.tsx), which moved out of here whole. With one calculator there is nothing to choose,
 * so the row of chips went with it.
 */
export function CalvinTool({
  project,
  header,
  onSummary,
  place,
  screening = false,
  seat,
  onInputs,
  asking,
  onOpenRecord,
  onProgress,
}: {
  project: CalvinProject;
  /** The boxes as the person left them, for the save (`calvinPack`). */
  onInputs?: (inputs: CalcState) => void;
  /** Where Calvin is working: the Free site or the Agent Commons (J2). */
  place: Place;
  header?: (missing: string[]) => ReactNode;
  onSummary?: (summary: CalvinSummary) => void;
  /** On the console's Quantify step, not the Commons: the left rail's screening report is the one export. */
  screening?: boolean;
  /** The calculator as it stands, for his chat. */
  seat?: MutableRefObject<CalculatorState | null>;
  /** The key his chat is asking about: that box is marked. */
  asking?: string | null;
  /** Opens the project record, beside the facts his screen reads from it. */
  onOpenRecord?: () => void;
  /** His count of performance values given, for the tool page's header. */
  onProgress?: (progress: { done: number; total: number }) => void;
}) {
  return (
    <div>
      <CalvinCarbon project={project} header={header} onSummary={onSummary} screening={screening} place={place} seat={seat} {...(onInputs ? { onInputs } : {})} asking={asking ?? null} {...(onOpenRecord ? { onOpenRecord } : {})} {...(onProgress ? { onProgress } : {})} />
    </div>
  );
}

export default function CalvinScreen({
  project,
  counts,
  carried,
  onSummary,
  closed = null,
  notCalled = null,
  invite = '',
  wayOn = [],
  visible,
  onTold,
  onDone,
  onward,
  calcTabs,
  onWellington,
  waits,
  onHost,
  heAsks,
  onReplyToHim,
  onInputs,
  onOpenRecord,
}: {
  project: CalvinProject;
  /** Opens the project record (Wellington's desk), from the facts strip on his screen. */
  onOpenRecord?: () => void;
  /** The boxes as the person left them, handed to the shell for the save (`calvinPack`). */
  onInputs: (inputs: CalcState) => void;
  /** Whether the kind of project gives a figure: core's answer, from the record (25 Nov 2026). */
  counts: boolean;
  /** The project's facts as the record holds them, which the relay works out what the agent does from (core 0.4.0). */
  carried: () => CarriedRecord | null;
  /** The figure and the facts still needed, handed to the shell so the crew panel and the report read them. */
  onSummary: (summary: CalvinSummary) => void;
  /** What his desk shows in place of the calculator when core closes it (`calculatorsShown`). */
  closed?: ReactNode;
  /** Why the map does not call Calvin, when it does not: its reason goes under core's line in the rail. */
  notCalled?: Because | null;
  /** Wellington's hand-off line, at the head of his desk (24 Nov 2026). */
  invite?: string;
  /** True while he is writing it. */
  /** The buttons to what comes next (core's `turnButtons`, src/lib/turnButtons.ts). */
  wayOn?: TurnButton[];
  /** True while Quantify, on his desk, is the step in view: he speaks first then, not on mount. */
  visible: boolean;
  /** Writes what the visitor told him to the visit, and returns a message for each number refused. A kind of project their
      words no longer fit comes off the record. */
  onTold: (given: GivenFacts) => string[];
  /** His part is done: a figure that came from the visitor's answers. */
  onDone: () => void;
  /** The way on, read when his answer lands. */
  onward: () => TurnButton[];
  /** One tab per calculator when both are called (the module frame, 29 Dec 2026). */
  calcTabs?: readonly FrameTab[];
  onWellington: (at: Surface, composerId: string) => Promise<AgentTurn | null>;
  /** Set while this agent's task is not ready (core's `taskWaits`): it says what it does and starts nothing, and Wellington hosts here. */
  waits?: TaskWaits | null;
  onHost?: (at: Surface, composerId: string) => Promise<AgentTurn | null>;
  heAsks: () => boolean;
  onReplyToHim: (text: string, at: Surface, composerId: string) => Promise<AgentTurn | null>;
}) {
  const seat = useRef<CalculatorState | null>(null);
  const countsNow = useRef(counts);
  countsNow.current = counts;
  const shows = (): boolean => {
    const calc = seat.current;
    return countsNow.current && calc !== null && calc.result !== null && calc.missingFacts.length === 0 && !calc.fnrbRefusal && !calc.filedFnrbRefusal;
  };
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const { chat, composerId, asking } = useCalculatorChat({
    host: CALVIN,
    name: 'Calvin',
    desk: 'quantification',
    seat: {
      turn: (answered) => {
        const calc = seat.current;
        if (!calc) return null;
        const figure = countsNow.current ? calc.paaResult : null;
        const fnrb = figure?.provenance.find((p) => p.field === 'fNRB');
        return {
          record: carried(),
          state: calc.state,
          screen: calc.pageContext(),
          /* Opening his chat ends nothing while he still has something to ask, so he is told his figure shows once the
             visitor has answered him (the maintainer's ruling of 25 Nov 2026). */
          figure: figure !== null && answered,
          ...(figure && fnrb ? { fnrb: { value: figure.fNRB, label: fnrb.label } } : {}),
          sliders: calc.sliders,
          transition: calc.transition,
          ...(project.notCoveredYet !== undefined ? { notCoveredYet: project.notCoveredYet } : {}),
        };
      },
      apply: async (answer: CalculatorAnswer) => {
        /* The record first, so the screen follows it, and then the screen's own values. */
        const told = Object.keys(answer.facts).length > 0;
        const refused = told ? onTold(answer.facts) : [];
        await settled();
        let fill: ReturnType<CalculatorState['fill']> | undefined;
        flushSync(() => {
          fill = seat.current?.fill({ values: answer.values });
        });
        /* People served and household size are the record's, so a number he put on the screen goes there too. */
        const value = answer.values as Record<string, unknown>;
        const served = fill?.filled.includes('populationCount') && typeof value.populationCount === 'number' ? value.populationCount : undefined;
        const householdSize = fill?.filled.includes('householdSizeOverride') && typeof value.householdSizeOverride === 'number' ? value.householdSizeOverride : undefined;
        if (served !== undefined || householdSize !== undefined) onTold({ population: { ...(served !== undefined ? { served } : {}), ...(householdSize !== undefined ? { householdSize } : {}) } });
        await settled();
        const out = { refused: [...new Set([...refused, ...(fill?.refused.map((r) => r.message) ?? [])])], filled: told || (fill?.filled.length ?? 0) > 0 };
        return out;
      },
      asks: () => seat.current?.asks ?? [],
      figure: shows,
    },
    visible: visible && closed === null,
    invite,
    onward,
    onWellington,
    ...(waits ? { waits } : {}),
    ...(onHost ? { onHost } : {}),
    heAsks,
    onReplyToHim,
    onDone,
  });

  useSpoke('quantification', chat.turns);

  /* THE MODULE FRAME'S HAND-OFF BAR: the same next step as the chat's main button. */
  const bar = closed ? undefined : handOffBar(onward());

  return (
    <AgentScreen
      host={CALVIN}
      toolLabel={TOOL_PAGE_WORDS['carbon-calculator'].title}
      tabs={{
        /* A closed desk has no chat to hold: the rail says so in core's words, with the map's reason and the way on (core 0.10.0). */
        chat: (onAbout) =>
          closed ? (
            <RailNotCalled name={CALVIN.name} because={notCalled} wayOn={wayOn} />
          ) : (
            <AgentPanel host={CALVIN} chat={chat} composerId={composerId} {...(onAbout ? { onAbout } : {})} />
          ),
        /* IN CORE'S TOOL PAGE (one console, round 2): core writes the title, the line and the card's title. */
        tool: (
          <ToolPage tool="carbon-calculator" notes {...(calcTabs ? { tabs: calcTabs } : {})} {...(bar ? { handOff: bar } : {})} {...(progress && progress.total > 0 ? { progress } : {})}>
            {/* No strip of next-step buttons on top of the card (the coach's call, round 3): the chat and the bar show them. */}
            {closed}
            {/* Kept mounted behind a closed desk, so nothing the visitor set is lost if the reading changes. A number the
                visitor types here is their answer too, so a figure it gives ends his part. */}
            <div style={{ display: closed ? 'none' : 'contents' }} onInput={() => window.setTimeout(() => void settled().then(() => shows() && onDone()), 0)}>
              <CalvinTool
                project={project}
                place="free-site"
                /* NO LINE OF THIS SITE'S ABOVE HIS CALCULATOR (the coach's decision, 1 Dec 2026): "Still needed: ... Tell
                   Wellington." named the wrong fact on the walk of 30 Nov, and Calvin is the one asking. His package's own line,
                   under it, says which fact is missing. */
                onSummary={onSummary}
                screening
                seat={seat}
                onInputs={onInputs}
                asking={asking}
                {...(onOpenRecord ? { onOpenRecord } : {})}
                onProgress={setProgress}
              />
            </div>
          </ToolPage>
        ),
        pack: <KnowledgePackTab view={CALVIN_PACK} />,
        credentials: <CredentialsTab host={CALVIN} />,
      }}
    />
  );
}

/* --------------------------------------------------------------------------
   His Knowledge Pack, assembled from the registry.
   -------------------------------------------------------------------------- */

export const CALVIN_PACK: PackView = {
  heading: "Calvin's Knowledge Pack",
  /* One section, unlabelled: he holds one calculator. */
  sections: [
    {
      key: 'method-packs',
      tags: [GS_SDWS_PAA_V2.citation.document],
      version: null,
      source: (
        <>
          Calvin carries no rule cards. His carbon calculator is the open core&rsquo;s, @waterbots/calvin{' '}
          {CALVIN_PACKAGE_VERSION} from the release {CALVIN_RELEASE}, with its engine, gs4gg-carbon{' '}
          {GS4GG_CALCULATOR_VERSION}, which does every sum; here it shows the ex-ante view only. Everything it
          produces is a screening estimate: anticipated, not delivered. This is a first screening, not an
          official decision.
        </>
      ),
      sets: [
        {
          label: 'CARBON · THE OPEN CORE’S CALCULATOR',
          approved: null,
          rows: [GS_SDWS_LEGACY_V1, GS_SDWS_PAA_V2].map((p, i) => ({
            id: `core-${p.key}`,
            badge: i === 0 ? 'V1' : 'V2',
            title: p.name,
            tag: `calvin ${CALVIN_PACKAGE_VERSION}`,
            layers: [
              { heading: 'What it measures', text: p.measures },
              { heading: 'What it covers', text: p.scope },
              {
                heading: 'Where the numbers come from',
                text: `The open core's engine, gs4gg-carbon ${GS4GG_CALCULATOR_VERSION}, installed from the release ${CALVIN_RELEASE} and checked against its fingerprint. This site computes none of it.`,
              },
            ],
            citation: p.citation,
          })),
        },
      ],
    },
  ],
  evals: true,
};
