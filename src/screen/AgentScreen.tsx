/**
 * The agent screen — built once, used everywhere. Item S16.
 *
 * TWO LAYOUTS ON PURPOSE, ONE SCREEN. Where the shell gives the screen a place in the right rail (this site's console:
 * src/chat/railChat.ts), the agent's chat is drawn there by core's `AgentPanel` (core 0.7.3: the one agent panel, the same on every
 * site) and the centre is the work alone: the tool, with no tab row and no Chat tab (the shared console page of 2 Dec 2026, rules
 * B1 and B2). The agent's Knowledge pack and Credentials are not tabs beside the tool there (the maintainer, 3 Dec 2026): they
 * open from "About [name]" in the panel's header and show in the centre, with a way back to the tool. Where there is no rail (the
 * Agent Commons, which keeps its own screen and its Chat tab by the maintainer's answer of 2 Dec 2026), the chat is on a Chat tab,
 * with the tool, Knowledge pack and Credentials beside it. The team lead has no agent screen: he is the hero, drawn by core's
 * `HeroChat` (src/components/Desk.tsx). What differs arrives through the props and the one context; nothing in here knows which site
 * is hosting it.
 *
 * ONE SCREEN PER AGENT: Tool, only when the agent has one (Phoebe's criteria, Bridget's map, Calvin's calculator); Knowledge pack,
 * the cards, versions and sources it works from; Credentials, its exam and scores and nothing else. Maintainer's brief of
 * 8 Sep 2026. Memory is never a tab.
 *
 * THE TABS WEAR THE AGENT'S COLOUR — maintainer's ruling 3 of 9 Sep 2026: the row sits on a light tint of the agent's accent, the
 * active tab is a step darker, bold, and underlined in that accent. The accent is read from the host's token, never re-typed
 * (BRAND.md §6), and it is an identity here — a tint and a keyline, never a status dot (§2.6).
 *
 * "NEXT PHASE" ON EVERY STEP, at the right end of the tab row (slice 1, 9 Sep 2026). The screen does not know the journey; the
 * shell hands it the desk's hand-off (core's `DeskHandOff`). It is drawn there under 1280 pixels, where the agent is a slide-over
 * and the hand-off must stay on the page; from 1280 the chat's own hand-off is the way on.
 *
 * EVERY PANEL STAYS MOUNTED. A panel you are not on is hidden, not unmounted, for the same reason the shell keeps every desk
 * mounted: the map must not be rebuilt on a tab switch. A hidden panel takes no room on the page (`display: none`), except the
 * map's (`keepSized`), which keeps its size, out of sight, so it is still drawn when it comes back. The conversation itself is the
 * shell's, or its owner's, never this component's.
 */

