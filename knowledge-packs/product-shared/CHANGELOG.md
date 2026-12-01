# Changelog — product-shared

## 0.8.1 — 1 Dec 2026

- The maintainer's standing rule of 1 Dec 2026: "water benefits" is never written without "volumetric".
  `plain-words.md` names the funding path "volumetric water benefits", and `agent-primer.md` says "volumetric
  water benefit" where step 3's estimate and Phoebe's pathways are named. `BUILD_STATUS_SHEET.md` is the
  maintainer's copy and is not edited here.

## 0.8.0 — 23 Nov 2026

- `roster.yaml`, version 0.4.1, carried byte for byte from the paid site on the maintainer's word: the lobby chat
  is a place and not a door, Violet is her own crew member, and the agent rules are no longer repeated.
- `agent-primer.md`, the roster region: **Violet has the fifth post** (J5). Calvin's entry is carbon alone, and
  hers is the water a supply project provides.
- `agent-primer.md`, Wellington's region: the Quantify step is two facts, Calvin's and Violet's, and the
  screening loop is the agent map's order (J4).

## 0.7.0 — 22 Nov 2026

- `BUILD_STATUS_SHEET.md` joins: the one build status sheet, an exact copy of the maintainer's master in the
  handoff folder, in force 22 Nov 2026. Every agent reads it whole (agent rule 16). Never edited here; replaced
  byte for byte when she changes it.
- `agent-primer.md`, the roster region: lines that repeat the 21 agent rules cut, and the consultant line
  replaced by the consulting-page fact (rule 13), the same day.

## 0.6.7 — 21 Nov 2026

- `agent-primer.md`, Wellington's region only: **he asks the project's name**, the maintainer's word of
  21 Nov 2026. He asks once, before any handoff, because the name heads the record and the screening
  report; his prompt already says that no name yet is an answer. Old wording:

  > 6. **What it is called** — the desk only.

## 0.6.6 — 21 Nov 2026

- `agent-primer.md`, the roster region: **the agents lead**, the maintainer's word of 21 Nov 2026. A visitor
  moves by clicking an agent in the crew, and the journey bar only shows progress; it no longer clicks.
  Old wording:

  > **The journey bar is the navigation**: Dispatches first, the desk, then
  > the six phases.

## 0.6.5 — 12 Nov 2026

