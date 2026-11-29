/**
 * THE SCREENING REPORT EXPORT (S21), on core's print part (core 0.6.0; the shared console page of 26 Nov 2026,
 * rule 13). Moved out of App.tsx in family 4, and from 27 Nov 2026 the site's own print rules and fallback tab
 * are gone: core copies the report into a print area of its own under <body>, so no console panel can clip it;
 * opens it in its own tab when no print window opens; and clears the print area however the print ends, so a
 * cancelled print followed by a second Export prints in full.
 *
 * RULE 22, ON CORE'S TAB MODE (core 0.6.1, 28 Nov 2026): under 600 pixels wide, or inside a browser built into an
 * app, Export opens the report in its own tab instead of the print window, because that window's buttons can be
 * out of reach there. Core decides the width itself; this site tells it only when it runs in a browser built into
 * an app (`siteExportMode`), and passes the same choice to Calvin's and Violet's own Export buttons. Every word is
 * core's (`exportHint`, `exportOutcomeLine`), so both sites say the same thing.
 */

import { exportMode, printReport, type ExportMode, type ExportOutcome } from '@waterbots/core/print';
import { EXPORT_WORDS, exportOutcomeLine } from '@waterbots/core/consoleWords';

/** Sent just before the report is copied, so each part of it sets its time stamp first (CalvinCalculator.tsx). */
export const REPORT_STAMP_EVENT = 'wb-report-stamp';

/** The screening report's own root (src/components/ScreeningReport.tsx). */
export const SCREENING_REPORT_ID = 'wb-screening-report';

/** The Export button's one name, the same on both sites (core's words). */
export const EXPORT_BUTTON = EXPORT_WORDS.button;

/**
 * A browser built into an app: Android's web view (`; wv)` or "WebView"), the in-app browsers of the large chat
 * and social apps, which name themselves, and a desktop app's own browser (Electron). Read from the browser's
 * own name for itself; a browser that hides it is treated as a full one, and core's print part still catches a
 * print window that never opens.
 */
const BUILT_IN = /; wv\)|\bWebView\b|FBAN|FBAV|Instagram|LinkedInApp|Line\/|MicroMessenger|Snapchat|Electron\//;

/**
 * This site's choice of Export mode for core (rule 22): "tab" inside a browser built into an app, and otherwise none,
 * so core decides by the width (the tab under 600 pixels). Passed to core's print part and to Calvin's and Violet's
 * screens alike.
 */
export function siteExportMode(): ExportMode | undefined {
  return typeof navigator !== 'undefined' && BUILT_IN.test(navigator.userAgent) ? 'tab' : undefined;
}

/** What the last export did, with the mode it used, so the words match. */
export type ScreeningExport = { mode: ExportMode; outcome: ExportOutcome };

/** What the site says after an export: core's line for its mode and outcome. Empty when it printed. */
export function exportSaid(done: ScreeningExport): string {
  return exportOutcomeLine(done.mode, done.outcome) ?? '';
}

/**
 * Exports the screening report from the visitor's own click, and resolves to what really happened. If the report is
 * not on the page, which the site never shows a button for, it says so in core's words for an export that failed.
 */
export async function printScreeningReport(): Promise<ScreeningExport> {
  const mode = exportMode(siteExportMode());
  const report = document.getElementById(SCREENING_REPORT_ID);
  if (!report) return { mode, outcome: 'failed' };
  window.dispatchEvent(new Event(REPORT_STAMP_EVENT));
  /* THE PAGE TITLE READS "WaterBots.AI screening report" (rule 45, 29 Nov 2026) while the report prints, and the page's
     own title comes back after. A report opened in its own tab takes its title from core's print part. */
  const title = document.title;
  document.title = REPORT_PAGE_TITLE;
  try {
    return { mode, outcome: await printReport(report, { mode }) };
  } finally {
    document.title = title;
  }
}

/** The screening report's page title (rule 45). */
export const REPORT_PAGE_TITLE = 'WaterBots.AI screening report';
