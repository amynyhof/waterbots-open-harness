/**
 * The four seats on the Agent Commons — Phoebe's, Calvin's, Violet's and Bridget's
 * packs opened on the one agent screen as its third consumer. Item S18,
 * slice 3, built 11 Sep 2026.
 *
 * EACH SEAT IS IDENTITY, WIRING AND ITS OWN STATE, and nothing else, on the
 * pattern of the console's PhoebeScreen, CalvinScreen and BridgetScreen —
 * the same hosts, the same pack views and the same Credentials tab, imported
 * from those files and never re-typed (BRAND.md §6: shared, not copied).
 * What differs is what the maintainer's proposal of 9 Sep 2026 said would
 * differ: no memory and a shallower tool.
 *
 * NO RECORD IS CARRIED. Phoebe is asked with no project record, so she works
 * from what the visitor types and nothing else; her verdicts move rows on a
 * worksheet of this seat's own, which starts empty and is not the console's.
 * "Next phase" is null on every seat: there is no journey here. The chats
 * run through the same relays under the same daily caps; a visitor who has
 * used Phoebe's twenty on the console has used them here too, and the
 * composer's note says so.
 *
 * ONE CONVERSATION PER AGENT PER CONSUMER. The Commons is a consumer of the
 * screen, as production is, not a second frame around the console's thread —
 * its Phoebe holds her own conversation, without the record the console's
 * carries, and the two never show one another's turns.
 *
 * THE HAND-BACK GOES TO THE SHELF HERE — contract line 8, item A15, step 4,
 * 21 Sep 2026. There is no desk and no Wellington on the Commons; when her
 * answer sets handBack to "wellington", the one action under her turn is the
 * way back to the shelf, built from the field and never from her prose.
 *
 * BRIDGET'S TOOL IS THE MAP, AND THE MAP IS THE CONSOLE'S. It is drawn once,
 * on the Partners step, and a second copy would fetch the basins again and
 * hold a second Leaflet; her seat here has no Tool tab and her Chat line says
 * where the map is. Calvin's calculator is light and self-contained, so his
 * seat holds one with answers of its own; Violet's does too, from 23 Nov 2026 (J5).
 *
 * EVERY SEAT IS TOLD ITS PLACE (J2, 23 Nov 2026): the Agent Commons door. Phoebe's relay reads it; Calvin's and
 * Violet's screens take it, so their own exports carry their notes on the values still blank or assumed.
 */

import { useMemo, useRef, useState } from 'react';
import type { CalvinProject } from '@waterbots/calvin/screen';
import { HOME_USES, carbonAnswer, checkEntry, newProjectRecord, waterAnswer, type HomeUse, type ProjectRecord, type Source } from '@waterbots/core/record';
import {
  FACT_LABEL,
  KIND_FACTS,
  TREATMENTS,
  WATER_SOURCES,
  factsWithKind,
  knownKindFacts,
  type Answer,
  type GivenKindFacts,
  type KindFact,
  type YesNoFact,
} from '@waterbots/core/projectKinds';
import { COUNTRIES } from '@waterbots/calvin/engine';
import { calvinProjectFromRecord } from '@waterbots/calvin/agent';
import type { AgentTurn, AskMeta } from '@waterbots/core/heroChat/evidence';
import { newTurnId } from '../chat/turnId';
import { useConversation } from '@waterbots/core/heroChat/useConversation';
import { EMPTY_SHEET, HER_PACKS, applyUpdates, type Sheet } from '@waterbots/phoebe';
import { EligibilityWorksheet } from '@waterbots/phoebe/screen';
import phoebePortrait from '../../brand/assets/bots/phoebe.svg';
import '../styles/phoebe.css';
import { askPhoebe, carriedSheet } from '../lib/phoebeClient';
import AgentScreen, { type ScreenTab } from '../screen/AgentScreen';
import CredentialsTab from '../screen/CredentialsTab';
import KnowledgePackTab from '../screen/KnowledgePackTab';
import NotLiveChat from '../screen/NotLiveChat';
import { AgentPanel } from '@waterbots/core/ConsoleFrame';
import { BRIDGET, BRIDGET_PACK } from './BridgetScreen';
import { VIOLET, VIOLET_NOT_LIVE_LINE, VIOLET_PACK } from './VioletScreen';
import VioletWater from './VioletWater';
import { CALVIN, CALVIN_NOT_LIVE_LINE, CALVIN_PACK, CalvinTool } from './CalvinScreen';
import { PHOEBE, PHOEBE_PACK, phoebeButtons } from './PhoebeScreen';

