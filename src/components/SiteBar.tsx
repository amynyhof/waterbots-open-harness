/**
 * THE TOP BAR IS CORE'S (one console, round 2, 14 Dec 2026; the target of 12 Dec, change 1). On the console and the two pages its fourth
 * link opens (Register your interest, Supporters) it is core's white free bar: the site passes its four links (`FREE_BAR_WORDS.links`),
 * what "Sign in" does, what the blue button does, whether something is on the record, and what Export does. Core draws every word: "Sign
 * up" until something is on the record, "Save and sign up" after, and Export only then. The Agent Commons keeps core's white public bar
 * this round. What is left here is the save's states: the button waits while the save runs, and under it the line that says what went
 * wrong, or the box that sends the project to the team (src/components/SaveDoor.tsx).
 */

import type { MouseEvent } from 'react';
import { TopBar, type BarLink } from '@waterbots/core/ConsoleFrame';
import { FREE_BAR_WORDS } from '@waterbots/core/consoleWords';
import { pathForInterest, type Page } from '../lib/pages';
import { MENU_HOME, MENU_LINKS, MENU_SIGN_IN, MENU_SIGN_UP, linkTo } from '../lib/site';
import { SaveUnder, type SaveDoor } from './SaveDoor';

/** A link to one of this site's own pages opens in place, so a visit is not lost; a modified click keeps the browser's own. */
function inPlace(go: () => void) {
  return (e?: MouseEvent) => {
    if (!e || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go();
  };
}

export default function SiteBar({
  kind,
  page,
  onPage,
  onInterest,
  save,
  onExport,
  dispatches,
}: {
  /** Core's free bar on the console and its pages; the public bar on the Agent Commons. */
  kind: 'free' | 'public';
  page: Page;
  onPage: (page: Page) => void;
  onInterest: () => void;
  /** The save, on the free bar. */
  save?: SaveDoor;
  /** Opens the report, once something is on the record. */
  onExport?: () => void;
  /** Core's "Dispatches" link on the free bar (the walk of 15 Dec, finding 6): the way back to the team lead's full chat. */
  dispatches?: { onClick: () => void; open?: boolean };
}) {
  const [consulting, openSource, commons] = MENU_LINKS;
  const onHome = () => window.open(linkTo(MENU_HOME.href), '_blank', 'noopener,noreferrer');

  if (kind === 'free') {
    const words = FREE_BAR_WORDS.links;
    const nav: BarLink[] = [
      { id: 'consulting', label: words.consulting, href: linkTo(consulting.href) },
      { id: 'console', label: words.openSource, href: linkTo(openSource.href), onClick: inPlace(() => onPage('console')) },
      { id: 'commons', label: words.agentCommons, href: linkTo(commons.href), onClick: inPlace(() => onPage('commons')) },
      { id: 'interest', label: words.registerInterest, href: linkTo(pathForInterest()), onClick: inPlace(onInterest) },
    ];
    const onRecord = save?.show === true;
    const busy = save?.sealing.kind === 'sealing' || save?.sealing.kind === 'sealed';
    return (
      <div className="wb-top-bar">
        <TopBar
          kind="free"
          onBrand={onHome}
          nav={nav}
          signIn={{ href: linkTo(MENU_SIGN_IN.href) }}
          save={{
            /* Sign up with nothing on the record goes to the main site's welcome page; with something on it, the save seals it. */
            onClick: () => (onRecord && save ? save.onSeal() : window.location.assign(linkTo(MENU_SIGN_UP.href) ?? '/')),
            disabled: busy,
          }}
          onRecord={onRecord}
          {...(dispatches ? { dispatches } : {})}
          {...(onExport && onRecord ? { exportIt: { onClick: onExport, disabled: busy } } : {})}
          {...(save && onRecord ? { right: <SaveUnder save={save} /> } : {})}
        />
      </div>
    );
  }

  const nav: BarLink[] = MENU_LINKS.map((link) => ({
    id: link.page ?? 'consulting',
    label: link.label,
    href: linkTo(link.href),
    ...(link.page ? { onClick: inPlace(() => onPage(link.page!)) } : {}),
  }));
  const open = page === 'commons' ? 'commons' : page === 'console' ? 'console' : undefined;
  return (
    <div className="wb-top-bar">
      <TopBar
        kind="public"
        onBrand={() => window.location.assign(linkTo(MENU_HOME.href) ?? '/')}
        nav={nav}
        open={open}
        right={
          <div className="wb-bar-end" data-kind="public">
            <a className="wb-bar-signin" href={linkTo(MENU_SIGN_IN.href)}>
              {MENU_SIGN_IN.label}
            </a>
            <a className="wb-bar-signup" href={linkTo(MENU_SIGN_UP.href)}>
              {MENU_SIGN_UP.label}
            </a>
          </div>
        }
      />
    </div>
  );
}
