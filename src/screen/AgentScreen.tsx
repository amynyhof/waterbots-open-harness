/**
 * The agent screen — built once, used everywhere. Item S16.
 *
 * ONE SCREEN PER AGENT: the agent's chat in the middle, and tabs above it —
 * Chat, always; Tool, only when the agent has one (Phoebe's criteria,
 * Bridget's map, Calvin's calculator); Knowledge pack, the cards, versions
 * and sources it works from; Credentials, its exam and scores and nothing
 * else. Maintainer's brief of 8 Sep 2026, amended the same day to four tabs.
 * Memory is never a tab — it stays in the record on the left rail.
 *
 * THREE CONSUMERS, ONE SCREEN. The Agent Commons, this open site and
 * production differ only in memory and in how deep the tool goes; nothing in
 * here knows which one is hosting it. What differs arrives through the props:
 * the tabs' bodies and the next step. This site passes no memory and one
 * visit's record, elsewhere.
 *
 * THE TABS WEAR THE AGENT'S COLOUR — maintainer's ruling 3 of 9 Sep 2026: the
 * row sits on a light tint of the agent's accent, the active tab is a step
 * darker, bold, and underlined in that accent, and the active crew card on
 * the right takes the same underline. That is how a visitor sees the tabs
 * belong to that agent. The accent is read from the host's token, never
 * re-typed (BRAND.md §6), and it is an identity here — a tint and a keyline,
 * never a status dot (§2.6).
 *
 * "NEXT PHASE" ON EVERY STEP, at the right end of the tab row, the four calls
 * of slice 1 approved on 9 Sep 2026. The screen does not know the journey; the
 * shell hands it the desk's hand-off (src/chat/deskHandOff.ts). FROM 29 NOV 2026
 * (the shared console page, rules 28 and 29) it is drawn there under 1280 pixels,
 * where the tabs and the hand-off stay on the page in one row under the slim bar,
 * set apart from the tabs; from 1280 the chat's own hand-off is the way on.
 *
 * WHERE THE CHAT IS NOT LIVE, the Tool tab opens first (`opensOn`), and the
 * one plain line saying the agent is not answering yet belongs on the Chat
 * tab, not on Tool — ruling 1 of 9 Sep 2026. Tool is just the tool.
 *
 * EVERY PANEL STAYS MOUNTED. A tab you are not on is display:none, not
 * unmounted, for the same reason the desk and the map stay mounted in the
 * shell: the map must not be rebuilt on a tab switch and a transcript's
 * scroll must not be lost. The conversation itself is the shell's, never the
 * screen's — one conversation per agent, held above this component.
 */