export function PhoebeCommonsSeat({ onBack }: { onBack: () => void }) {
  const [sheet, setSheet] = useState<Sheet>(EMPTY_SHEET);
  const loaded = useRef<string[]>([]);
  /* The guiding dots and buttons, as on the console (14 Nov 2026). */
  const [tab, setTab] = useState<ScreenTab>('chat');
  const [toolDot, setToolDot] = useState(false);
  const chatRef = useRef<ReturnType<typeof useConversation> | null>(null);

  async function ask(
    history: { role: 'user' | 'agent'; text: string }[],
    signal: AbortSignal,
    meta?: AskMeta,
    onLive?: (text: string | null) => void
  ): Promise<AgentTurn> {
    /* No record: the Commons carries no visit. The seat's own rows do go,
       though — contract line 3, 21 Sep 2026 — so she sees her tool's state
       here as on the console. */
    const answer = await askPhoebe(
      history.map(({ role, text }) => ({
        role: role === 'agent' ? ('assistant' as const) : ('user' as const),
        content: text,
      })),
      null,
      signal,
      {
        sheet: carriedSheet(sheet, HER_PACKS),
        /* The Commons carries no record, so her rows' class is none, as the relay reads it. */
        read: { sheet, gsClass: '' },
        loaded: loaded.current,
        onLive,
        door: 'agent-commons',
        /* Her opened turn: nobody has introduced her here, so she says who she is (rule 17). */
        ...(meta?.opened ? { opened: true } : {}),
      }
    );
    if (answer.loaded) loaded.current = answer.loaded;
    if (answer.showTool) setToolDot(true);
    const verdicts = { rows: answer.rows, pathways: answer.pathways, sorts: answer.sorts };
    const moved = answer.rows.length > 0 || answer.pathways.length > 0;
    if (moved || answer.sorts.length > 0) {
      setSheet((current) => applyUpdates(current, verdicts));
    }
    return {
      role: 'agent',
      id: newTurnId(),
      text: answer.reply,
      evidence: answer.evidence,
      abstained: answer.abstained,
      /* No line under her turn (Phoebe 0.3.0): progress is never a line in the chat. */
      /* The way back to the shelf, from the field alone. */
      ...(answer.handBack === 'wellington' ? { action: { label: 'Back to the shelf', go: onBack } } : {}),
      ...(answer.handBack === 'wellington'
        ? {}
        : {
            /* No helper under her first answer, as on the console. */
            buttons: phoebeButtons(history.length <= 1 ? { ...answer, learnMore: '', showTool: false } : answer, (text) => void chatRef.current?.sendText(text), {
              label: 'Eligibility quiz',
              open: () => {
                setTab('tool');
                setToolDot(false);
              },
            }),
          }),
    };
  }

  const chat = useConversation(ask, PHOEBE.name);
  chatRef.current = chat;

  return (
    <AgentScreen
      host={PHOEBE}
      idSlug="commons-phoebe"
      toolLabel="Eligibility quiz"
      active={tab}
      onActiveChange={(next) => {
        setTab(next);
        if (next === 'tool') setToolDot(false);
      }}
      dots={{ tool: toolDot, chat: tab === 'tool' && chat.turns.some((turn) => turn.role === 'agent') }}
      tabs={{
        chat: () => <div className="wb-commons-chat"><AgentPanel host={PHOEBE} chat={chat} composerId="wb-commons-phoebe-composer" /></div>,
        /* Her package's Tool tab, the same worksheet as before (@waterbots/phoebe 0.1.0), in this site's tokens. */
        tool: (
          <div className="wb-phoebe-tool">
            <EligibilityWorksheet sheet={sheet} gsClass="" herPacks={HER_PACKS} portrait={phoebePortrait} resetsOnReload />
          </div>
        ),
        pack: <KnowledgePackTab view={PHOEBE_PACK} />,
        credentials: <CredentialsTab host={PHOEBE} />,
      }}
    />
  );
}