- `agent-primer.md`, the roster region: the rule that an agent never points at a tab gains its second
  exception, **Phoebe's own Tool tab, where her worksheet is followed**, the maintainer's word of
  12 Nov 2026, as AGENT_RULES.md now says. The dated ruling leaves the line. Old wording:

  > never at a tab. The one exception is Bridget's Map tab,
  > which she names when she asks for the pin (maintainer's ruling, 31 Oct 2026).

## 0.6.4 — 5 Nov 2026

- `agent-primer.md`, Wellington's region only: **his shorter instructions**, item A26, as approved on
  1 Nov 2026 in the rewrite proposal on #168, which shows every line cut or
  shortened and why. The region goes from 4,247 to 2,837 characters: what it repeated from his prompt
  is gone, and every rule keeps one home. The roster region, which every agent reads, is unchanged.
- The same region, after the maintainer's first walk of it, 12 Nov 2026: the Quantify crew fact says
  "how much carbon a safe-water project might avoid", no longer "would screen at". Old wording:

  > water a supply project provides or the carbon a safe-water project would
  > screen at.
## 0.6.3 — 2 Nov 2026

- `roster.yaml`: **carried, roster version 0.3.1**, from Session A by the maintainer's hand, the ruling
  of 2 Nov 2026 on #168. Taken in unedited from the handoff folder. SHA-256
  `53dea1465457f1e08340425964fb4bc8a8e1050445f11f17ffc0d0f1ff2f7a71`: the handoff file, the working copy and the committed copy all
  match, byte for byte. Three lines changed from 0.3.0: the version, and the maintainer's name in the
  head comment and in `ruled_by`, each now "the maintainer". `check-roster` passes, 270 checks.
## 0.6.2 — 31 Oct 2026

- `agent-primer.md`: **Bridget's chat is live**, the maintainer's ruling of 31 Oct 2026
  (item A22). Her entry, the journey table, Wellington's crew fact and his screening loop
  said it was not, so both agents were told to point at the map because she could not
  answer. Corrected, and Bridget now inherits the roster region as the primer said each
  console would. Calvin's entry loses "As with Bridget". Old wording, whole, under the
  no-strikes rule:

  > **Bridget and Calvin do not, because neither console is built.** Bridget is the
  > map's agent and Calvin is the Quantification step's; both consoles are still
  > being written. When they are, each inherits this same file unchanged.

  > **Her chat is not live yet.** She is the map's agent and her console is still
  > being built. This is the part another agent must not get wrong: **pointing
  > someone at Bridget cannot mean "go and ask her", because she cannot answer.** It
  > means the map is the surface that holds it.
  >
  > **Where she is:** the Partners step, which holds the basin map. Point people at
  > the map itself, since she cannot answer yet.

  > being built. As with Bridget, **pointing someone at Calvin cannot mean "go and
  > ask him"**

  > | 2 | **Partners** — the basin map | Where is the water stress, and what is plotted on the map? | Built. Bridget's post; her chat is coming. |

  > - **The Partners step** is the basin map: where the water stress is, and where a
  >   project sits. It is Bridget's; her chat is not live yet, and the map itself
  >   shows a visitor.

  > Then invite Partners — the map; Bridget is not
  > answering yet, so point at the map.

- `agent-primer.md`, the maintainer's third ruling of 31 Oct 2026 on #167: **the map has its
  own tab again**, "Map", and Bridget's ask names it. Her entry and the journey table say the
  map is on its own tab, and the rule that an agent never points at a tab gains its one
  exception, her Map tab. Old wording, whole:

  > **Her chat is live, beside the map, and today she does one thing:**

  > | 2 | **Partners** — the basin map | Where is the water stress, and what is plotted on the map? | Built. Bridget answers here, beside the map. |

## 0.6.1 — 25 Sep 2026

- `agent-primer.md`: Phoebe's line said each visitor may send twenty messages a
  day. Her cap moved to thirty on the maintainer's ruling of 23 Sep 2026 and the
  code moved with it; the primer did not, so both agents were reading a number
  that was wrong. Corrected. Old wording:

  > **Her chat is live**, and each visitor may send twenty messages a day.

## 0.6.0 — 24 Sep 2026

- **`project-types.md` is read**, item A16's build: `scripts/build-prompt-modules.mjs` parses
  its twenty-five rows once and writes `api/_projectTypes.generated.ts` and
  `src/lib/projectTypes.generated.ts`, both under the staleness gate; the short form —
  id, the standard's name, one plain sentence, no cites — goes into Wellington's prompt, the
  closed lists check his logged type, class and stage, and the rail reads the name and the
  sentence. The file itself is unchanged.
- **Wellington's region asks five fields**, not four: "What kind" (water, carbon, or not
  sure) is replaced by "What type" and "The stage", each logged only on the visitor's yes,
  and the "Three kinds exist here" paragraph is gone; which pathway a project fits is
  Phoebe's to find. Old wording, whole, under the no-strikes rule:

  > 2. **What kind** — water, carbon, or not sure. Phoebe and Calvin need it.

  > Three kinds exist here: **safe drinking water that stops people boiling**,
  > which this site treats as a carbon project; **a benefit to water in a
  > river basin**, which is a water project; and **not sure**, which goes to
  > Phoebe, whose criteria settle it. The visitor never needs the word "standard".

## 0.5.0 — 24 Sep 2026

