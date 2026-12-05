# The console — module rulings

The open site's console: layout, navigation, the record, the calculators' frame, words on screen and
the look. The whole site's rulings are in [RULINGS.md](../../RULINGS.md). By that page, a console change
goes into the shared spec first, then both sites build it together; until the shared spec holds these,
they stand here.

## The one rule of the layout

The shared console page of 2 Dec 2026 sets it, and the new look of 3 Dec 2026 dresses it (the rules are in the
handoff folder's `NEW_LOOK_RULES.md`): **the left rail is the journey, the centre is the work, the right rail is the
agent who is helping, and nothing appears in two places.** The journey shows once, in the left rail, and the project's
name shows once, in the left rail: there is no phase bar and no project name in the top bar. The team lead is the
exception to the right rail: where he is the agent, he is the hero in the centre and the screen has none (section 8).
**Every screen is drawn in core's `ConsoleShell`** (core 0.7.3, the maintainer, 4 Dec 2026), which owns every width: the left rail is fixed at
316 pixels; the right rail is 352 pixels at 1280 and grows in a straight line to 450 at 2560, so a message uses its full width; and the
centre has one measure, 960 pixels, centred, for every page: the hero chat, the record, the worksheet, the calculators, the map and the Agent
Commons. This site sets no width, max-width or padding of its own for the centre, the chat, a frame, a card or the map. The page scrolls as one;
the two rails stay in view. The paid site and this one are one journey.

## The top bar, the rails and the way through

- **The top bar is core's** (`TopBar`, 66 pixels on every screen; `src/components/SiteBar.tsx`). During a screening it is
  the bright blue bar: the word mark in white, the small label "FREE SCREENING", Sign in in white, and one white button
  with blue words. On the Agent Commons and the pages under it (Register your interest, Supporters) it is the white public
  bar: the word mark, Consulting, Open Source and Agent Commons (the open one in a white outlined pill), Sign in and a blue
  button. The links live once, in `src/lib/site.ts`, and every address goes through core's safe-link check
  (`linkTo`). The word mark goes to the main site.
- **The one button is the Save door**: "Sign up" until something is on the record, then "Save and sign up", the one Save on
  the site. What goes with the visitor (the box that sends the project to the team, and what went wrong if saving failed)
  opens as a small panel under the button, so the bar stays 66 pixels.
- **There is no "Menu" button.** During a screening Consulting, Open Source and Agent Commons sit at the foot of the left
  rail, with Register your interest, the scope sentence and "Sign up to manage projects" (in the place where the paid site
  has "Manage": a visitor who is not signed in has nothing to manage).
- **The journey is the open core's** (core 0.7.1, 4 Dec 2026). This site draws no phase list, rail list or bar of its own.
  It hands core the project record, the current phase, the item open in the centre and what the installed packages
  bring (`gatherBrings`, called once in `src/lib/journey.ts`), with `door: "free-site"` and `list: "workspace"`, and
  gets the clicks back (`src/components/NavRail.tsx`). **The rails fill from the packages** (rule 9): this site keeps no
  list of documents, activities or tools. Today that is Phoebe's eligibility check and the two calculators; everything
  else is not drawn.
- **The left rail** (core's `JourneyRail`) holds, from the top: "‹ Main site" and the PROJECT tag; the project's name, as
  plain text (it is typed in the record, never in the rail); "Project record", which opens the record in the centre; the
  label "Tools and documents" and "Your journey, phase by phase"; then the six phases in small capitals. Every
  phase folds open on its own and lists its tools and documents (core 0.7.2); a phase the visitor opens stays open as they
  work, and **opening a phase opens its first real item in the centre by itself** (`firstItem`: core gives the item, the site opens it); one
  with nothing real in it says "coming soon" when opened. **Where no ruling is saved yet, Quantify says the eligibility check comes first**
  (core's `EligibilityFirst`): the eligibility agent's saved ruling is the one source for pathways and method. The current phase starts open and says "YOU ARE
  HERE"; the open item sits on a white pill with a blue dot. Plan, Monitor and Communicate read "after sign-up" and start
  closed. An item opens the screen of the agent that brought it; Calvin's carbon checklist and report (documents, on a
  carbon project) open his screen. At the foot: Export (once
  something is on the record), the three menu links and Register your interest in two rows, the scope sentence, and "Sign
  up to manage projects".
- **"YOU ARE HERE" shows only on the current phase** (rule 10). The team lead's screen is in Eligibility, where a screening
  starts, so Eligibility starts open there (the maintainer, 4 Dec 2026); the map's is Partners; each tool's is its own. A
  phase the visitor folds open does not look the same.
- **"‹ Main site" has no list of projects to go back to**, so it opens the front page in a new tab and the visit stays where
  it is.
- **The map is Partners' item in the rail**: Bridget's package declares it as a tool, "Map and basin" (`basin-map`, Bridget 0.5.0), and the site
  shows its own map screen when core gives it that id. A visitor still reaches her through an agent's hand-off button ("Meet Bridget") too.
- **A visitor moves by opening an item in the rail, or by an agent's hand-off button** ("Meet …"). An item opens in the centre
  and brings its agent into the right rail.
- **The left rail does not fold.** The fold under 1440 pixels (2 Dec 2026) went with core 0.7.3: the shell fixes the rail's width, and no
  page or site overrides it.
- **Under 1280 pixels the centre keeps the screen.** One slim row under the top bar holds the menu button, the place in view
  and the agent's button, with a dot on it while the agent has said something the visitor has not opened. The journey (the
  rail, with its foot) and the agent are each a slide-over, one at a time. The team lead's screen has no agent button.
- Each move to a step is a history entry, so the browser's Back button goes back a step; a reload starts the visit over.
- On a phone the top bar is the word mark, Sign in and the one button, and never wraps (it fits from 360px).
- The site says it is early in one place: core's `BetaNote`, centred under every typing box, "WaterBots is in beta and can get things
  wrong." No agent or module wears a beta tag.

## The agent screen

- **One agent screen serves three layouts, on purpose** (`src/screen/AgentScreen.tsx`). On the console the shell gives a
  specialist agent a place in the right rail: the chat is drawn there and the centre is the work alone, with no Chat tab.
  The team lead is the hero (`hero`): his chat is in the centre, and his screen has no right rail. In the Agent Commons,
  which has no rail, the screen keeps its Chat tab, with the tool, Knowledge pack and Credentials beside it.
- **The team lead is the hero in the centre** (the new look, rule 8). The first screen is his chat. The project record opens
  from "Project record" in the left rail and takes the centre while it is open, with a plain "‹ Back to Wellington". There
  are no dispatch chips on this site: his answer chips and the one quiet line stay.
- **The right rail belongs to the specialist agents, beside their own tools** (B1, rule 5): core's slim head (the agent's tile,
  name, role and "About", under a 3-pixel line in the agent's colour), then one continuous chat with the agent for whatever is
  open in the centre. It holds no second list and no "next steps". A place for each desk's chat is kept, so
  every conversation, its scroll and its half-typed message survive moving between steps.
- **The centre is the work** (B2): the eligibility worksheet for Phoebe (in core's centre frame, with her count on its
  card), the map for Bridget, the calculator for Calvin and for Violet. The team lead's centre is his chat, or the project
  record when it is open.
- **"About [name]"** (3 Dec 2026): "About" at the right of the right rail's head shows the agent's Knowledge pack and
  Credentials in the centre, with a way back to the tool. They are not tabs beside the tool. The team lead has no
  right rail, so "About Wellington" stands at the head of his chat. A step change closes it. The Agent Commons does not
  change.
- Where the chat is not live (Calvin's, Violet's and Bridget's seats in the Agent Commons), the screen opens on Tool or
  its Knowledge pack, and the Chat tab holds one plain line.
- Memory is never a tab; it stays in the record, its source behind the (i).
- Three consumers share one screen (the Commons, this site, the paid site), differing only in memory and
  tool depth.
- **The agent map decides who is called** (the shared console behaviours, 24 Nov 2026, line 1). An agent not
  called yet has nothing to open; it is called when the map calls it. Calvin and Violet share Step 3.
- **Chips answer the question just asked, and come first** (line 2); last, at most one helper. A chip that
  only opened a tab ("Go to map", Phoebe's "show the tool") is gone from the console: the tool is in the centre already.
  (The Agent Commons keeps Phoebe's, as it keeps its tabs.) An
  answer chip is sent as the visitor's own words, so it never holds a fact the visitor has not said.
- **An answer comes in the same turn** (line 4). A reply that ends by promising a look-up is never sent: the
  question goes again at once, and if that does not answer it the visitor is told so (`api/_lookUp.ts`).
- **The same hand-off for every agent** (line 5). Wellington's line heads each agent's page the first time it
  opens, whichever way the visitor came. The agent waits for it.
- **The journey is told by step** (the shared console behaviours, 24 Nov 2026, items 6 and 7; `src/lib/steps.ts`): Step 1
  Eligibility, Step 2 Partners, Step 3 Quantify, in core's words. What comes next is read from the agent map. A
  step is done when its agent has finished or handed on; the screening is never called done while a step is ahead.
- **Every hand-off button has one format** (item 8): the step and the agent, "Step 2: Partners. Meet Bridget", in
  the next agent's colour, whether or not the visitor has been there. Beside it, a quiet "Keep chatting". There is
  always one to the next step; at the end, "Export screening report" and "Save and sign up" (item 10). Under 1280
  pixels the desk's hand-off sits at the end of a row under the slim bar, and not again in the chat.
- **The rail's items carry no line of this site's** (core 0.7.1): the count of criteria met sits on the eligibility check's own
  card ("N of M criteria met", Phoebe's package's `recordEligibilityLine`), and the criteria by name stay in her worksheet.
  Wellington's open facts show on the record, as "not given yet".
- **Calvin's and Violet's chats** run on what their packages ship (25 Nov 2026): the instructions, the settings and
  the list of what to ask. This site writes none of its own but a short note after the block for the turn. Each answer
  fills the record and the calculator; a refused number's message shows under the reply. Thirty messages a day each, as
  for the other agents (`src/screen/useCalculatorChat.ts`, `api/_calculatorChat.ts`).
- **Guards on both chats**, in code (25 Nov 2026, the maintainer's word; `api/_chatGuards.ts`). A number is filled in only where
  the visitor gave it in that chat: never a default, an assumed value or one worked out from theirs. A kind of project is
  filed only on their own words, and words for treatment never file a supply; core's own list says which kind gives a figure.
  What does not pass goes back to the agent once, in the same turn; what still does not is left out, and a line says so. A
  number out of range shows its message whether or not the agent sent it. The note tells each agent the four drinking-water
  kinds.
- **Step 3 is done** when each calculator the map calls has a figure that came from the visitor's answers (25 Nov 2026).
  Opening a calculator ends nothing.
- **Home use is asked when the map asks** (25 Nov 2026), by Wellington, before he introduces the next agent. In another
  agent's chat, the visitor's next words are then his.
- **One blue button at a time** (`src/lib/blue.ts`): Save, else the bar's Sign up. A form's Send on its own page. A
  hand-off is in its agent's colour, so it is no longer the blue one (24 Nov 2026).
- Wellington's centre is his chat from the first screen, and he speaks first; the project record is one click away in the
  left rail.
- No intro paragraph above the conversation; the map's line is one plain sentence.
- Every chat box grows to three lines, then scrolls. One quiet line sits under the typing box.
- One component draws every agent's Knowledge tab. An ungraded card set says "Draft"; the Evals section
  says no exam has run yet and points at Credentials.

## The project record

- **The record is not a journey item** (B5). It is what the agents need to do any work. It opens in the centre from "Project
  record" in the left rail, in the team lead's place and in core's centre frame, with "‹ Back to Wellington"
  (`src/components/ProjectRecord.tsx`, `src/components/Desk.tsx`). It is never shown as a summary in the rail and in full in
  the centre at the same time.
- Every fact is listed, the ones not given yet reading "not given yet". Rows come from this visit and are never
  invented. Nothing is kept between visits.
- The name is a box with a pencil, reading "Type a name" until it is given; a given name is text with a pencil. The
  rail shows the name as plain text.
- A fact an agent has just added or changed is marked for a moment.
- Nothing sits under a record value except the pin's line. There is no fold arrow, no count and no (i).
- The record says "What type" and "Stage"; "What kind" is retired.

## Calculators on this site

- Calvin's carbon calculator is the open core's, locked to ex-ante (`exAnteOnly`, sliders on), on
  Quantify and on the Commons. Its state lives with the calculator and opens again once the record names
  the technology. From Calvin 0.12.0 the centre mounts the package's `CalculatorWork` alone; its controls are drawn
  there, and nothing of them is in the left rail.
- **Violet is her own crew member** (the maintainer's word of 23 Nov 2026): her own seat and desk, beside
  Calvin's on Quantify. Her seat word and job line are the crew list's. People served come from the
  record; on the Commons, from her facts form.
- **One calculator layout.** Violet's screen has Calvin's layout and her own colour, drawn by her package.
  Her header pins at the top of the box that scrolls (`--wb-pin-top: 0px`).
- **The agent map decides who is called** (J4). A pathway that reads unlikely closes its calculator's desk:
  the centre says why, what would change it, and that the calculator can be read about in the Agent Commons,
  where it does not open yet. The right rail holds only the hand-off button there.
- **No note box** on the Free site or in the Agent Commons. Each export carries the agents' own notes on
  the values still blank or assumed, under the agent's label from core.
- Calvin's header says only what the record still lacks, or that his calculator does not cover the kind of
  project yet.
- **Not covered yet** is core's own answer from core 0.3.0 (25 Nov 2026): community level treatment, institutional
  treatment and a new or alternative supply get no carbon figure, and treatment of any kind gets no water figure.
- **One fixed sentence** (the maintainer's, 25 Nov 2026), where volumetric water benefits stay in play and no calculator covers the
  kind of project yet: `NO_CALCULATOR_YET` in `src/lib/projectRecord.ts`. It shows under Wellington's turn as Quantify
  comes up, on Violet's desk and in the report.
- **One export during a screening.** On Quantify Calvin's and Violet's own exports are hidden
  (`hideExportButton`), and "Export screening report" in the left rail carries his figure, his full working
  and her estimate. The Commons keeps theirs.

## The screening report

- "Export screening report" sits in the left rail, at its foot: print-only, growing with the
  visit. A detail not given yet reads "Not given yet". "Every value used" means inputs, never results.
- "This is a first screening, not an official decision" stays beside the figures, on the worksheets and
  in the report, never in a banner.

## Citations on screen

- The plain answer comes first. A compact marker, `(ref1)`, sits in the text; opening it shows one muted
  line and nothing more: source · version · section · page → canonical link, in the map's
  attribution-bar style.
- A pop-out with a source-text tab is a paid-platform feature and is never built here: this repository
  holds no source text to put in it.
- A citation reference is a tag, not a chip: 4px radius, 1px `--line` border, no fill, DM Mono 11px,
  label in `--fg-2`. Chips carry states, never citations.

## The look

- The brand book (`brand/BRAND.md`) is the design authority. One light brand: no dark theme, no theme
  switch.
- The frame and the content have different grounds: `--paper` is the content canvas, `--frame` the
  frame. An active navigation item rises one plane to `--card` with its 1px hairline.
- Agent colours: Phoebe is Anemone, Bridget is Surf, Calvin is Reef with Deep Reef (`--deep-reef`) for
  his text, Violet is Orchid and still needs a text shade and a portrait: her name is ink and her initial
  is drawn. Neither Reef nor Orchid carries text. The Quantify seat is Calvin, not Vector; `--bot-vector` and `vector.svg` are kept.
- An agent colour never reads as a project status. Purple belongs on small tags, never washed behind
  numbers.
- **The new look** (3 Dec 2026): the top bar is 66 pixels; the left rail 316 pixels, very light (#FBFBFE), with a thin
  line at its edge; the centre #F5F4FA with a 26-pixel title, one quiet line and one white card (14-pixel corners, a soft
  shadow); the right rail 352 pixels, white. DM Sans for words, DM Mono for the small spaced labels (12 pixels, capitals);
  blue #2B5BFF is the one accent. Core's pieces carry their own sizes (44 pixels to tap, 14 pixels of text) and read their
  numbers and colours from `--wb-*` tokens, set once in `src/styles/base.css`.
- **Agent colours come from the brand design system**, through core: the team lead Tide, the eligibility agent Anemone, the
  partners agent Surf, the two calculators the colours core already holds. The agent's chat bubbles are in its soft tint; the
  person's own are bright blue with white words.

## The Agent Commons

- **A short top** (rule 7): the label "OPEN LIBRARY", the title, the opening's first sentence, and one link, "How the
  Commons works". "Build a module with us" stays at the right.
- **One white card holds the table**: every live row (the content file's nine and an installed agent with no row of its
  own) and every live column (agent, what it does with the installed version, method, stage with its six-step meter,
  owner, grade, community rating, and the action), each row with the agent's colour on its left edge. Grades and
  community ratings stay empty until real ones exist: "Not yet graded", five empty stars and "No ratings yet".
- **The long text is its own page**, at `/commons/how-it-works` (`src/components/CommonsHow.tsx`): the opening in two
  paragraphs, the four points on how it works, the grading note, and the line to the Supporters page. Nothing was
  deleted. No module may take that slug.