/**
 * THE COMMONS HOLDS NO RECORD, so Calvin's carbon calculator — the open core's,
 * from 14 Nov 2026 — takes its project facts from this small form, in the
 * lens's header, the slot a host fills. The facts stay in this page and are
 * never sent anywhere. Nothing is filled in for the visitor.
 *
 * FROM 29 NOV 2026 (S33, the maintainer's word; Calvin's and Violet's 0.8.0 notes) each seat keeps a temporary record
 * started from core's `newProjectRecord`, and Calvin's project is built from it with his own `calvinProjectFromRecord`.
 * Under today's project rules both calculators need the water source and the treatment, so the form asks for them, and
 * then for each further fact core says is still to be said. Every word is core's: each question is core's fact label
 * (`FACT_LABEL`), and each choice is the words core's own record line uses for that value (`knownKindFacts`). Nothing
 * here guesses a kind of project.
 */
interface CommonsFacts {
  country: string;
  served: string;
  unit: 'people' | 'households';
  /** The source, the treatment and each further fact core asked, as the visitor chose them. */
  kind: GivenKindFacts;
  /** Whether people use the water for drinking, cooking or other household needs, wherever they collect it (core 0.8.2), when core asks it. */
  homeUse?: HomeUse;
}

const NO_FACTS: CommonsFacts = { country: '', served: '', unit: 'people', kind: {} };

/** Where a fact typed here came from, on the temporary record. */
const TYPED_HERE: Source = { by: 'person', note: 'typed in the Agent Commons' };

/** The seat's temporary record: core's new record, holding only what the visitor chose here. */
function commonsRecord(facts: CommonsFacts): ProjectRecord {
  const out = newProjectRecord();
  out.facts = { ...out.facts, ...factsWithKind(facts.kind, 'person') };
  if (facts.homeUse !== undefined) out.facts.homeUse = { value: facts.homeUse, source: TYPED_HERE };
  const served = servedOf(facts);
  if (served !== undefined) out.facts.population = { value: { mode: facts.unit, served }, source: TYPED_HERE };
  if (facts.country) out.place.country = { value: facts.country, source: TYPED_HERE };
  return out;
}

/** The fact core still needs before a figure can show, or none. */
function stillToSay(answer: Answer): KindFact | 'homeUse' | null {
  if (answer.says !== 'ask') return null;
  return answer.fix ? 'treatment' : answer.fact;
}