- **Wellington's region loses two stamps**, the maintainer's ruling on
  `PROPOSAL_wellington-prompt-trim.md` (Tier 1, cuts 1 and 7): the ruling stamp in front
  of "The project record has four fields at screening", which carried a person's name,
  and "Maintainer's ruling, 7 Sep 2026." after the plain-words rule. Neither was a fact
  he needed; the rulings and their dates stay in item S11, the process rules and the build
  log. The name is recorded nowhere, her word, so the old wording here carries a blank
  where it stood: "**Ruled 5 Sep 2026, from [a name].** The project record has four fields
  at" and "a person asking about someone's water project. Maintainer's ruling, 7 Sep 2026."
- The same trim cut the copies of his region that his prompt's code carried (the four
  fields in order, the never-ask list, the screening loop, the three kinds, and rules 2, 5
  and 6 of the old nine), so each rule reaches him once, from this file. Code only;
  nothing in this pack changed for it.
- **Every struck passage and date stamp leaves the file** (Tier 2 of the same ruling, cuts 8
  and 9; item C1's sweep for this one file under the no-strikes rule of 23 Sep 2026). Each
  is replaced by its live wording alone. The roster region reaches Phoebe as well as
  Wellington, so both prompts changed: his from 21,199 to 19,811 characters, hers from
  68,288 to 66,900; one short run each afterwards. What an agent is told did not change —
  a strike is text an agent reads past, and every live fact stays. The rulings' dates stay
  in AGENT_RULES.md, the process rules and the build log. The old wording, whole, in the
  order it stood in the file; where a passage was struck text with no replacement, it is
  simply gone:

  *Outside the regions, "Who has this", the opening of the facts-and-rules paragraph* — old wording:

  > ~~**So every sentence here is a sentence an agent can say today**, and should be
  > read that way.~~ **Corrected 3 Sep 2026, maintainer's ruling 1: this file gives an
  > agent FACTS and RULES, not lines.** What each colleague covers, what is live,

  *Outside the regions, the same paragraph's last sentence* — old wording:

  > The quoted "what another agent may say" sentences that stood here until 3 Sep
  > are struck below rather than deleted, so the change of rule is visible.

  *Roster region, the head of "The roster"* — old wording:

  > ~~Two agents, settled by the maintainer on 24 Aug 2026. They are two posts, not
  > one.~~ ~~**Three agents, and they are three posts, not one.**~~ **Four agents,
  > and they are four posts, not one.** Bridget and Phoebe were settled by the
  > maintainer on 24 Aug 2026; **Calvin took the third post on 1 Sep 2026**, when
  > the Quantification step was built and a pack was fitted to it; **Wellington
  > took the fourth on 3 Sep 2026**, when his chat went live on the desk. The struck
  > lines are kept rather than replaced, because a document that quietly changes
  > its count teaches its reader to check it against something else.

  *Roster region, under Bridget* — old wording:

  > ~~**What another agent may say when pointing at her:** "The basin map covers that
  > — it is Bridget's. Her chat is not answering yet, but the map itself will show
  > you."~~ Struck 3 Sep 2026 — facts, not lines.

  *Roster region, under Phoebe* — old wording:

  > ~~**What another agent may say when pointing at her:** "Phoebe covers that — she
  > is the eligibility and feasibility agent, and she works from the published
  > criteria. You will find her with the Eligibility worksheet."~~ Struck
  > 3 Sep 2026 — facts, not lines.

  *Roster region, under Calvin* — old wording:

  > ~~**What another agent may say when pointing at him:** "The Quantification step
  > covers that — that's Calvin's job. His chat is not answering yet, but the
  > worksheet itself will take you through it."~~ Struck 3 Sep 2026 — facts, not
  > lines.

  *Roster region, the journey table, row 3, State* — old wording:

  > | ~~**Not built.**~~ **Built. Calvin's post; his chat is coming.** |

  *Roster region, the phase-names paragraph, last sentence* — old wording:

  > is fine; its name is not the agent's to rephrase. Maintainer's ruling, 5 Sep 2026.

  *Roster region, the journey-bar paragraph, opening* — old wording:

  > ~~**There is no tab row.**~~ **The journey bar is the navigation**: Dispatches first, the desk, then
  > the six phases. From 9 Sep 2026 each step is an agent's screen with tabs of its own — Chat, Tool,

  *Roster region, the journey-bar paragraph, last sentence* — old wording:

  > Partners step", "the Quantify step" — never at a tab. Maintainer's ruling, 7 Sep 2026, replacing
  > the tab words of 5 Sep.

  *Roster region, the struck step-3 paragraph and the opening of the one after it* — old wording:

  > ~~**Step 3 is named, not described.** An agent may say quantification is coming
  > and may not explain how it will work, because it does not exist to explain.~~
  > 
  > **Corrected 1 Sep 2026 — step 3 exists now, and an agent may describe what it
  > does**: it takes

  *Roster region, the desk sentence* — old wording:

  > **The desk sits in front of the three steps**, from 2 Sep 2026: Wellington's,

  *Outside the regions, "How an agent uses this", the opening* — old wording:

  > ~~**Quote the sentence; do not compose a new one.** The wording above is the whole
  > of what may be said about a colleague. Describing how their surface works, what
  > else they might do, or what they are like is invention.~~ **Corrected
  > 3 Sep 2026, ruling 1: say the facts above in your own plain words.** What a

  *Outside the regions, "Where this scope came from"* — "every quoted colleague sentence was
  struck" now reads "left the roster".

## 0.4.0 — 23 Sep 2026

- `project-types.md` joins: the cited list of project types Wellington will match a
  visitor's project to — twenty VWBA activity types (Appendix C, Table C-1,
  pp. 37–39), four Gold Standard safe-water technology classes (GS4GG PAA M400-12
  V2.0, Table 2, pp. 6–7; Table 3, p. 9) and "none of these", one plain sentence
  each. Drafted at the repository root on 23 Sep 2026, graded by the maintainer the
  same day ("ships, one edit": the "not ruled out" note cited as Appendix C,
  pp. 37–39, the note itself on p. 39), and moved here whole. Items A16 and A18.
