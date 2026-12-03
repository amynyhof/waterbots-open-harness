# The console — module rulings

The open site's console: layout, navigation, the record, the calculators' frame, words on screen and
the look. The whole site's rulings are in [RULINGS.md](../../RULINGS.md). By that page, a console change
goes into the shared spec first, then both sites build it together; until the shared spec holds these,
they stand here.

## The one rule of the layout

The shared console page of 2 Dec 2026 sets it, and this page follows it: **the left rail is the journey, the
centre is the work, the right rail is the agent who is helping, and nothing appears in two places.** The
paid site and this one are one journey.

## Menu and navigation

- Every page carries the main site's menu, with the same words, order and look as the live
  waterbots.ai menu. The links live once, in `src/lib/site.ts`. The wordmark goes to waterbots.ai.
- The menu has Sign in and one button: "Sign up" until something is on the record, then "Save and sign
  up", the one Save on the site. The box that sends the project to the team sits under it.
- During a screening, Consulting, Open Source and Agent Commons fold into one small "Menu" button beside
  the wordmark.
- **The journey is the open core's** (core 0.7.0, 3 Dec 2026). This site draws no phase list, rail list or
  bar of its own; it hands core the project record, the phase picked, the item open in the centre and one
  state line per item, with `door: "free-site"`, and gets the clicks back (`src/components/NavRail.tsx`,
  `src/components/JourneyBar.tsx`, `src/lib/journey.ts`).
- **The phase bar** (core's `PhaseBar`) shows each phase's own state (nothing yet, in progress, items due)
  and, apart from that, one mark for the phase being looked at. Eligibility, Partners and Quantify open this
  site's tools; Plan, Monitor and Communicate read "after sign-up" and cannot be picked. **Clicking a phase
  picks which phase the left rail shows, and nothing else: it never changes the agent.**
- **The left rail** (core's `JourneyRail`) holds, from the top: "Home"; the project's name, as plain text
  (it is typed in the record, never in the rail); "Project record", which opens the record in the centre;
  then the phases up to the one picked, the picked one open with its items in two groups (formal outputs,
  then activities, inputs and tools), each earlier phase above it greyed with its items still listed, each
  item with its state. A group with nothing in it says "coming soon", core's word. Under the journey, at the
  foot: Export, Register your interest, the scope sentence and the link to waterbots.ai.
- **"Home" has no list of projects to go back to on this site**, so it opens the main site in a new tab and
  the visit stays where it is.
- **The picked phase is one variable** (`App.tsx`): it follows the item open in the centre, and stays where
  the visitor clicked until the open item changes.
- **A visitor moves by opening an item in the rail, or by an agent's hand-off button** ("Meet …"). An item
  opens in the centre and brings its agent into the right rail.
- **The left rail folds to its slim strip under 1440 pixels** (the maintainer's answer of 2 Dec 2026, from
  the measure of the centre: about 520 pixels at 1280 with both rails open, against the 640 a tool needs).
  It opens on tap. Export stays on the strip as an icon.
- **Under 1280 pixels the centre keeps the screen.** One slim bar holds the menu button, the phase in view
  and the agent's button, with a dot on it while the agent has said something the visitor has not opened.
  The journey (the phase bar, the scope sentence and the rail) and the agent are each a slide-over, one at
  a time.
- Each move to a step is a history entry, so the browser's Back button goes back a step; a reload starts
  the visit over.
- On a phone the top row is the wordmark, the menu button, Sign in and the one button, and never wraps
  (it fits from 360px).
- The site says it is early in one place: a small "beta" beside waterbots.ai at the foot of the left
  rail. No agent or module wears a beta tag.

## The agent screen

- **One agent screen serves two layouts, on purpose** (`src/screen/AgentScreen.tsx`). On the console the
  shell gives it a place in the right rail: the chat is drawn there and the centre is the work alone, with
  no Chat tab. In the Agent Commons, which has no rail, the screen keeps its Chat tab, with the tool,
  Knowledge pack and Credentials beside it.
- **The right rail is the agent who is helping** (B1): one continuous chat with the agent for whatever is
  open in the centre. It holds no second list and no "next steps". A place for each desk's chat is kept, so
  every conversation, its scroll and its half-typed message survive moving between steps.
- **The centre is the work** (B2): the project record for Wellington, the eligibility worksheet for Phoebe,
  the map for Bridget, the calculator for Calvin and for Violet. No agent chat lives in the centre.
- **"About [name]"** (3 Dec 2026): at the head of the right rail a small link, "About Wellington", "About
  Phoebe" and so on, shows the agent's Knowledge pack and Credentials in the centre, with a way back to the
  tool. They are not tabs beside the tool. A step change closes it. The team lead's centre is the project
  record. The Agent Commons does not change.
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
- **The rail's item carries one line from its agent**: Phoebe's "N of M criteria met" (her package's), Bridget's
  basin once pinned, each calculator's first figure, and "N items outstanding" on an item whose desk the visitor
  has reached (never on a desk the map closed, and not beside Phoebe's line, which already counts them). The
  criteria by name stay in Phoebe's worksheet, in the centre. Wellington's open facts show on the record, as
  "not given yet".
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
- **One blue button at a time** (`src/lib/blue.ts`): Save, else the menu's Sign up. A form's Send on its own page. A
  hand-off is in its agent's colour, so it is no longer the blue one (24 Nov 2026).
- Wellington's centre is the project record from the first screen, while he gathers the first facts; his chat is in the
  right rail and he speaks first.
- No intro paragraph above the conversation; the map's line is one plain sentence.
- Every chat box grows to three lines, then scrolls. One quiet line sits under the typing box.
- One component draws every agent's Knowledge tab. An ungraded card set says "Draft"; the Evals section
  says no exam has run yet and points at Credentials.

## The project record

- **The record is not a journey item** (B5). It is what the agents need to do any work. It is drawn in the centre
  while the team lead gathers the first facts (`src/components/ProjectRecord.tsx`), and opens there from "Project
  record" in the left rail. It is never shown as a summary in the rail and in full in the centre at the same time.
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
- Core's phase bar and rail carry their own sizes (44 pixels to tap, 14 pixels of text) and read their colours from
  the site's tokens (`[data-phase-bar]` and `[data-journey-rail]` in `src/styles/base.css`).
