# CLAUDE.md — how this repository works

This is the public, Apache 2.0 home of the WaterBots open site, live at https://open.waterbots.ai: a
world map of HydroSHEDS watershed basins coloured by water stress, and a free screening console where
the WaterBots agents (Wellington, Phoebe, Bridget, Calvin) help a visitor check a water project. Vercel
builds it from `main` on every push. The paid site is "Shell A"; this repository is "Shell B".

## The rules are on two pages

- **[RULINGS.md](./RULINGS.md)**: every ruling for how the whole site behaves.
- **[FAMILY_OPEN_CLOSE.md](./FAMILY_OPEN_CLOSE.md)**: how a family of work opens and closes.

Both are exact copies of the masters in the handoff folder. Only the maintainer changes them; a session
never edits them here. This repository holds no close-out rules of its own.

Beside them:

- **[AGENT_RULES.md](./AGENT_RULES.md)**: how every agent behaves, read by every agent.
- **[docs/modules/](./docs/modules/)**: one short rulings file per module: Wellington, Phoebe, Bridget
  and the map, the console, the save and questions carried in, the Agent Commons, Register your
  interest and Supporters, and analytics.
- Calvin and Violet are the open core's modules; their rulings live in the open core, not here.

## The plan and the log

- **[BUILD_PLAN.md](./BUILD_PLAN.md)**: the v1 finish line at the top, then every open item in its
  family.
- **[BUILD_LOG.md](./BUILD_LOG.md)**: the last three months only. GitHub's history keeps the rest.
- **Numbering is by family** (the maintainer, 5 Dec 2026). Each family's heading in BUILD_PLAN.md carries its own
  "Next number: F<family>.<n>" line; a new item takes it and moves that one line, so two pull requests never
  change the same line. Items filed before keep their letters and numbers.

## How-to facts

**Folders.**
- The handoff folder is `%USERPROFILE%\GitHub\handoff\`. This session reads its paste from
  `handoff\pastes\B.md` and writes its report to `handoff\reports\B.md`, overwriting it each time. It
  never opens another session's files there.
- `brand/BRAND.md` is the brand book, version 4.2. It is gitignored and has Windows line endings; keep
  them when editing.
- `legacy/` is gitignored reference material only. `sources-local/` is gitignored and holds source PDFs
  for local reading; they are never committed.
- Pictures for a pull request are never committed. They go to `handoff\reports\B-pictures\`, named by date and
  step, and are sent to the maintainer in the app; the pull request names them.
- `vendor/waterbots/` holds the open core's release files, pinned by fingerprint.
  `scripts/check-calvin-package.mjs` checks them against the release's SHA-256 and the lockfile's
  SHA-512, and re-runs the package's own test cases.
  One command installs a release and checks its fingerprints: `node scripts/install-release.mjs <package>-v<version>`
  (more than one at a time is fine). It reads the release folder in the handoff folder, writes the new files, the
  lockfile and the check's own numbers, and runs the check. The history line in the check and the log line stay yours.

**Knowledge packs** (`knowledge-packs/`). A pack holds `cards/`, `tool/`, `evals/`, a README and a
CHANGELOG. A tool is defined once, in `<pack>/tool/<tool-id>.yaml`, citing cards by id;
`scripts/check-tool.mjs` holds each row to the card it cites. The crew list is
`knowledge-packs/product-shared/roster.yaml`, carried whole from the paid site and never edited here;
`scripts/check-roster.mjs` runs in front of every build and fails it, naming the line, when the site
disagrees with it.

**Before every push.** A push that changes only docs (lane 1 files) runs the name scan alone. Any other
push runs, on this machine, the typecheck (`npx tsc -b`), the test (`node --test scripts/check-names.test.mjs`)
and the build (`npm run build`), then the name scan and the secrets scan. On top of these, run each check
`scripts/check-<name>.mjs` that reads a file the push changes; GitHub runs every check on every pull
request, so no push runs them all (the maintainer, 5 Dec 2026). Commit first: both scans read committed
changes only.
- The name scan: `node scripts/check-names.mjs --added origin/main` checks the lines and file names a
  pull request adds; `node scripts/check-names.mjs` alone checks every tracked file. The machine
  setting `WB_NAMES_LIST` holds the list's path. The list is in two places, the maintainer's file and
  the repository secret `NAMES_TO_BLOCK`, and she changes both together. Its output shows file, line,
  kind and counts, never a name. Never print or copy the list.
- The secrets scan: `git diff origin/main...HEAD | node scripts/scan-diff.mjs --secrets`.
- Gitleaks and trufflehog run on every pull request. There is no full-history secret scan at a close
  (FAMILY_OPEN_CLOSE.md, step 5).

**A carry** through the handoff folder checks each file's SHA-256 against the bundle's packing list
and runs the name scan on it. A carried file stays an exact copy, except for a one-line fix the maintainer approves by name; the
session records the file's new fingerprint in the log and says so in its report (RULINGS.md, section 7).

**Checks.** `.github/workflows/checks.yml` lists every check; each runs as `node scripts/check-<name>.mjs`.
Also `node scripts/build-prompt-modules.mjs --check`, `node scripts/build-calvin-css.mjs --check`,
`npm run build` and `node scripts/check-attribution.mjs`. The README's *Running locally* and
*Confirming the build* say how to run the site and what each check guards.

**Lanes.** GitHub labels each pull request from its files, using `.github/lanes.json`; a file on no list
is lane 3.

**This machine.** The GitHub tool is installed and signed in but not on the shell's path: call it at
`C:\Program Files\GitHub CLI\gh.exe`. The session's local settings deny `gh pr merge`: the maintainer
does every merge. A session may do two things more (the maintainer, 2 Dec 2026): mark its own pull
requests ready for review, and delete a branch, here and on GitHub, whose pull request merged and whose
tip matches that pull request's head. Branches holding work that is not on `main` stay.

## Waiting for the maintainer: not on the rulings page yet

These stand until she places them on the rulings page or drops them.

- **Honest states.** No silent failures and no false success messages: the product says what really
  happened. A session reports its own mistakes at once.
- **How a session writes to her.** Plain English at a 4th- to 6th-grade level, never an item by its
  number alone. A pull request opens with a block for her (what changed, what she approved, what to
  check), then Coach decisions, then What I ran, with the name scan's count.
- **The brand book governs design, alone.** Never invent colours, type or styles outside it. What the
  book does not carry is raised with her, never invented; changes to the book arrive by her hand.
- Every new design and build uses the approved core templates (the module frame, the chat page, the standard sizes); only the content is designed fresh (the maintainer, 31 Dec 2026).
- **If core lacks a piece.** If core lacks a piece you need, stop and report it. Do not build your own version. The rest of the round carries on; only that piece waits.
