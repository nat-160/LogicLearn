# LogicLearn — notes for Claude Code sessions

A browser-based logic-circuit editor with a scaffolded high-school curriculum (CS6460
project). The plan and its reasoning are in `docs/PROJECT_PLAN.md`; the lesson sequence
is in `docs/curriculum-outline.md`. Read the plan's §3 before changing architecture.

## Commands

```bash
npm run dev            # local dev server
npm test               # unit tests (Vitest)
npm run e2e            # end-to-end tests (Playwright; builds + serves the app itself)
npm run build          # build the live site
npm run build:dev      # build the test version (dev branch settings, .env.dev-branch)
npm run size           # the built site's download size against its budget (after a build)
npm run lint           # ESLint
npm run typecheck      # tsc -b (three projects: sim, app, node)
npm run format         # Prettier (format:check only reports, as CI does)
npm run lessons:drafts # lesson text files still marked as drafts
npm run lessons:review # check the lesson-writer's proposals (.lesson-review/)
```

Before pushing: `npm run lint && npm run format:check && npm run typecheck && npm test && npm run e2e`.

## Architecture rules

- **`src/sim` is framework-free.** No React, React Flow, zustand, DOM or UI imports.
  Enforced by `tsconfig.sim.json` (no DOM lib) and an ESLint rule. Everything in and out
  of `src/sim` is plain, serializable data.
- **The `CircuitDoc` is the source of truth** for a design. Edits are pure functions in
  `src/sim/circuit.ts` that return a new doc. Simulation values are never stored in it.
- **New parts go in the registry** (`src/sim/components.ts`) with their `io` role if they
  are inputs/outputs, plus geometry + drawing in `src/editor`. The simulator, truth table
  and checker must not need changes for a new part. An output part may have several input
  pins (the seven-segment display): each pin becomes its own truth-table column, labelled
  `<label>.<pin>` (`D.a` … `D.g`). Props from files go through the part's `normalizeProps`.
  Gates can have 2–4 inputs (`props.inputs`); only the sandbox's Inspector offers the
  choice (`<Inspector gateInputs />`), so lesson steps keep 2-input gates.
- **Saving can fail** (storage blocked or full). Save through `writeLocal`, which notes a
  refused save so `SaveWarning` can tell the student; don't call `localStorage` directly.
- **Loaded data is untrusted.** Files, share links and localStorage go through
  `parseCircuit`/`loadCircuit`, which rebuild the doc from checked fields.
- **Editor state** lives in one zustand store per editor (`src/editor/store.ts`). Design
  changes go through `commit()` (undo history + re-simulate + autosave callback).
- **Every action needs a tap alternative** (tablets have no keyboard, no hover, no right
  click). Pins are 36px touch targets; keep `minZoom` so they stay ≥ 24px.
- **Nothing leaves the device** unless the student downloads a file or copies a link.
  No accounts, no analytics, no network calls (fonts are self-hosted).

## Accessibility (see docs/accessibility.md)

- **Colors only from theme tokens** in `src/styles/themes.css` (four themes: light, dark,
  and their high-contrast versions). Never hard-code a color in `app.css` or a component.
- Never use color as the only cue. Announce changes with `announce()` (`src/a11y/`), not
  new `aria-live` regions or `role="alert"`. Control names must include their visible text.
- The theme is applied twice: early by the inline script in `index.html`, then by
  `src/settings/display.ts`. Keep the two in step (same storage key).
- Every pointer action needs a keyboard path (wiring: "View and edit connections",
  `ConnectionsPanel` in `src/editor/AccessPanels.tsx`).
- `e2e/accessibility.spec.ts` runs axe-core in every theme; keep it passing.

## Lessons

- A lesson is `src/lessons/content/<lesson>/index.ts` (circuits, checks, parts lists –
  no words) plus a folder per language, `<lesson>/en-US/`, with `lesson.md` (title +
  summary) and one `<step-id>.md` per step (title, text, `<!-- hints -->` list). A project
  step also has one `<brief-id>.md` per brief. Register the lesson in
  `src/lessons/catalog.ts`, in course order (gating opens lessons in that order).
  Translations: `docs/translating.md`.
- A step's buttons (Check, the hint button, Next step) go in `<LeadActions>`
  (`src/editor/LeadActions.tsx`): a bar pinned under the lesson text, so they are in view
  however long the text is. What they bring up is scrolled into view (`useBringIntoView`).
  `e2e/layout.spec.ts` checks every step on a 1366×768 screen. Start over is on the
  circuit toolbar, and the Gate reminder in the right-hand panel.
