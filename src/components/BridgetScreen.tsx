/**
 * Bridget's screen — the map's seat on the agent screen. Item S16, slice 4,
 * 9 Sep 2026. It replaces ChatPanel, her dock on the right, which is retired;
 * the crew rail with the save button stands where it stood.
 *
 * HER CHAT IS LIVE FROM 31 OCT 2026, the maintainer's ruling on #167 (item
 * A22, step 6 of the Road to v1). The strip of fixed lines above the map that
 * #167 first built is gone. The screen opens on her chat, as Phoebe's does.
 *
 * THE MAP HAS ITS OWN TAB, "Map", beside Chat, Knowledge pack and Credentials —
 * the same tab layout the other agents use, the map at full width. The
 * maintainer's third ruling of 31 Oct 2026, after the captures of the chat and
 * map side by side. The first time the Map tab opens for a place, it opens on
 * the country the visitor told Wellington (placeBox, src/lib/placeBox.ts), or
 * on the whole world when no single country is named; never a guess. A new pin
 * takes the visitor back to Chat, where her answer about it lands.
 *
 * HOW A VISIT GOES — the maintainer's rulings of 31 Oct and 14 Nov 2026.
 * The first time her step shows, Wellington's line to her heads the chat, and
 * the console sends `opened`: she answers in her own words, short — who she
 * is, why the basin matters, and her one question, the pin. Each new pin sends
 * `pinned`: she thanks the visitor, reports the basin and its reading, says
 * when it is derived, and says Wellington will join with the next step.
 * WELLINGTON COMES TO YOU (14 Nov 2026): when her part is done he joins this
 * chat with the next step and its button. She has no button of her own, and
 * no agent sends the visitor back to him.
 *
 * THE MAP IS THE SAME BasinMap the shell drew in the centre until slice 4,
 * still mounted for the whole visit, and kept at full size under
 * visibility:hidden when another tab is up, so nothing is redrawn on a tab
 * switch. The pin still writes the visit's place through the shell; the map's
 * status line still reaches the header. Nothing about the map's data, licences
 * or attribution moves.
 *
 * HER KNOWLEDGE PACK IS THE MAP'S TWO DATASETS. Bridget carries no rule
 * cards; what she works from is HydroSHEDS HydroBASINS for the basins and WRI
 * Aqueduct 4.0 for water stress, and the tab names both with the citations
 * the licences module already carries, never re-typed. The derived-value
 * rule is stated where the values are described (CLAUDE.md, data licensing).
 *
 * IT IS DRAWN BY THE SHARED COMPONENT from 24 Sep 2026, the Knowledge-tab
 * proposal's step 3 and ruling R6. MapSources, her own second drawing of the
 * same look, is retired: one component now draws every agent's Knowledge tab,
 * which is how a rule binding "every agent's Knowledge tab" stays kept. Each
 * dataset row gained its tool folder's version, its plain-words line and its
 * publisher's canonical link, and the tab gained the Evals section every
 * agent's tab carries. NOTHING ABOUT THE MAP'S DATA, LICENCES OR ATTRIBUTION
 * MOVED: the two attributions are still two rows, the WWF statement is still
 * text, and the words under each row are the licences module's, verbatim.
 *
 * BRIDGET IS SHARED, NOT COPIED (BRAND.md §6): same accent, same portrait,
 * same name as the shared crew's. Surf may carry a keyline and a tint and
 * never text, so her name is set in ink, as everywhere else.
 */

