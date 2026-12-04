/**
 * "How the Commons works" — the Agent Commons' longer explanation, on its own page at /commons/how-it-works.
 *
 * MOVED OFF THE TOP OF THE LIST, NOTHING DELETED (the new look, rule 7, and the maintainer's answer of 3 Dec 2026). The list's top is
 * short now: the label, the title, one line and one link here. What stood above the list is here, in the words it always had: the
 * opening in two paragraphs and the four points on how it works (the maintainer's, 28 Oct 2026, exactly), the grading note (28 Oct
 * 2026), the line to the Supporters page (16 Nov 2026, #176), and Wellington leaning, soft and faded, in the blank space at the right.
 * The way back to the list is above the title.
 */

import { COMMONS_LABEL, SUPPORTERS_PATH, COMMONS_PATH } from '../lib/pages';
import { SUPPORTERS_LINK } from '../lib/supporters';
import { linkTo } from '../lib/site';
import WellingtonLeaning from './WellingtonLeaning';

/**
 * How It Works — the maintainer's four points, her words exactly, 28 Oct 2026.
 * The first no longer gives every agent a calculation engine: her later word
 * the same day, that the page follows the opening, where an agent uses a
 * calculator or tool only where its task needs one.
 */
const HOW_IT_WORKS: { lead: string; body: string }[] = [
  {
    lead: 'One module, everywhere:',
    body:
      'The same agent, knowledge pack, and any calculator or tool it uses are built to power both ' +
      'Agent Commons and WaterBots, so results match wherever they’re used.',
  },
  {
    lead: 'Open by default:',
    body:
      'Agent code is released under the Apache 2.0 license. Methodologies, documentation, and ' +
      'guidance are shared under CC BY 4.0, making them freely available with attribution.',
  },
  {
    lead: 'Built with experts and partners:',
    body:
      'We co-develop modules with utility leaders, researchers, consultants, funders, and ' +
      'technical experts. Organizations can sponsor or steward individual modules, with full ' +
      'credit and ownership clearly recognized in the Commons.',
  },
  {
    lead: 'Transparent and verifiable:',
    body:
      'Every agent includes its underlying methodology, reference materials, assumptions, and ' +
      'testing approach, so users can understand exactly how results are generated.',
  },
];

/** The opening's first sentence, in the live words: the one line under the list's title (rule 7). */
export const OPENING_LINE =
  'A free, open library of AI agents designed for water projects of every kind, from safe drinking water and wastewater ' +
  'management to watershed protection and resilience planning.';

/** The rest of the opening, her words exactly, from her second wording of 28 Oct 2026. */
const OPENING_REST =
  'Each agent is purpose-built for one task on the journey to impact funding, from checking eligibility to estimating results. ' +
  'Agents work from a knowledge pack curated by domain experts, so they can cite sources for every answer. Where a task needs ' +
  'one, they also use a transparent calculator or tool.';

export default function CommonsHow({ onBack, onSupporters }: { onBack: () => void; onSupporters: () => void }) {
  return (
    <div className="wb-shelf-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', scrollbarGutter: 'stable both-edges' }}>
      <div className="wb-shelf-page wb-how-page">
        <WellingtonLeaning className="wb-commons-wellington" style={{ position: 'absolute', top: 108, right: 38, opacity: 0.13 }} />
        <a
          className="wb-how-back"
          href={linkTo(COMMONS_PATH)}
          onClick={(e) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            onBack();
          }}
        >
          <span aria-hidden>‹ </span>
          {COMMONS_LABEL}
        </a>
        <p className="wb-shelf-label">Open library</p>
        <h1 className="wb-shelf-title">How the Commons works</h1>
        {/* The opening — her words exactly, from her second wording of 28 Oct 2026. */}
        <p className="wb-how-text">
          {OPENING_LINE} {OPENING_REST}
        </p>
        <p className="wb-how-text">
          Explore the agents, review their methods, test their outputs, and see exactly where every answer comes from. Community
          ratings coming soon.
        </p>
        {/* SUPPORTERS — one quiet line under the opening, approved 16 Nov 2026 on #176. */}
        <p className="wb-how-text wb-how-quiet">
          <a
            className="wb-quiet-link"
            href={linkTo(SUPPORTERS_PATH)}
            onClick={(e) => {
              if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              onSupporters();
            }}
          >
            {SUPPORTERS_LINK}
          </a>
        </p>

        <h2 className="wb-shelf-label wb-how-heading">How it works</h2>
        <ul className="wb-how-list">
          {HOW_IT_WORKS.map((point) => (
            <li key={point.lead}>
              <strong>{point.lead}</strong> {point.body}
            </li>
          ))}
        </ul>
        {/* The grading note — her words exactly, 28 Oct 2026. */}
        <p className="wb-how-text wb-how-quiet wb-how-grading">
          Grades come from an independent exam. Each agent is tested outside this site against real, completed projects, and scored on
          whether it gets the answers right. No agent has sat its exam yet.
        </p>
      </div>
    </div>
  );
}