import { useContext, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { AgentHost } from '@waterbots/core/heroChat/evidence';
import { DeskHandOff, RowHandOffs } from '@waterbots/core/heroChat/deskHandOff';
import { HandOffButton } from '@waterbots/core/heroChat/Transcript';
import { AgentAbout, RailChat } from '../chat/railChat';
import { noteOpenTab } from '../chat/openTab';
import { CREW } from '../lib/crew';
import { AboutAgentPage } from '@waterbots/core/consoleParts';
import { backTo } from '@waterbots/core/consoleWords';

export type ScreenTab = 'chat' | 'tool' | 'pack' | 'credentials';

/** What each tab shows. `tool` is left out when the agent has no tool. `chat` is drawn with the "About" link when the agent has a rail. */
export interface ScreenTabs {
  chat: (onAbout?: () => void) => ReactNode;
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

export default function AgentScreen({
  host,
  tabs,
  opensOn = 'chat',
  idSlug,
  toolLabel,
  active: heldActive,
  onActiveChange,
  dots,
  keepSized = false,
}: {
  host: AgentHost;
  tabs: ScreenTabs;
  /** The tab shown first. Chat, unless the chat is not live. With the chat in the rail there is no Chat tab: the first tab opens. */
  opensOn?: ScreenTab;
  /**
   * The Tool tab's name where the tool has one of its own — Phoebe's "Eligibility quiz" on the Commons, the maintainer's word of
   * 28 Oct 2026. "Tool" otherwise.
   */
  toolLabel?: string;
  /**
   * What the tab and panel ids are built from. Defaults to the host's name; a second consumer of the same agent on one
   * page — the Agent Commons beside the console, from 11 Sep 2026 — passes its own, because two mounted screens sharing
   * ids broke the tabs' labelling. Found in slice 3's browser walk.
   */
  idSlug?: string;
  /** The tab shown, where the consumer holds it. Left out, the screen holds its own. */
  active?: ScreenTab;
  onActiveChange?: (tab: ScreenTab) => void;
  /**
   * Tabs that carry a pulsing dot in the agent's colour, guiding the visitor there — Phoebe's Tool and Chat tabs on the
   * Agent Commons, the maintainer's word of 14 Nov 2026. The consumer decides when; the screen only draws.
   */
  dots?: Partial<Record<ScreenTab, boolean>>;
  /** The tool is the map: it keeps its size while another tab is open, so it is still drawn when the visitor comes back. */
  keepSized?: boolean;
}) {
  const [ownActive, setOwnActive] = useState<ScreenTab>(opensOn);
  const slug = idSlug ?? host.name.toLowerCase();
  /* The desk's hand-off, from the shell; none in the Agent Commons, which has no journey. */
  const surface = CREW.find((member) => member.name === host.name)?.surface;
  const handoffsFor = useContext(DeskHandOff);
  const handoffs = surface ? handoffsFor(surface) : [];
  /* What the row shows, so the chat does not show it again below 1280 pixels (the coach, 29 Nov 2026). */
  const rowLabels = handoffs.map((button) => button.label).join('\n');
  const inRow = useMemo(() => new Set(rowLabels === '' ? [] : rowLabels.split('\n')), [rowLabels]);
  /* THE RAIL LAYOUT: the shell gave a rail, and this agent's place in it. Its chat is drawn there, and there is no Chat tab. */
  const rail = useContext(RailChat);
  const railed = rail !== null && surface !== undefined;
  const place = railed ? rail[surface] ?? null : null;
  const about = useContext(AgentAbout);
  const aboutShown = railed && about.shown[surface] === true;
  /* EVERY PANEL STAYS MOUNTED (above): the panels are all of them; the row holds only the tabs a person can click. ON THE CONSOLE
     (one console, round 2) the tool is the one panel, and "About [name]" is core's About page in its place (`AboutAgentPage`), with
     the Knowledge pack and the Credentials as its tabs. The Agent Commons keeps its own tab row this round. */
  const order: ScreenTab[] = railed
    ? tabs.tool !== undefined ? ['tool'] : []
    : tabs.tool !== undefined ? ['chat', 'tool', 'pack', 'credentials'] : ['chat', 'pack', 'credentials'];
  const rowTabs: ScreenTab[] = railed ? [] : order;
  const wanted = railed ? 'tool' : heldActive ?? ownActive;
  const active = order.includes(wanted) ? wanted : order[0];
  const setActive = (tab: ScreenTab) => {
    if (railed) return;
    setOwnActive(tab);
    onActiveChange?.(tab);
  };
  const agentId = CREW.find((member) => member.name === host.name)?.id;
  /* THE NEXT STEP LIVES IN THE CHAT, AND THE CHAT SHOWS IT (the close walk, 5 Dec 2026). When this agent's part ends, the chip to the
     next agent appears at the foot of its panel with no new turn, and core's chat scrolls only when a turn changes. So the panel is
     scrolled to its foot when the hand-off appears; the person who finished her check sees the chip without hunting for it. */
  useEffect(() => {
    if (!place || rowLabels === '') return;
    const timer = window.setTimeout(() => {
      for (const element of place.querySelectorAll<HTMLElement>('*')) {
        if (element.scrollHeight > element.clientHeight && /auto|scroll/.test(getComputedStyle(element).overflowY)) {
          element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' });
        }
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [place, rowLabels]);
  /* Rule 42: the agent is told which tab is open on each turn (src/chat/openTab.ts). */
  useEffect(() => {
    noteOpenTab(host.name, aboutShown ? 'pack' : active ?? 'tool');
  }, [host.name, active, aboutShown]);

  /* The accent reaches the stylesheet as one custom property, set here from the host's token. The tab row, the active tab and the
     underline all read it; nothing below this line names a colour. */
  const accent = { '--screen-accent': `var(${host.colourToken})` } as CSSProperties;

  /* A panel not in view: on the rail layout it takes no room; the map keeps its size, out of sight. On the Commons the panels stack. */
  const hiddenStyle = (tab: ScreenTab): CSSProperties =>
    railed
      ? keepSized && tab === 'tool'
        ? { position: 'absolute', left: 0, right: 0, top: 0, visibility: 'hidden', pointerEvents: 'none' }
        : { display: 'none' }
      : { visibility: 'hidden' };

  return (
    <RowHandOffs.Provider value={inRow}>
      <div className="wb-screen" style={railed ? undefined : { height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {/* The row holds the tabs, on the Agent Commons alone: the console's agent screen has one panel, and core's About page. */}
        {!railed && (
        <div className="wb-tabs" style={accent}>
          <div className="wb-tabs-list">
            <div role="tablist" aria-label={`${host.name}'s screen`} className="wb-tabs-tablist">
              {rowTabs.map((tab) => (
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
                  {dots?.[tab] && tab !== active && <span className="wb-tab-dot" aria-hidden />}
                </button>
              ))}
            </div>
          </div>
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
        {aboutShown && agentId !== undefined && surface !== undefined && (
          <AboutAgentPage
            agent={agentId}
            knowledgePack={tabs.pack}
            credentials={tabs.credentials}
            action={
              <button type="button" className="wb-row-action" onClick={() => about.set(surface, false)}>
                <span aria-hidden>‹ </span>{backTo(toolLabel)}
              </button>
            }
          />
        )}

        {/* THE PANELS, and the one you are not on is hidden, not unmounted — slice 4, 9 Sep 2026, when the map became a Tool tab.
            A hidden panel is also out of the tab order, so nobody can type into a composer they cannot see. */}
        <div className="wb-panels" style={railed ? { position: 'relative' } : { flex: 1, minHeight: 0, position: 'relative' }}>
          {order.map((tab) => (
            <div
              key={tab}
              /* A panel with a tab in the row is that tab's; on the console the tool has none, so it is a region named for what it is. */
              role={rowTabs.includes(tab) ? 'tabpanel' : 'region'}
              className={`wb-tabpanel wb-tabpanel-${tab}${tab === active ? ' is-active' : ''}`}
              id={`wb-panel-${slug}-${tab}`}
              {...(rowTabs.includes(tab) ? { 'aria-labelledby': `wb-tab-${slug}-${tab}` } : { 'aria-label': tab === 'tool' && toolLabel ? toolLabel : LABELS[tab] })}
              aria-hidden={tab !== active}
              style={
                tab === active && !aboutShown
                  ? railed
                    ? undefined
                    : { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }
                  : hiddenStyle(tab)
              }
            >
              {tab === 'chat' ? tabs.chat() : tabs[tab]}
            </div>
          ))}
        </div>
        {/* The agent's panel, in its place in the right rail (rules B1 and B2). Nothing is drawn until the shell's place exists. */}
        {place && createPortal(tabs.chat(() => about.set(surface!, !aboutShown)), place)}
      </div>
    </RowHandOffs.Provider>
  );
}