import type { TaskWaits } from '@waterbots/core/agentMap';
import { openAgent } from '../screen/openAgent';
import { crewMember } from '../lib/crew';
import { useContext, useEffect, useRef, useState } from 'react';
import bridgetPortrait from '../../brand/assets/bots/bridget.svg';
import type { AgentHost, AgentTurn, TurnButton } from '@waterbots/core/heroChat/evidence';
import { newTurnId } from '../chat/turnId';
import { useConversation } from '@waterbots/core/heroChat/useConversation';
import { askBridget } from '../lib/bridgetClient';
import { chipsFor, withWayOn } from '../lib/chips';
import { answersHim, hisTurn } from '../screen/useCalculatorChat';
import { basinAt, readGps } from '../lib/gps';
import type { CarriedRecord } from '../lib/carry';
import {
  AQUEDUCT_CITATION,
  AQUEDUCT_HREF,
  AQUEDUCT_LICENCE,
  AQUEDUCT_PUBLISHER,
  HYDROBASINS_CITATION,
  HYDROSHEDS_CITATION,
  HYDROSHEDS_HREF,
  HYDROSHEDS_PUBLISHER,
  NATURAL_EARTH_HREF,
} from '../lib/licences';
import type { Surface } from '../lib/surfaces';
import { citedDocument, toolSummary, toolVersion } from '../lib/toolReadmes';
import { placeBox } from '../lib/placeBox';
import type { MapPin } from '../lib/visit';
import type { Bbox } from '../lib/basins';
import AgentScreen from '../screen/AgentScreen';
import { AgentAbout, useSpoke } from '../chat/railChat';
import CredentialsTab from '../screen/CredentialsTab';
import KnowledgePackTab, { type PackRow, type PackView } from '../screen/KnowledgePackTab';
import { AgentPanel, ToolPage, TOOL_PAGE_WORDS } from '@waterbots/core/ConsoleFrame';
import type { ReactNode } from 'react';
import BasinMap, { type MapStatus } from './BasinMap';

export const BRIDGET: AgentHost = {
  name: 'Bridget',
  /* One role word per agent, the crew file's (the shared console page of 26 Nov 2026, rule 7; A14). */
  role: crewMember('Bridget').role,
  portrait: bridgetPortrait,
  colourToken: '--bot-bridget',
  composerPlaceholder: 'Reply to Bridget',
  /* No line under her chat box, the maintainer's word of 13 Nov 2026, as Wellington's
     went on 12 Nov: the daily cap still says so when it is reached. */
  thinkingLine: 'Bridget is looking at the map…',
};

/** Her Tool tab's name on screen. */
/* The way back from About names the page it returns to, in core's words for that page (the walk of 14 Dec). */
const MAP_TAB = TOOL_PAGE_WORDS['basin-map'].title;

