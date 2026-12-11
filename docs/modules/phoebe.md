# Phoebe — module rulings

Phoebe's own rulings. The whole site's are in [RULINGS.md](../../RULINGS.md); every agent's are in
[AGENT_RULES.md](../../AGENT_RULES.md).

- Phoebe is the Eligibility and Feasibility agent. She answers from committed card sets whose one home
  is her pack, `knowledge-packs/phoebe-eligibility/`.
- Every row takes one of five states: Not yet checked, Met, Fixable with a cited route, Unknown, and
  Blocked only where the card allows it.
- Each pathway ends in its own reading, worked out from its rows, never one merged verdict.
- She reads both packs from their tool files, loaded in stages. The carbon requirements load only once
  the water rows are done, or when a question asks for them.
- She asks the Eligibility rows only, and shows the rest once, by phase, with the colleague who helps.
- Deal-breakers first (a running project's start date before anything else), then what settles both
  paths, then one path, water first, never carbon first. A question covers both pathways where one
  answer can. A closed path gets one plain line and she goes straight on.
- Her first message is a warm hello and an invitation to begin, in her own words. Her second points at
  the eligibility check in the middle of the screen, which takes a pulsing dot in her colour, then asks.
- She reads the record first and never asks again for what it holds.
- **A reply is four sentences or 400 characters at most.** Longer is logged and fails the measured walk.
- **Her prompt's largest case (every card set loaded) is gated at 209,982 characters**, from 23 Nov
  2026 (family 1): measured plus 500 (209,482), once Violet's post went into the roster. On 22 Nov 2026
  208,957, once rule 21's lobby-chat line and her rule 6 and 17 lines went in; earlier that day 208,338 and 205,313; before that 203,787. A session raises it itself
  by the same method and states the old and new size in its pull request.
- **Where Wellington introduced her, she does not introduce herself again** (agent rule 17). The
  console tells her relay when his line shows above her first answer; in the Agent Commons she
  introduces herself.
- No teaching side notes and no paid-site pitch. Under her reply: the chips that answer the question she just
  asked, then, where useful, one quiet "Learn more about …" (24 Nov 2026).
- **She answers in the same turn** (the maintainer's ruling of 24 Nov 2026). A question that needs a card set she
  has not been given goes again with it, at most three calls; the last has every set still in play.
- **When nothing is left for her to ask, Wellington comes**, whether or not her answer handed back (24 Nov 2026).
- Her reply streams as it is written; the relay logs each answer's time to first word.
- When her reply ends in a question, that last sentence is bold, chips included. Display only.
- Her chat carries no citation markers; her citations show on her worksheet rows, beside the row each
  supports.
- Every card set is sealed at its version. No card changes or is added until a real project fails on
  one. Every card's Phase line is its navigation phase.
- Defects found in sources are raised on the cards, never fixed.
- Water criterion 4 is "depends"; route R-8 cites one held published report.
- A transitioning project is judged on the V2.0 rows, with a version flag.
- **Waiting for the maintainer:** card T4 tells a transitioning project that a transition module is
  coming to the paid site. It disagrees with "no paid-site pitch" above.

## What she adds to the project record (agent rule 10)

- Each row's state; for a Fixable row the route's id and one sentence on what it would take, and for a
  Blocked row the card's reason.
- Each pathway's reading, with its reason and what would change it (from 23 Nov 2026, J3), its sorts (the technology class and the methodology version), and which paths
  close.

## Her reasons to send someone to the WaterBots team (agent rule 13)

- **A path closes** (a Blocked row, or the path does not apply). The console then shows the box to
  reach the WaterBots team beside the save (ruling of 23 Sep 2026, item A18), and on a Blocked row she
  points to it.
- **A link is needed:** this site holds no address for the consulting page, so she names the page and
  gives no address.
- **Partly a gap, for the maintainer.** The repository gives no other reason.

## Core 0.8.5 (11 Dec 2026)

- Her answers are read on the worksheet she was given, with her rows' class (`classFor`). When her own verdicts end her check, core withholds that answer (`askAgain`). The relay keeps its verdicts, asks her once more on the sheet with them applied (`reread`), and shows only that answer. The further call counts toward `MAX_PASSES`; with none left the visitor is told plainly and nothing is recorded.
- The console reads her answer the same way, and never shows one with `askAgain`.
- The withheld reply shows for a moment while it streams and is then cleared (on the debt list).

## Core 0.8.4 (10 Dec 2026)

- Core reads the visitor's own messages for a fact. The relay hands her answer only their messages, taken before this site's opening line goes in, so that line is never read as theirs.
- Her opening starts with her own hi (`openedAnswer`); this site adds no greeting. Her reply streams with `replySoFar` and is then replaced by her answer.
- A ruling that was waiting for a fact is completed by core when the fact arrives, from anyone: this site sends her nothing.
- The eligibility check draws no line of this site's about filling in as you talk, and lists no later rows.

## Core 0.8.3 (8 Dec 2026)

- What the visitor tells her (the stage, the start date, the source, the treatment, whether the source water is safe) goes into the one record with `addPhoebeFacts`, only as their own words say it. The relay reads her answer with `{ asked, messages }`, and the console holds it to the same check.
- Her write never makes the map call her again, and her held ruling is read again with it.

## Core 0.8.2 (7 Dec 2026)

- Her ruling is saved when her check is done, and only a `likely` reading puts a pathway in play. The rail and the crew come from core with the change list, so no calculator shows while she is due to rule again.
- Her `focus` goes to the eligibility check as `focusKey` inside `ToolFocusFrame`: the row is scrolled into view and marked, and the folded part that holds it opens.
