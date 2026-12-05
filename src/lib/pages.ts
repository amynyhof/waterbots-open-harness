/**
 * The site's two pages, and the address each one answers to.
 *
 * THE CONSOLE AT "/", THE AGENT COMMONS AT "/commons". Item S18, slice 2,
 * approved 9 Sep 2026: the Commons lives at its own address, opened from the
 * site menu (from 28 Oct 2026, the main site's menu) and never on the journey
 * bar, which stays the journey. This module is the one home for that address; the shell reads
 * it on arrival and writes it when the visitor moves, and vercel.json's one
 * rewrite rule sends the address to the same page the console loads from.
 *
 * NOTHING HERE IS A ROUTER. Two pages, one path each, read once on arrival
 * and kept in step with the browser's back button by the shell. A path that
 * is neither is the console, because a wrong address should open the site,
 * not a blank page.
 *
 * A MODULE HAS AN ADDRESS OF ITS OWN, from 28 Oct 2026 by the maintainer's
 * word: `/commons/<slug>`, e.g. /commons/phoebe. Opening a module writes it,
 * the list's address returns to the list, and the address can be shared and
 * opened directly. The slugs live on the Commons shelf (src/lib/commonsShelf.ts);
 * a slug no open module answers to opens the list.
 *
 * A PAGE IS NOT A SURFACE. The console's four surfaces (src/lib/surfaces.ts)
 * live inside the console page and are chosen by the journey bar; the Commons
 * has no journey bar and no surfaces. Stepping to the Commons hides the
 * console rather than unmounting it, for the same reason the surfaces hide
 * one another — a conversation, a drawn map and a chosen tab all survive the
 * step away and back.
 */

export type Page = 'console' | 'commons' | 'interest' | 'supporters';

/**
 * THE INTEREST FORM AT "/interest" — Register your interest, the maintainer's
 * plan of 14 Nov 2026, approved 16 Nov 2026. A third page under the same
 * menu; `?module=<slug>` opens it with a Commons module already chosen.
 */
export const INTEREST_PATH = '/interest';

/**
 * THE SUPPORTERS PAGE AT "/supporters" — approved 16 Nov 2026, the maintainer's word on #176. A
 * fourth page under the same menu, reached from the Commons and the interest form, never from the
 * menu itself, which is the main site's.
 */
export const SUPPORTERS_PATH = '/supporters';

/** The Commons' address, without a host. */
export const COMMONS_PATH = '/commons';

/**
 * "HOW THE COMMONS WORKS" at "/commons/how-it-works" (the maintainer, 3 Dec 2026): the long explanation that stood above the list,
 * on its own page beside it. It is a Commons address that is not a module's, so no module may take the slug.
 */
export const COMMONS_HOW_PATH = '/commons/how-it-works';

/** Whether a path is the "How the Commons works" page. A trailing slash is tolerated. */
export function isCommonsHow(address: string): boolean {
  const pathname = address.split('?')[0];
  return pathname === COMMONS_HOW_PATH || pathname === `${COMMONS_HOW_PATH}/`;
}

/** The Commons' name, as the site menu and the Commons' way back say it. */
export const COMMONS_LABEL = 'Agent Commons';

/**
 * Which page a path opens. A trailing slash is tolerated because a typed
 * address often carries one; anything else is the console.
 */
export function pageFromPath(address: string): Page {
  /* A move to the form may carry ?module=; the page is the path alone. */
  const pathname = address.split('?')[0];
  if (pathname === INTEREST_PATH || pathname === `${INTEREST_PATH}/`) return 'interest';
  if (pathname === SUPPORTERS_PATH || pathname === `${SUPPORTERS_PATH}/`) return 'supporters';
  return pathname === COMMONS_PATH || pathname.startsWith(`${COMMONS_PATH}/`) ? 'commons' : 'console';
}

/** The interest form's address, with a Commons module already chosen if one is named. */
export function pathForInterest(module?: string): string {
  return module ? `${INTEREST_PATH}?module=${encodeURIComponent(module)}` : INTEREST_PATH;
}

/** The module a Commons path names, or null on the list. One segment only. */
export function moduleFromPath(pathname: string): string | null {
  if (isCommonsHow(pathname)) return null;
  const match = /^\/commons\/([a-z0-9-]+)\/?$/.exec(pathname);
  return match ? match[1] : null;
}

/** The address of one module on the Commons. */
export function pathForModule(slug: string): string {
  return `${COMMONS_PATH}/${slug}`;
}

/** The path the shell writes into the address when a visitor moves. */
export function pathForPage(page: Page): string {
  if (page === 'supporters') return SUPPORTERS_PATH;
  return page === 'commons' ? COMMONS_PATH : page === 'interest' ? INTEREST_PATH : '/';
}