export default function BridgetScreen({
  onStatus,
  pin,
  onPin,
  place,
  phone,
  visible,
  invite = '',
  onward,
  onPlace,
  onHandedOn,
  onWellington,
  waits,
  onHost,
  onMapTab,
  carried,
  heAsks,
  onReplyToHim,
  readout,
}: {
  /** The map's readout above the card: the pin, the basin, its water stress and the country, in core's words (`MAP_READOUT_WORDS`). */
  readout?: ReactNode;
  onStatus: (status: MapStatus) => void;
  pin: MapPin | null;
  onPin: (pin: MapPin | null) => void;
  /** Where the project is, in the visitor's words, or blank. Never the pin's own line. */
  place: string;
  onNavigate: (surface: Surface) => void;
  phone: boolean;
  /** True while Partners is the visible step — her first answer runs then, not on mount. */
  visible: boolean;
  /**
   * Wellington's line to her, shown at the top of her chat before her opening —
   * "Wellington comes to you", 14 Nov 2026. Display only, never sent to her.
   */
  invite?: string;
  /** True while he is writing that line: she waits for it, so it heads her page whatever way the visitor came (24 Nov 2026). */
  /** The buttons to what comes next, under her replies once her step is done (core's `turnButtons`, src/lib/turnButtons.ts). */
  onward?: () => TurnButton[];
  /** The more exact place the visitor typed, in their own words, for the record (24 Nov 2026). */
  onPlace?: (place: string) => void;
  /** Tells the shell her step is ended without a basin: the visitor would rather not give a place. */
  onHandedOn?: () => void;
  /** Brings Wellington into her chat with the next step, once her part is done. */
  onWellington?: (at: Surface, composerId: string) => Promise<AgentTurn | null>;
  /** Set while this agent's task is not ready (core's `taskWaits`): it says what it does and starts nothing, and Wellington hosts here. */
  waits?: TaskWaits | null;
  /** He hosts in this chat, once, when the page opens while the task waits. */
  onHost?: (at: Surface, composerId: string) => Promise<AgentTurn | null>;
  /** Wellington has asked something here, so the visitor's next words are for him (25 Nov 2026). */
  heAsks?: () => boolean;
  onReplyToHim?: (text: string, at: Surface, composerId: string) => Promise<AgentTurn | null>;
  /** Tells the shell whether her Map tab is the one in view, so the map's line in the menu shows only with the map (21 Nov 2026). */
  onMapTab?: (open: boolean) => void;
  /** The project record, the one Phoebe reads (J3, 23 Nov 2026). */
  carried?: () => CarriedRecord | null;
}) {
  /* WELLINGTON COMES TO YOU — the maintainer's ruling of 14 Nov 2026. When her
     part is done (a basin reported, or a question not hers) he joins this chat
     with the next step and its button, under his own face. No agent sends the
     visitor back to him. */
  /* Whether her task waits, read when a turn is sent. */
  const waitsRef = useRef(waits);
  waitsRef.current = waits;

  async function wellingtonJoins() {
    if (!onWellington) return;
    const turn = await onWellington('map', 'wb-bridget-composer');
    if (turn) chatRef.current.append([hisTurn(turn, heAsks, (text) => void chatRef.current.sendText(text))]);
  }

  async function ask(
    history: { role: 'user' | 'agent'; text: string }[],
    signal: AbortSignal,
    meta?: { opened?: boolean; introduced?: boolean; pinned?: boolean }
  ): Promise<AgentTurn> {
    /* GPS NUMBERS ARE READ HERE, NEVER BY THE MODEL (24 Nov 2026, src/lib/gps.ts): a position in the visitor's message
       pins the basin it falls in, as a click would, and she reports it in the same answer. */
    const last = history[history.length - 1];
    if (!meta?.opened && !meta?.pinned && last?.role === 'user' && answersHim(chatRef.current.turns, heAsks)) {
      const his = await onReplyToHim?.(last.text, 'map', 'wb-bridget-composer');
      if (his) return hisTurn(his, heAsks, (text) => void chatRef.current.sendText(text));
    }
    const typed = meta?.opened || meta?.pinned || last?.role !== 'user' ? null : readGps(last.text);
    const found = typed ? await basinAt(typed) : null;
    if (found?.kind === 'found') {
      reported.current = found.pin.hybasId;
      onPin(found.pin);
      setFocus((f) => ({ box: found.box, key: (f?.key ?? 0) + 1 }));
    }
    const answer = await askBridget(
      history.map(({ role, text }) => ({
        role: role === 'agent' ? ('assistant' as const) : ('user' as const),
        content: text,
      })),
      { place, phone, pin: found?.kind === 'found' ? found.pin : pin, record: carried?.() ?? null },
      signal,
      {
        opened: meta?.opened === true,
        introduced: meta?.opened === true && meta.introduced === true,
        pinned: meta?.pinned === true || found?.kind === 'found',
        waits: waitsRef.current ?? null,
        ...(found ? { gps: found.kind } : {}),
      }
    );
    if (answer.place) onPlace?.(answer.place);
    /* Handed on with no basin and no question of somebody else's: her step does not hold the visitor. */
    if (meta?.opened !== true && answer.handBack === 'wellington' && !answer.abstained && !pin && found?.kind !== 'found') onHandedOn?.();
    /* After her answer lands, he joins: from the field alone. */
    if (answer.handBack === 'wellington') window.setTimeout(() => void wellingtonJoins(), 0);
    return {
      role: 'agent',
      id: newTurnId(),
      text: answer.reply,
      evidence: [],
      abstained: answer.abstained,
      /* The chips that answer what she just asked (24 Nov 2026). No "Go to map" chip: her map is in the centre beside her chat
         (2 Dec 2026). Nothing once she has handed back, because his buttons come next. */
      ...(answer.handBack === 'wellington'
        ? {}
        : {
            buttons: withWayOn(
              chipsFor({
                answers: answer.answers,
                send: (text) => void chatRef.current.sendText(text),
              }),
              pin ? onward?.() : undefined
            ),
          }),
    };
  }

  const chat = useConversation(ask, BRIDGET.name);
  useSpoke('map', chat.turns);
  const chatRef = useRef(chat);
  chatRef.current = chat;

  /* The first time her step shows, she introduces herself and asks her one question. */
  const opened = useRef(false);
  useEffect(() => {
    if (!visible || opened.current) return;
    opened.current = true;
    /* His line to her first, then her opening. */
    const host = waitsRef.current && onHost ? onHost : null;
    void openAgent(
      () => chatRef.current.askOpened({ opened: true, introduced: invite.trim() !== '' }),
      host === null ? null : () => host('map', 'wb-bridget-composer'),
      (his) => chatRef.current.append([hisTurn(his, heAsks, (text) => void chatRef.current.sendText(text))])
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when her page first shows; the wait and his host are read as they stand then.
  }, [visible, invite]);

  /* The map is the one in view unless "About Bridget" is showing her pack or credentials in its place (3 Dec 2026), so the shell
     knows whether to show the map's own line. */
  const aboutShown = useContext(AgentAbout).shown.map === true;
  const mapShown = !aboutShown;
  useEffect(() => {
    onMapTab?.(mapShown);
  }, [mapShown, onMapTab]);

  /* THE MAP ZOOMS TO THE COUNTRY BY ITSELF — the ruling of 31 Oct 2026, made
     firmer on 14 Nov 2026 (B2), after a walk where the visitor was asked to
     find Kenya. The view is set as soon as the place is known, before the Map
     tab is ever opened, and set again the first time the tab opens for that
     place, in case the panel's size moved underneath it. Once per place: a
     reader who pans away and comes back is left where they were. No single
     country named, no move — the map's own view is the whole world. */
  const [focus, setFocus] = useState<{ box: Bbox; key: number } | null>(null);
  const focusedPlace = useRef<string | null>(null);
  const shownPlace = useRef<string | null>(null);
  useEffect(() => {
    const box = placeBox(place);
    if (focusedPlace.current !== place) {
      focusedPlace.current = place;
      if (box) setFocus((f) => ({ box, key: (f?.key ?? 0) + 1 }));
    }
    if (mapShown && shownPlace.current !== place) {
      shownPlace.current = place;
      if (box) setFocus((f) => ({ box, key: (f?.key ?? 0) + 1 }));
    }
  }, [mapShown, place]);

  /* Each new basin is reported once, after anything in flight has landed. An
     unpin says nothing; pinning the same basin again is not a new one. */
  const reported = useRef<number | null>(null);
  useEffect(() => {
    if (!pin || chat.pending || !opened.current) return;
    if (reported.current === pin.hybasId) return;
    reported.current = pin.hybasId;
    void chatRef.current.askOpened({ pinned: true });
  }, [pin, chat.pending]);

  return (
    <AgentScreen
      host={BRIDGET}
      toolLabel={MAP_TAB}
      tabs={{
        chat: (onAbout) => <AgentPanel host={BRIDGET} chat={chat} composerId="wb-bridget-composer" {...(onAbout ? { onAbout } : {})} />,
        /* IN CORE'S TOOL PAGE (one console, round 2): core writes the title and the line, and the map's card fills the height left. */
        tool: (
          <ToolPage tool="basin-map" {...(readout ? { notice: readout } : {})}>
            {/* Core's card body grows to fill the page but has no fixed height, so "height: 100%" inside it comes to nothing and the map
                draws 0 pixels tall (the walk of 14 Dec). The map takes the card's space by growing with it, and sits in it from edge to edge. */}
            <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0 }}>
                <BasinMap onStatus={onStatus} pinnedHybas={pin?.hybasId ?? null} onPin={onPin} focus={focus} />
              </div>
            </div>
          </ToolPage>
        ),
        pack: <KnowledgePackTab view={BRIDGET_PACK} />,
        credentials: <CredentialsTab host={BRIDGET} />,
      }}
    />
  );
}

