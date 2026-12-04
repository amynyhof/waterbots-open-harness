/**
 * The agent screen — built once, used everywhere. Item S16.
 *
 * THREE LAYOUTS ON PURPOSE, ONE SCREEN. Where the shell gives the screen a place in the right rail (this site's console:
 * src/chat/railChat.ts), the agent's chat is drawn in that rail and the centre is the work alone: the tool, with no tab row and
 * no Chat tab (the shared console page of 2 Dec 2026, rules B1 and B2). The agent's Knowledge pack and Credentials are not tabs
 * beside the tool there (the maintainer, 3 Dec 2026): they open from the "About [name]" link at the head of the rail and show in
 * the centre, with a way back to the tool. THE TEAM LEAD IS THE HERO (`hero`, the new look of 3 Dec 2026, rule 8): his chat is in
 * the centre and his screen has no right rail; the project record opens in the centre in its place, with a plain way back to
 * him, and the shell holds which of the two shows (`active`). Where there is no rail (the Agent Commons, which keeps its own
 * screen and its Chat tab by the maintainer's answer of 2 Dec 2026), the screen is as it was: the chat in the middle on a Chat
 * tab, and the tool, Knowledge pack and Credentials beside it. What differs arrives through the
 * props and the one context; nothing in here knows which site is hosting it.
 *
 * ONE SCREEN PER AGENT: Tool, only when the agent has one (Phoebe's criteria, Bridget's map, Calvin's calculator,
 * Wellington's project record); Knowledge pack, the cards, versions and sources it works from; Credentials, its exam and
 * scores and nothing else. Maintainer's brief of 8 Sep 2026, amended the same day to four tabs. Memory is never a tab.
 *
 * THE TABS WEAR THE AGENT'S COLOUR — maintainer's ruling 3 of 9 Sep 2026: the row sits on a light tint of the agent's
 * accent, the active tab is a step darker, bold, and underlined in that accent. The accent is read from the host's token,
 * never re-typed (BRAND.md §6), and it is an identity here — a tint and a keyline, never a status dot (§2.6).
 *
 * "NEXT PHASE" ON EVERY STEP, at the right end of the tab row, the four calls of slice 1 approved on 9 Sep 2026. The
 * screen does not know the journey; the shell hands it the desk's hand-off (src/chat/deskHandOff.ts). It is drawn there
 * under 1280 pixels, where the agent is a slide-over and the hand-off must stay on the page; from 1280 the chat's own
 * hand-off is the way on.
 *
 * WHERE THE CHAT IS NOT LIVE, the Tool tab opens first (`opensOn`), and the one plain line saying the agent is not
 * answering yet belongs on the Chat tab, not on Tool — ruling 1 of 9 Sep 2026. Tool is just the tool.
 *
 * EVERY PANEL STAYS MOUNTED. A tab you are not on is hidden, not unmounted, for the same reason the desk and the map stay
 * mounted in the shell: the map must not be rebuilt on a tab switch. The conversation itself is the shell's, or its
 * owner's, never this component's — one conversation per agent, held above it, and drawn in its own place in the rail
 * whichever desk is in view, so none is lost.
 */