/** A fact's question: core's label, with a capital letter to start it. */
function question(fact: KindFact | 'homeUse'): string {
  const words = FACT_LABEL[fact];
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** A choice's words: the words core's own record line uses for that value, after its colon. */
function choiceWords(given: GivenKindFacts): string {
  const line = knownKindFacts(factsWithKind(given))[0] ?? '';
  return line.slice(line.indexOf(': ') + 2);
}

const YES_NO = HOME_USES.filter((word) => word !== 'not sure');

/** The count typed, when core's fact check takes it. A count below zero is refused where it is entered (J3). */
function servedOf(facts: CommonsFacts): number | undefined {
  if (facts.served.trim() === '') return undefined;
  const count = Number(facts.served);
  return checkEntry('population.served', count).ok ? count : undefined;
}

/** What is wrong with the count typed, in plain words, or nothing. */
function servedProblem(facts: CommonsFacts): string | null {
  if (facts.served.trim() === '') return null;
  const check = checkEntry('population.served', Number(facts.served));
  if (check.ok) return null;
  return check.problem === 'below zero'
    ? 'A count can’t be below zero.'
    : check.problem === 'zero'
      ? 'A count has to be at least 1.'
      : 'A count has to be a whole number.';
}

function CommonsFactsForm({
  facts,
  onChange,
  answer,
  agent = 'Calvin',
  withCountry = true,
}: {
  facts: CommonsFacts;
  onChange: (next: CommonsFacts) => void;
  /** What the seat's calculator says about the facts so far (core's answer), so the form asks the fact still needed. */
  answer: Answer;
  agent?: string;
  withCountry?: boolean;
}) {
  const problem = servedProblem(facts);
  const id = `commons-${agent.toLowerCase()}`;
  const label = { display: 'block', fontSize: 14, color: 'var(--ink-2)', margin: '8px 0 3px' } as const;
  const next = stillToSay(answer);
  /* A new source or treatment is a new kind of project, so the further facts said for the old one come off. */
  const setKind = (key: 'waterSource' | 'treatment', value: string) => {
    const kind: GivenKindFacts = { waterSource: facts.kind.waterSource, treatment: facts.kind.treatment };
    if (value === '') delete kind[key];
    else Object.assign(kind, { [key]: value });
    onChange({ ...facts, kind, homeUse: undefined });
  };
  /* The yes-or-no facts already said, and the one core asks next, in core's order. */
  const yesNo = KIND_FACTS.filter(
    (fact): fact is YesNoFact => fact !== 'waterSource' && fact !== 'treatment' && (facts.kind[fact] !== undefined || fact === next)
  );
  return (
    <div style={{ marginBottom: 12 }}>
      <p className="t-caption" style={{ margin: 0, color: 'var(--ink-2)' }}>
        Tell {agent} about your project. Nothing here is kept.
      </p>
      <label style={label} htmlFor={`${id}-source`}>{question('waterSource')}</label>
      <select
        id={`${id}-source`}
        className="wb-rail-input"
        value={facts.kind.waterSource ?? ''}
        onChange={(e) => setKind('waterSource', e.target.value)}
      >
        <option value="">Choose one</option>
        {WATER_SOURCES.map((value) => (
          <option key={value} value={value}>
            {choiceWords({ waterSource: value })}
          </option>
        ))}
      </select>
      <label style={label} htmlFor={`${id}-treatment`}>{question('treatment')}</label>
      <select
        id={`${id}-treatment`}
        className="wb-rail-input"
        value={facts.kind.treatment ?? ''}
        onChange={(e) => setKind('treatment', e.target.value)}
      >
        <option value="">Choose one</option>
        {TREATMENTS.map((value) => (
          <option key={value} value={value}>
            {choiceWords({ treatment: value })}
          </option>
        ))}
      </select>
      {yesNo.map((fact) => (
        <div key={fact}>
          <label style={label} htmlFor={`${id}-${fact}`}>{question(fact)}</label>
          <select
            id={`${id}-${fact}`}
            className="wb-rail-input"
            value={facts.kind[fact] === undefined ? '' : facts.kind[fact] ? 'yes' : 'no'}
            onChange={(e) => {
              const kind = { ...facts.kind };
              if (e.target.value === '') delete kind[fact];
              else kind[fact] = e.target.value === 'yes';
              onChange({ ...facts, kind });
            }}
          >
            <option value="">Choose one</option>
            {YES_NO.map((word) => (
              <option key={word} value={word}>
                {word}
              </option>
            ))}
          </select>
        </div>
      ))}
      {(next === 'homeUse' || facts.homeUse !== undefined) && (
        <>
          <label style={label} htmlFor={`${id}-homeUse`}>{question('homeUse')}</label>
          <select
            id={`${id}-homeUse`}
            className="wb-rail-input"
            value={facts.homeUse ?? ''}
            onChange={(e) => onChange({ ...facts, homeUse: e.target.value === '' ? undefined : (e.target.value as HomeUse) })}
          >
            <option value="">Choose one</option>
            {HOME_USES.map((word) => (
              <option key={word} value={word}>
                {word}
              </option>
            ))}
          </select>
        </>
      )}
      {withCountry && (<>
      <label style={label} htmlFor="commons-calvin-country">The country</label>
      <select
        id="commons-calvin-country"
        className="wb-rail-input"
        value={facts.country}
        onChange={(e) => onChange({ ...facts, country: e.target.value })}
      >
        <option value="">Choose one</option>
        {COUNTRIES.map((c) => (
          <option key={c.iso} value={c.iso}>
            {c.name}
          </option>
        ))}
      </select>
      </>)}
      <label style={label} htmlFor={`${id}-served`}>How many it serves</label>
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          id={`${id}-served`}
          className="wb-rail-input"
          inputMode="numeric"
          value={facts.served}
          aria-invalid={problem !== null || undefined}
          /* The minus sign is kept, so a count below zero is refused with a reason and never turned into another number. */
          onChange={(e) => onChange({ ...facts, served: e.target.value.replace(/[^0-9.-]/g, '') })}
          style={{ flex: 1, minWidth: 0 }}
        />
        <select
          className="wb-rail-input"
          aria-label="People or households"
          value={facts.unit}
          onChange={(e) => onChange({ ...facts, unit: e.target.value as CommonsFacts['unit'] })}
          style={{ width: 'auto' }}
        >
          <option value="people">people</option>
          <option value="households">households</option>
        </select>
      </div>
      {problem && (
        <p role="alert" style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--state-warn-text)' }}>
          {problem}
        </p>
      )}
    </div>
  );
}