/* --------------------------------------------------------------------------
   Her Knowledge Pack, assembled from the two dataset folders and the licences
   module — build-order step 1 under "V1 — the done line", 24 Sep 2026.

   WHAT COMES FROM WHERE. The row's plain words and its tool version come from
   knowledge-packs/bridget-map/tools/<id>/README.md, which is the folder's own
   statement of what it is; the document and its version come from that
   README's cited-document table; the publisher and the canonical link come
   from src/lib/licences.ts, the one home for this site's attribution facts;
   and the words inside each open row are the licences module's required
   strings, verbatim and unchanged. Nothing on this tab is typed twice.

   A DATASET HAS NO PAGE. Core's pop-up shows document · version · publisher →
   link, and drops the empty page slot rather than drawing it blank.
   -------------------------------------------------------------------------- */

const BASINS = 'hydrosheds-hydrobasins';
const STRESS = 'wri-aqueduct-4.0';

/** One dataset row: what it is, then the citations the licence requires. */
function datasetRow(
  id: string,
  badge: string,
  title: string,
  publisher: string,
  href: string,
  citations: { heading: string; lines: string[] }[]
): PackRow {
  const cited = citedDocument(id);
  return {
    id: `dataset-${id}`,
    badge,
    title,
    tag: `v${toolVersion(id)}`,
    layers: [
      { heading: 'What it is', text: toolSummary(id) },
      ...citations.map((c) =>
        c.lines.length === 1 ? { heading: c.heading, text: c.lines[0] } : { heading: c.heading, bullets: c.lines }
      ),
    ],
    citation: {
      document: cited.document,
      version: cited.version,
      section: publisher,
      page: '',
      full: `${cited.document} · ${cited.version} · ${publisher}`,
      href,
    },
  };
}

