/**
 * The screening report — item S21, the maintainer's word of 14 Nov 2026; from 30 Nov 2026 on core's one report frame
 * (core 0.6.4, `ScreeningReport`; the shared console page, rules 45 to 52).
 *
 * PRINT-ONLY. Hidden on screen; "Export report (PDF)" in the left rail prints it through core's print part, or opens it
 * in its own tab (src/lib/exportReport.ts).
 *
 * THE FRAME IS CORE'S, AND EACH SECTION IS ITS AGENT'S. This site draws none of its own: no masthead, title, project
 * details, "how produced", "use of figures" or footer, and no calculator's report inside it. It hands core's frame five
 * parts, each from the shared project record or from the agent's own package:
 *   1. the project record (Wellington): core's rows under the record's shared titles (`recordRows`);
 *   2. the funding paths (Phoebe): her package's part (`phoebeReportPart`);
 *   3. partners and place (Bridget): her package's part (`bridgetReportPart`);
 *   4. the carbon estimate (Calvin) and 5. the water estimate (Violet): each made by its package from its screen's own run
 *      when the report is drawn (src/lib/reportParts.ts).
 * A section with nothing to say is left out, and core numbers the rest; it also gives the sources, the versions, the
 * appendix with each calculator's full working, and the accuracy line. The site passes the day of the export, the
 * default footer line, and the footer line the maintainer approved on 29 Nov 2026, the same on both sites, word for word:
 * "Questions about this report: hello@waterbots.ai". This site's own words go through core's `Plain` (core 0.6.5), so
 * any short form in them is spelled out at first use. Bridget's part reads the pin the site holds (bridget 0.4.1).
 */

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Plain } from '@waterbots/core/shortForms';
import type { MapPin } from '../lib/visit';
import {
  RecordTable,
  ScreeningReport as CoreScreeningReport,
  recordRows,
  type CalculatorPart,
  type ReportPart,
} from '@waterbots/core/report';
import type { ProjectRecord } from '@waterbots/core/record';
import { phoebeReportPart } from '@waterbots/phoebe/screen';
import { bridgetReportPart } from '@waterbots/bridget/screen';
import { COUNTRIES } from '@waterbots/calvin/engine';
import { VERSION as WELLINGTON_VERSION } from '@waterbots/wellington';
import { REPORT_STAMP_EVENT, SCREENING_REPORT_ID } from '../lib/exportReport';
import { partNow } from '../lib/reportParts';

/** The country's name for its code, from Calvin's country list, which the record's country codes come from. */
const countryName = (iso: string) => COUNTRIES.find((c) => c.iso === iso)?.name;

export default function ScreeningReport({
  record,
  pin,
  carbon,
  water,
}: {
  /** The shared project record, as it stands (J3). */
  record: ProjectRecord;
  /** The basin pinned with Bridget, as the site holds it, for her section (bridget 0.4.1). */
  pin: MapPin | null;
  /** Calvin's figure counts in this screening: he was called, and his figure shows. */
  carbon: boolean;
  /** Violet's figure counts in this screening. */
  water: boolean;
}) {
  /* THE DAY IT IS EXPORTED (rule 45): set just before core's print part copies the report, so the copy carries the day the
     person pressed Export. Only the day is printed. Redrawing then also asks each calculator for its part as it stands. */
  const [prepared, setPrepared] = useState(() => new Date());
  useEffect(() => {
    const before = () => flushSync(() => setPrepared(new Date()));
    window.addEventListener(REPORT_STAMP_EVENT, before);
    return () => window.removeEventListener(REPORT_STAMP_EVENT, before);
  }, []);

  const rows = recordRows(record, { countryName });
  const recordPart: ReportPart = {
    agent: 'wellington',
    agentName: 'Wellington',
    body: <RecordTable rows={rows} />,
    version: WELLINGTON_VERSION,
  };
  const phoebeLooked = Object.keys(record.pathways).length > 0 || Object.keys(record.eligibility ?? {}).length > 0;
  const funding = phoebeLooked ? phoebeReportPart(record) : undefined;
  const partners = record.place.basin || pin ? bridgetReportPart(record, { pin }) : undefined;
  const carbonPart: CalculatorPart | undefined = carbon ? (partNow('carbon') ?? undefined) : undefined;
  const waterPart: CalculatorPart | undefined = water ? (partNow('water') ?? undefined) : undefined;

  return (
    <CoreScreeningReport
      id={SCREENING_REPORT_ID}
      className="wb-screening-report"
      hidden
      prepared={prepared}
      record={recordPart}
      {...(funding ? { funding } : {})}
      {...(partners ? { partners } : {})}
      {...(carbonPart ? { carbon: carbonPart } : {})}
      {...(waterPart ? { water: waterPart } : {})}
      contact={
        <>
          <Plain text="Questions about this report: " />
          <a href="mailto:hello@waterbots.ai">hello@waterbots.ai</a>
        </>
      }
    />
  );
}
