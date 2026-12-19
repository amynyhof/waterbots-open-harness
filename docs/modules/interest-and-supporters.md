# Register your interest and Supporters — module rulings

The two sign-up pages' own rulings. The whole site's are in [RULINGS.md](../../RULINGS.md).

## Register your interest

- At `/interest`, reached from the top bar. From 19 Dec 2026 (the maintainer) the page is the wall: what it is in one line, one blue
  "Register your interest" button that opens the form in a pop-up, and the posts below. `/supporters`, where the email links point,
  opens the same page. Three a day per visitor.
- Until the first person posts, the five agents stand in, each tagged "WaterBots agent", with one line under them saying so. At the first
  real post they step aside.
- Sign-ups are kept in the site store with no time limit until the person asks to be removed. `scripts/count-interest.mjs` counts and
  removes, and never prints a name or an email.

## Supporters

- The wall's own rules. The agents' lines are in `src/lib/supporters.ts`; the reclining Wellington sits beside the button.
- The form: name, email, a role (required, one of Project developer, Consultant, Funder, Auditor,
  Researcher, Other), an optional title and organization, and a comment. It saves where Register your
  interest saves (`/api/interest`), marked `source: 'supporters'`.
- **Post** opens a pop-up with Wellington's icon, the words "Everything except your email will show on
  this page.", and "Post" and "Go back", in the site's one modal style. Post puts the entry on the board
  at once.
- Every post passes a filter (`api/_postFilter.ts`) that blocks rude, sexual and spam posts with a plain
  line and keeps nothing. Text only, no links, 280 characters. The maintainer takes one down with
  `npm run supporters -- hide <id>`.
- No supporter entry holds an email. No sample cards or placeholder names are ever drawn; the agents are the only stand-ins, tagged as agents.
- The poster can edit and delete their own post: their browser remembers it, and an email carries a
  private link (the key after the #, only its SHA-256 in the store). Edits pass the same filter.
- A card reads the name, then "Title, Organization", whichever is filled in, and the role as a small
  tag in its own colour (`--supporter-*` in `tokens.css`: brand hues no agent on the page wears; "Other"
  plain).
- A person's removal (`count-interest.mjs --remove`) takes them off this page too.
- "Questions? hello@waterbots.ai" sits at the foot of the page.