export const BRIDGET_PACK: PackView = {
  heading: `${BRIDGET.name}’s Knowledge Pack`,
  /* One section, unlabelled: two datasets, not two pathways. It carries no
     tags and no version of its own — in the old pack shape each tool folder
     is the versioned thing, so the version sits on the row (item K9). */
  sections: [
    {
      key: 'datasets',
      tags: [],
      version: null,
      source: (
        <>
          Bridget carries no rule cards. Her tool is the map, drawn from two published datasets.
          From zoom 5 the map shows WRI&rsquo;s published water-stress figures for each basin; the
          world view&rsquo;s colours are derived from them, an area-weighted majority of each larger
          basin&rsquo;s children, and the legend says so. The full attributions and licences are
          under &ldquo;Data &amp; licences&rdquo; on the map. When a visitor has named a country, the
          map opens on it, using the box around each country from{' '}
          <a href={NATURAL_EARTH_HREF} target="_blank" rel="noreferrer">
            Natural Earth
          </a>
          &rsquo;s 1:110m Admin 0 – Countries, v5.1.2, which is public domain. Nothing from it is
          drawn on the map.
        </>
      ),
      sets: [
        {
          label: 'THE DATASETS · 2 PUBLISHED SOURCES',
          approved: null,
          rows: [
            datasetRow(BASINS, 'HB', 'HydroSHEDS HydroBASINS — the basins', HYDROSHEDS_PUBLISHER, HYDROSHEDS_HREF, [
              { heading: 'Scientific citations', lines: [HYDROBASINS_CITATION, HYDROSHEDS_CITATION] },
            ]),
            datasetRow(STRESS, 'AQ', 'WRI Aqueduct 4.0 — water stress', AQUEDUCT_PUBLISHER, AQUEDUCT_HREF, [
              { heading: 'Scientific citation', lines: [AQUEDUCT_CITATION] },
              { heading: 'Licence', lines: [AQUEDUCT_LICENCE] },
            ]),
          ],
        },
      ],
    },
  ],
  evals: true,
};