- Step kinds (`src/lessons/types.ts`): `explain`, `guided`, `challenge`, `predict` (fill
  in a circuit's truth table first) and `project` (briefs, the student's own rule, the
  grader's checklist – `src/sim/grader.ts`). Each has its own view in `src/lessons/`.
- Practice steps (`practice` in a `LessonDef`) are build or predict steps outside the
  numbered steps, offered after a matching mistake (`for`) on the steps in `from`. Their
  text is `<locale>/practice-<id>.md`; they never count towards finishing a lesson. One
  about another idea than the lesson's walkthrough sets `offersWalkthrough: false`.
- A lesson's `walkthrough` (a locked circuit plus frames) is explained in
  `<locale>/walkthrough.md`: one caption per frame after `<!-- frames -->`. Its `offerFrom`
  names the step that teaches its idea: earlier steps don't offer it.
- `kind: 'test-out'` lessons reuse a unit's build challenges (`reuseStep`) under new ids
  and have no hints; passing one counts the unit's required lessons as done (`gating.ts`).
  A test-out's prediction challenge needs circuits of its own: a test checks that none of
  its tables is one the lesson's challenge can show.
- After a missed prediction challenge, "Try another circuit" moves to a circuit with an
  unseen truth table: once the step's own circuits are used, they return with their
  switch labels in another order (`predictVariants.ts`). Saved predictions are parsed in
  `predictState.ts`. A prediction whose circuit was only rewired since is kept, with a
  "Circuit changed" note (it remembers the `wiringFingerprint` it was made for).
- Steps, unlock codes and teacher view follow saves made in other open tabs
  (`useOtherTabs`, `followOtherTabs`). Something loaded from another tab must not be
  saved again (`loadDoc(…, { quiet: true })`).
- Hints never give the whole answer: written hints remind the student of the idea, then
  two are worked out from their circuit (`circuitHints.ts`). Full answers are only in the
  teacher view's answer key (`TeacherPage.tsx`, behind the teacher code in `codes.ts` –
  only its hash is in the source; never commit the code itself).
- Text used by many lessons (unit titles, the gate reminder, misconception feedback,
  nudges) is in `src/lessons/content/_shared/<locale>/`. A new misconception id needs a
  `misconception-<id>.md` there (a content test checks it).
- All current lesson text is final (December 2026). New text starts as placeholder text:
  short bullet points that start with `<!-- draft -->`. The final text is written in the
  author's voice by the `lesson-writer` agent through **`/write-lesson-text`**
  (`.claude/skills/`), and the author approves each file in review. Remove
  `<!-- draft -->` only through that review, after the author approved that file. The brief is `docs/lesson-writing.md`. The author's voice handoff is private:
  it is uploaded each session and never committed (`.gitignore` has `*Writing_Voice*`).
- Every guided/challenge step needs a reference `solution`, and every project brief an
  `example` rule and circuit. `src/lessons/lessons.test.ts` checks that each solution
  passes, each starter fails, and spec labels are in truth-table order.
- Truth-table columns go in label order. A lesson circuit whose labels name a binary
  number sets `columns` (`buildCircuit({ columns: ['A1', 'A0', …] })`) so the number
  reads biggest place first. A step's own order replaces any saved one (`stepWork.ts`).
- A step's starter parts can't be deleted (their Delete buttons are greyed out): mark
  them `locked`, or `keep: true` for one the student must relabel. A content test checks
  every starter part the solution still has; only a part the task removes (the tour's
  NOT gate) is left deletable. Saved work gets the starter's flags back (`stepWork.ts`).
- Don't rename a published lesson, step or brief `id`: saved progress and work are keyed
  by them. Changing a step's locked starter parts (their ids, types or labels) discards
  students' saved circuits for that step (`starterFingerprint` in `stepWork.ts`).

## Conventions

- Comments explain _why_ in plain language (the code is shown in milestone videos).
  Each module starts with a short header comment saying what it is for.
- Simulation changes need unit tests; UI flows get Playwright tests using `data-testid`
  and accessible names. E2E helpers in `e2e/helpers.ts` click or tap per project.
- Do not copy code or assets from Logisim, Logisim-evolution or Digital (GPL).
- **Branches** (`docs/branches.md`): `main` is the live site and `dev` the test version
  (…/LogicLearn/dev/). Work on a feature branch and open pull requests **into `dev`**;
  releases are pull requests from `dev` into `main`. Every deploy publishes both.
- **Releases**: a `dev` → `main` pull request raises `version` in `package.json` and adds
  the version to `CHANGELOG.md` (the home page shows the version).
- **New packages** that end up in the site need a permissive license (MIT, ISC, BSD,
  Apache, OFL). The build writes every shipped package's notice into
  `third-party-notices.txt` and stops on anything else (`scripts/thirdPartyNotices.ts`).
- **The app is one script** on purpose (`vite.config.ts` says why); `npm run size` holds it
  to a budget. Raise the budget in `scripts/bundle-size.mjs` only as a decision.
- The About, Privacy and For teachers pages take their words from
  `_shared/<locale>/page-*.md` (lesson-text rules apply). The privacy page states only
  what the code does: a change that stores or sends anything new needs it updated.
- Students are never asked to contact anyone: "Report a problem" is on the teachers' page
  only. The teacher code is handed out by the author on request, never shown in the app.
- A new page needs a name in `src/app/pageTitle.ts` (the browser tab), and `hasFooter` in
  `App.tsx` decides whether it ends with the site's links (`SiteFooter.tsx`). Pages are wrapped
  in an `ErrorBoundary` (`App.tsx`), which shows a message instead of a blank screen.
- `index.html` holds the "couldn't start" message for browsers that can't run the app.
  Its script has to stay old-style JavaScript, and the app must keep replacing `#root`.
- Save in the browser only through `storageKey()` names (`src/storage/storage.ts`): the
  test version uses its own prefix (`.env.dev-branch`), so it never touches live data.
