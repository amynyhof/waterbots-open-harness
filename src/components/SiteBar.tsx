/**
 * The top bar, on every page of this site — core's `TopBar`, 66 pixels tall (the new look of 3 Dec 2026, rule 1).
 *
 * TWO KINDS OF BAR, BY WHERE THE VISITOR IS. During a screening (the console) it is the bright blue bar of the free screening: the
 * word mark in white, the small label "FREE SCREENING", Sign in in white, and a white button with blue words. On the Agent Commons
 * and the pages under it (Register your interest, Supporters) it is the white public bar: the word mark in dark ink, the menu
 * links Consulting, Open Source and Agent Commons (the open one in a white outlined pill), Sign in, and a blue button. The
 * bar holds no project name and no journey (rule 2): the left rail does. It holds no "Menu" button: during a screening the three
 * menu links sit at the foot of the left rail (the maintainer, 3 Dec 2026).
 *
 * THE ONE BUTTON IS THE SAVE DOOR (the maintainer's word of 21 Nov 2026, src/components/SaveDoor.tsx): "Sign up" until something is
 * on the record, then "Save and sign up". What goes with the visitor (the box that sends the project to the team, and what went
 * wrong if saving failed) opens as a small panel under the button, so the bar stays 66 pixels and nothing is lost
 * (the maintainer, 3 Dec 2026, answer 3).
 *
 * EVERY ADDRESS goes through core's safe-link check (`linkTo`, src/lib/site.ts).
 */

import type { MouseEvent, ReactNode } from 'react';
import { TopBar, type BarLink } from '@waterbots/core/ConsoleFrame';
import type { Page } from '../lib/pages';
import { MENU_HOME, MENU_LINKS, MENU_SIGN_IN, MENU_SIGN_UP, linkTo } from '../lib/site';
import { MenuSave, MenuSaveUnder, type SaveDoor } from './SaveDoor';

export default function SiteBar({
  kind,
  page,
  onPage,
  buttonBlue = true,
  save,
}: {
  /** The free screening's blue bar on the console, the white public bar everywhere else. */
  kind: 'free' | 'public';
  page: Page;
  onPage: (page: Page) => void;
  /** One blue button at a time (src/lib/blue.ts): quiet when another is the next step. */
  buttonBlue?: boolean;
  /** The save door, on the console only. Once something is on the record the one button is Save. */
  save?: SaveDoor;
}) {
  const saving = save !== undefined && save.show;
  /* A link to one of this site's own pages opens in place, so a visit is not lost; a modified click keeps the browser's own. */
  const nav: BarLink[] = MENU_LINKS.map((link) => ({
    id: link.page ?? 'consulting',
    label: link.label,
    href: linkTo(link.href),
    onClick: (e?: MouseEvent) => {
      if (!link.page || !e || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      onPage(link.page);
    },
  }));
  const open = page === 'commons' ? 'commons' : page === 'console' ? 'console' : undefined;

  const right: ReactNode = (
    <div className="wb-bar-end" data-kind={kind}>
      <a className="wb-bar-signin" href={linkTo(MENU_SIGN_IN.href)}>
        {MENU_SIGN_IN.label}
      </a>
      {saving ? (
        <MenuSave save={save} blue={buttonBlue} />
      ) : (
        <a className={`wb-bar-signup${buttonBlue ? '' : ' is-quiet'}`} href={linkTo(MENU_SIGN_UP.href)}>
          {MENU_SIGN_UP.label}
        </a>
      )}
      {saving && <MenuSaveUnder save={save} />}
    </div>
  );

  return (
    <div className="wb-top-bar">
      {kind === 'free' ? (
        <TopBar kind="free" onBrand={() => window.open(linkTo(MENU_HOME.href), '_blank', 'noopener,noreferrer')} right={right} />
      ) : (
        <TopBar kind="public" onBrand={() => window.location.assign(linkTo(MENU_HOME.href) ?? '/')} nav={nav} open={open} right={right} />
      )}
    </div>
  );
}