export function CalvinCommonsSeat() {
  const [facts, setFacts] = useState<CommonsFacts>(NO_FACTS);
  const project: CalvinProject = useMemo(
    () => ({
      /* His project from the seat's temporary record, as his 0.8.0 notes ask (S33, 29 Nov 2026). */
      ...calvinProjectFromRecord(commonsRecord(facts)),
      name: 'Your project',
      standards: ['carbon'],
      /* No Project Record page at this door either (calvin 0.9.0). */
      recordPage: false,
    }),
    [facts]
  );
  /* Core's answer on the whole record, so a fact it asks beyond the kind (home use) is asked too. */
  const answer = useMemo(() => carbonAnswer(commonsRecord(facts).facts), [facts]);
  /* The calculator holds its own state and opens again once the kind of
     project is worked out, as on the console (CalvinCarbon, 16 Nov 2026); the
     count typed afterwards is handed on there. */

  return (
    <AgentScreen
      host={CALVIN}
      idSlug="commons-calvin"
      opensOn="tool"
      tabs={{
        chat: () => <NotLiveChat host={CALVIN} line={CALVIN_NOT_LIVE_LINE} />,
        tool: (
          <CalvinTool
            project={project}
            place="agent-commons"
            header={() => <CommonsFactsForm facts={facts} onChange={setFacts} answer={answer} />}
          />
        ),
        pack: <KnowledgePackTab view={CALVIN_PACK} />,
        credentials: <CredentialsTab host={CALVIN} />,
      }}
    />
  );
}

/**
 * VIOLET'S SEAT, her own from 23 Nov 2026 (J5). The Commons holds no record, so she keeps a temporary one of the
 * same shape from what the visitor types: the source, the treatment and how many it serves. From 29 Nov 2026 (S33)
 * it starts from core's `newProjectRecord`, as her 0.8.0 notes ask. The rest she asks on her own screen. Her export
 * stays here, because the Commons has no screening report, and it carries her notes.
 */
export function VioletCommonsSeat() {
  const [facts, setFacts] = useState<CommonsFacts>(NO_FACTS);
  const record: ProjectRecord = useMemo(() => commonsRecord(facts), [facts]);
  /* Core's answer on the whole record: for a new source it also asks whether people use the water (core's wording). */
  const answer = useMemo(() => waterAnswer(commonsRecord(facts).facts), [facts]);
  return (
    <AgentScreen
      host={VIOLET}
      idSlug="commons-violet"
      opensOn="tool"
      tabs={{
        chat: () => <NotLiveChat host={VIOLET} line={VIOLET_NOT_LIVE_LINE} />,
        tool: (
          <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 'none', background: 'var(--card)', borderBottom: '1px solid var(--line)', padding: '12px 18px 2px' }}>
              <CommonsFactsForm facts={facts} onChange={setFacts} answer={answer} agent="Violet" withCountry={false} />
            </div>
            <VioletWater record={record} place="agent-commons" />
          </div>
        ),
        pack: <KnowledgePackTab view={VIOLET_PACK} />,
        credentials: <CredentialsTab host={VIOLET} />,
      }}
    />
  );
}

/** Her one plain line here, a visitor's words: not answering, and where the map is. */
const BRIDGET_COMMONS_LINE =
  'Bridget is not answering here yet. Her map is on the Partners step, back on the main page.';

export function BridgetCommonsSeat() {
  return (
    <AgentScreen
      host={BRIDGET}
      idSlug="commons-bridget"
      opensOn="pack"
      tabs={{
        chat: () => <NotLiveChat host={BRIDGET} line={BRIDGET_COMMONS_LINE} />,
        pack: <KnowledgePackTab view={BRIDGET_PACK} />,
        credentials: <CredentialsTab host={BRIDGET} />,
      }}
    />
  );
}