import { createContext, useContext, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { AgentHost } from '../chat/evidence';
import { DeskHandOff, HideHandOffs, RowHandOffs, WayOnAbove } from '../chat/deskHandOff';
import { RailChat } from '../chat/railChat';
import { noteOpenTab } from '../chat/openTab';
import { HandOffButton } from '../chat/Transcript';
import { CREW } from '../lib/crew';

export type ScreenTab = 'chat' | 'tool' | 'pack' | 'credentials';

/** What each tab shows. `tool` is left out when the agent has no tool. */
export interface ScreenTabs {
  chat: ReactNode;
  tool?: ReactNode;
  pack: ReactNode;
  credentials: ReactNode;
}

const LABELS: Record<ScreenTab, string> = {
  chat: 'Chat',
  tool: 'Tool',
  pack: 'Knowledge pack',
  credentials: 'Credentials',
};

/**
 * CHAT ONLY UNTIL ASKED — Wellington's desk, the maintainer's word of 21 Nov
 * 2026: the desk opens on his chat with no tab row, and a quiet "About
 * Wellington" link beside his name brings the row back on his Knowledge pack.
 * The link reaches the chat's header through this; anywhere else it is null.
 */
export const ScreenMore = createContext<(() => void) | null>(null);

export default function AgentScreen({
  host,
  tabs,
  opensOn = 'chat',
  idSlug,
  toolLabel,
  active: heldActive,
  onActiveChange,
  dots,
  chatOnly = false,
}: {
  host: AgentHost;
  tabs: ScreenTabs;
  /** The tab shown first. Chat, unless the chat is not live. */
  opensOn?: ScreenTab;
  /**
   * The Tool tab's name where the tool has one of its own — Phoebe's
   * "Eligibility quiz" on the Commons, the maintainer's word of 28 Oct 2026.
   * "Tool" otherwise.
   */
  toolLabel?: string;
  /**
   * What the tab and panel ids are built from. Defaults to the host's name;
   * a second consumer of the same agent on one page — the Agent Commons
   * beside the console, from 11 Sep 2026 — passes its own, because two
   * mounted screens sharing ids broke the tabs' labelling. Found in slice
   * 3's browser walk.
   */
  idSlug?: string;
  /**
   * The tab shown, where the consumer holds it — Bridget's screen, which goes
   * back to Chat when a basin is pinned on the Map tab (31 Oct 2026, #167).
   * Left out, the screen holds its own.
   */
  active?: ScreenTab;
  onActiveChange?: (tab: ScreenTab) => void;
  /**
   * Tabs that carry a pulsing dot in the agent's colour, guiding the visitor
   * there — Phoebe's Tool and Chat tabs, the maintainer's word of 14 Nov 2026.
   * The consumer decides when; the screen only draws.
   */
  dots?: Partial<Record<ScreenTab, boolean>>;
  /** The screen opens on its chat alone; "About <name>" brings the tab row back (21 Nov 2026). */
  chatOnly?: boolean;
}) {
  const [tabsShown, setTabsShown] = useState(!chatOnly);
  const [ownActive, setOwnActive] = useState<ScreenTab>(opensOn);
  const active = heldActive ?? ownActive;
  const setActive = (tab: ScreenTab) => {
    setOwnActive(tab);
    onActiveChange?.(tab);
  };
  const order: ScreenTab[] =
    tabs.tool !== undefined ? ['chat', 'tool', 'pack', 'credentials'] : ['chat', 'pack', 'credentials'];
  const slug = idSlug ?? host.name.toLowerCase();
  /* The desk's hand-off, from the shell; none in the Agent Commons, which has no journey. */
  const surface = CREW.find((member) => member.name === host.name)?.surface;
  const handoffsFor = useContext(DeskHandOff);
  /* Rule 62: the band above this desk holds the way on, so its chat leaves out older hand-offs. */
  const wayOnAbove = useContext(WayOnAbove);
  const hideHandOffs = surface !== undefined && wayOnAbove === surface;
  const handoffs = surface ? handoffsFor(surface) : [];
  /* What the row shows, so the chat does not show it again below 1280 pixels (the coach, 29 Nov 2026). */
  const rowLabels = handoffs.map((button) => button.label).join('\n');
  const inRow = useMemo(() => new Set(rowLabels === '' ? [] : rowLabels.split('\n')), [rowLabels]);
  /* RULE 42 (29 Nov 2026): on this desk's Tool, Knowledge pack or Credentials tab, its chat sits in the right rail, the
     same one conversation (src/chat/railChat.ts). Only the desk in view does it, and only where the shell gives a place. */
  const rail = useContext(RailChat);
  /* Rule 42: the agent is told which tab is open on each turn (src/chat/openTab.ts). */
  useEffect(() => {
    noteOpenTab(host.name, active);
  }, [host.name, active]);
  const chatInRail = rail.node !== null && surface !== undefined && rail.surface === surface && active !== 'chat';

  /* The accent reaches the stylesheet as one custom property, set here from
     the host's token. The tab row, the active tab and the underline all read
     it; nothing below this line names a colour. */
  const accent = { '--screen-accent': `var(${host.colourToken})` } as CSSProperties;

  return (
    <ScreenMore.Provider value={tabsShown ? null : () => { setTabsShown(true); setActive('pack'); }}>
    <RowHandOffs.Provider value={inRow}>
    <HideHandOffs.Provider value={hideHandOffs}>
    <div className="wb-screen" style={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {(tabsShown || handoffs.length > 0) && (
      <div className={tabsShown ? 'wb-tabs' : 'wb-tabs wb-tabs-next-only'} style={accent}>
      {tabsShown && (
      <div role="tablist" aria-label={`${host.name}'s screen`} className="wb-tabs-list">
        {order.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`wb-tab-${slug}-${tab}`}
            aria-selected={tab === active}
            aria-controls={`wb-panel-${slug}-${tab}`}
            className={tab === active ? 'wb-tab is-active' : 'wb-tab'}
            onClick={() => setActive(tab)}
          >
            {tab === 'tool' && toolLabel ? toolLabel : LABELS[tab]}
            {dots?.[tab] && tab !== active && !(tab === 'chat' && chatInRail) && <span className="wb-tab-dot" aria-hidden />}
          </button>
        ))}
      </div>
      )}
      {/* Rules 28 and 29: the hand-off, at the row's end, set apart from the tabs. Under 1280 pixels only (base.css). */}
      {handoffs.length > 0 && (
        <div className="wb-tabs-next">
          {handoffs.map((button) => (
            <HandOffButton key={button.label} button={button} />
          ))}
        </div>
      )}
      </div>
      )}

      {/* THE PANELS STACK, and the one you are not on is hidden, not
          unmounted and not display:none — slice 4, 9 Sep 2026, when the map
          became a Tool tab. A map inside display:none has no size, and
          Leaflet draws nothing until told to measure again; kept at full size
          under visibility:hidden it stays drawn and its tiles stay loaded. The
          same treatment the shell gives its surfaces, for the same reason.
          visibility:hidden also takes a hidden panel out of the tab order, so
          nobody can type into a composer they cannot see. */}
      <div className="wb-panels" style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        {order.map((tab) => (
          <div
            key={tab}
            role="tabpanel"
            className={`wb-tabpanel wb-tabpanel-${tab}${tab === active ? ' is-active' : ''}`}
            id={`wb-panel-${slug}-${tab}`}
            aria-labelledby={`wb-tab-${slug}-${tab}`}
            aria-hidden={tab !== active}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              /* The active panel INHERITS visibility rather than setting it:
                 an explicit "visible" would override the shell's "hidden" on
                 the screen's own wrapper, and a hidden screen's map would show
                 through another screen. Found in the first capture of slice 4. */
              visibility: tab === active ? undefined : 'hidden',
            }}
          >
            {tab === 'chat' && chatInRail ? null : tabs[tab]}
          </div>
        ))}
      </div>
      {chatInRail &&
        createPortal(
          <div className="wb-rail-chat-body" style={accent}>
            {tabs.chat}
          </div>,
          rail.node!
        )}
    </div>
    </HideHandOffs.Provider>
    </RowHandOffs.Provider>
    </ScreenMore.Provider>
  );
}