import { useContext, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { AgentHost } from '../chat/evidence';
import { DeskHandOff, RowHandOffs } from '../chat/deskHandOff';
import { AgentAbout, RailChat } from '../chat/railChat';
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

export default function AgentScreen({
  host,
  tabs,
  opensOn = 'chat',
  idSlug,
  toolLabel,
  active: heldActive,
  onActiveChange,
  dots,
  hero = false,
}: {
  host: AgentHost;
  tabs: ScreenTabs;
  /** The tab shown first. Chat, unless the chat is not live. With the chat in the rail there is no Chat tab: the first tab opens. */
  opensOn?: ScreenTab;
  /**
   * The Tool tab's name where the tool has one of its own — Phoebe's "Eligibility quiz" on the Commons, the maintainer's
   * word of 28 Oct 2026; Wellington's "Project record" on the console (2 Dec 2026). "Tool" otherwise.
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
   * Agent Commons, the maintainer's word of 14 Nov 2026. The consumer decides when; the screen only draws. The console,
   * with its chat in the rail beside the tool, has nothing to guide the visitor to and passes none.
   */
  dots?: Partial<Record<ScreenTab, boolean>>;
  /**
   * The team lead's screen on the console (rule 8): his chat is in the centre, not in a rail, and `active` (held by the shell)
   * says whether the chat or the tool (the project record) shows. There is no tab row: a plain way back to him stands in it.
   */
  hero?: boolean;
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
  /* THE RAIL LAYOUT: the shell gave a rail, and this agent's place in it. Its chat is drawn there, and there is no Chat tab. The
     centre shows the tool; "About [name]" in the rail's head shows the Knowledge pack and Credentials in its place. */
  const rail = useContext(RailChat);
  const railed = !hero && rail !== null && surface !== undefined;
  const place = railed ? rail[surface] ?? null : null;
  const about = useContext(AgentAbout);
  const aboutShown = (railed || hero) && surface !== undefined && about.shown[surface] === true;
  const [aboutTab, setAboutTab] = useState<'pack' | 'credentials'>('pack');
  /* EVERY PANEL STAYS MOUNTED (below): the panels are all of them; the row holds only the tabs a person can click. */
  const order: ScreenTab[] = railed
    ? tabs.tool !== undefined ? ['tool', 'pack', 'credentials'] : ['pack', 'credentials']
    : tabs.tool !== undefined ? ['chat', 'tool', 'pack', 'credentials'] : ['chat', 'pack', 'credentials'];
  const rowTabs: ScreenTab[] = railed || hero ? (aboutShown ? ['pack', 'credentials'] : []) : order;
  const wanted = railed ? (aboutShown ? aboutTab : 'tool') : hero ? (aboutShown ? aboutTab : heldActive ?? 'chat') : heldActive ?? ownActive;
  const active = order.includes(wanted) ? wanted : order[0];
  const setActive = (tab: ScreenTab) => {
    if (railed || hero) {
      if (tab === 'pack' || tab === 'credentials') setAboutTab(tab);
      return;
    }
    setOwnActive(tab);
    onActiveChange?.(tab);
  };
  /* Rule 42: the agent is told which tab is open on each turn (src/chat/openTab.ts). */
  useEffect(() => {
    noteOpenTab(host.name, active);
  }, [host.name, active]);

  /* The accent reaches the stylesheet as one custom property, set here from
     the host's token. The tab row, the active tab and the underline all read
     it; nothing below this line names a colour. */
  const accent = { '--screen-accent': `var(${host.colourToken})` } as CSSProperties;

  return (
    <RowHandOffs.Provider value={inRow}>
    <div className="wb-screen" style={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* The row holds the tabs, and under 1280 pixels the hand-off (rules 28 and 29). On the console the tabs show only while
          About is open, with the way back to the tool in front of them; from 1280 a row with neither is not drawn (base.css). */}
      <div className={hero && !aboutShown && active !== 'tool' ? 'wb-tabs is-bare' : 'wb-tabs'} style={accent}>
      <div className="wb-tabs-list">
      {aboutShown && surface !== undefined && (
        <button type="button" className="wb-tabs-back" onClick={() => about.set(surface, false)}>
          <span aria-hidden>‹ </span>Back to {hero ? (heldActive === 'tool' ? toolLabel ?? 'the tool' : host.name) : toolLabel ?? 'the tool'}
        </button>
      )}
      {/* THE PLAIN WAY BACK TO THE TEAM LEAD (rule B5, the maintainer's answer of 3 Dec 2026): while the project record is open
          in his place, one link takes the visitor back to him. */}
      {hero && !aboutShown && active === 'tool' && (
        <button type="button" className="wb-tabs-back" onClick={() => onActiveChange?.('chat')}>
          <span aria-hidden>‹ </span>Back to {host.name}
        </button>
      )}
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
            /* A panel with a tab in the row is that tab's; on the console the tool has none, so it is a region named for what it is. */
            role={rowTabs.includes(tab) ? 'tabpanel' : 'region'}
            className={`wb-tabpanel wb-tabpanel-${tab}${tab === active ? ' is-active' : ''}`}
            id={`wb-panel-${slug}-${tab}`}
            {...(rowTabs.includes(tab) ? { 'aria-labelledby': `wb-tab-${slug}-${tab}` } : { 'aria-label': tab === 'tool' && toolLabel ? toolLabel : LABELS[tab] })}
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
            {tabs[tab]}
          </div>
        ))}
      </div>
      {/* The agent's chat, in its place in the right rail (rules B1 and B2). Nothing is drawn until the shell's place exists. */}
      {place &&
        createPortal(
          <div className="wb-rail-chat-body" style={accent}>
            {tabs.chat}
          </div>,
          place
        )}
    </div>
    </RowHandOffs.Provider>
  );
}