- It follows the roster rule, her word: carried by her hand to the paid repository,
  which becomes its source; never edited here after that; a build-time check to
  follow at item A16's build. Nothing reads it yet.
- The grader notes that sat at the foot of the draft, kept here so the file holds
  only the list: (1) twenty-four types and not twenty, because the two standards
  sort on different axes — a borehole project is C-11 or C-19 on the water axis and
  CWS on the carbon axis — and folding the classes into C-19 would lose the class
  that decides the carbon rows; (2) C-11 and C-19 overlap on purpose, as the
  guidebook lists well construction and household connections under both, and the
  applies card W2 handles which row a project takes; (3) page numbers follow the
  untracked activity draft's per-row citations, checked against the local copy's
  footers, and the definitions are rewrites, nothing quoted; (4) the check that
  holds this site to the paid copy is built at the proposal's step 5, on the
  `check-roster` pattern, checked and never generated.

## 0.3.0 — 18 Sep 2026

- `roster.yaml` joins, carried whole from production by the maintainer's hand and
  never edited here. It is the one crew list for both sites: ten seats, three doors,
  the levels each door allows, and whether each seat is built there. Item A13.
- `scripts/check-roster.mjs` reads it in front of every build and fails the build,
  naming the line, when `src/lib/crew.ts`, the Commons shelf, the primer's crew
  facts or Wellington's people sentence disagree with it. "unconfirmed" passes.
- The README's roster table is struck and points at the file. It had drifted:
  Bridget's label read "Map" where the roster's seat is "Partners".

## 0.2.0 — 17 Sep 2026

- `agent-primer.md` moved in from the repository root, history kept. Maintainer's
  ruling of 17 Sep 2026: the shared pack is the primer's one home. Both generated
  strings byte-identical before and after; the generator's `Sources:` header lines
  are the only change to the relay. The primer's own six links climb two levels.

## 0.1.0 — 16 Sep 2026

- Stub for the open free pathway, roster, and phase names.
- No `tools/` folder, by design.
