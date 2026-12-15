/**
 * THE SITE'S EXPORT MODE (rule 22, core 0.6.1, 28 Nov 2026). From 14 Dec 2026 (one console, round 2) the report opens in core's reader
 * (`ReportReader`), whose Export prints it through core's print part; this file keeps only the one thing the site decides: under 600 pixels
 * core opens the report in its own tab by itself, and inside a browser built into an app this site says "tab" too, to the reader and to
 * Calvin's and Violet's own Export buttons alike.
 */

import type { ExportMode } from '@waterbots/core/print';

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

