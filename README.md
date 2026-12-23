# LogicLearn

Learn the logic inside computers by building it. LogicLearn is a logic-circuit editor
that runs in the browser, with a course of guided lessons for high school students. It
was inspired by Logisim. It works on Chromebooks, tablets and laptops, with nothing to
install and no account.

**Live site:** https://nat-160.github.io/LogicLearn/ (built from `main`)

**Test version:** https://nat-160.github.io/LogicLearn/dev/ (built from `dev`, see
[docs/branches.md](docs/branches.md))

## Status

**Version 1.0.0 (December 2026).** The course is complete and ready for classroom use.
[CHANGELOG.md](CHANGELOG.md) lists what each version changed, and the home page shows the
version a site is running.

- **Built:** the editor, both units of lessons with their projects and test-outs, the
  teacher tools, and the accessibility settings. The lesson text is final: the author
  approved every file ([docs/lesson-writing.md](docs/lesson-writing.md)). The About,
  Privacy and For teachers pages are still draft notes, marked "Draft text".
- **Tested:** about 790 unit and content tests, and about 200 browser tests that run in
  Chromium, Firefox and WebKit, with a mouse and with touch. Three QA passes found 16
  problems, all fixed ([docs/phase-4-qa-report.md](docs/phase-4-qa-report.md)).
- **Not yet tried on real classroom devices.** Touch is tested by emulation. A pass on an
  actual Chromebook and iPad is still to do.
- **Not built:** memory circuits (latches and clocks), a slow-motion view of signals
  moving through a circuit, and offline install. They were stretch goals, and were dropped
  to finish the lesson text.

LogicLearn began as a CS6460 course project. The plan, and a report on each phase of the
work, are listed under [Docs](#docs).

## What it does

### The editor

- **Parts:** switches, push buttons, lights in four colours, a seven-segment display, and
  seven gates (NOT, AND, OR, XOR, NAND, NOR and XNOR).
- Drag or tap parts onto the canvas. Connect pins by dragging, or by tapping one pin and
  then the other. Wires and lights show 1, 0 or unknown while you build.
- In the sandbox, a gate can have 2, 3 or 4 inputs, and its symbol grows to match.
- Undo and redo. Every action works with a mouse, with touch only, or with the keyboard
  alone ("View and edit connections" wires parts without dragging, and "Circuit as text"
  describes the whole circuit).

### Truth tables and checking

- The truth table fills in as you build. The row for the current switches is highlighted,
  tapping a row tries it, and ✓ marks the rows you have tested. Columns go in label
  order, and binary numbers (such as the adders' **A1 A0**) read with the biggest place
  first.
- The checker compares a circuit with a target rule on every row. When a row is wrong it
  gives that row as an example ("with A = 0, B = 1, your circuit gives Y = 1, but the task
  wants Y = 0") and can set the switches to it, so you can follow the signal through.
- It recognizes common mistakes, such as OR used in place of XOR, and says what the mix-up
  probably was. The list comes from research on how students misunderstand logic (Herman
  et al., ICER '08).

### Lessons

The course follows [docs/curriculum-outline.md](docs/curriculum-outline.md).

- **Unit 1, Gates and truth tables:** an editor tour, then Lesson 1 (Signals), Lesson 2
  (NOT and AND), Lesson 3 (OR and XOR), Lesson 4 (From circuit to truth table) and a
  design project.
- **Unit 2, Building with gates:** Lesson 5 (NAND and NOR), Lesson 6 (XNOR, "if … then"
  and rules in words), Lesson 7 (From truth table to circuit), Lesson 8 (Useful circuits:
  adding numbers) and a project that drives the seven-segment display.
- **Test-outs:** students who already know a unit can try three of its challenges with no
  hints. Passing counts the unit's lessons as done and opens the unit's project.

Inside a lesson:

- Steps open in order. Explain steps introduce an idea, guided steps build with locked
  starter parts and a short parts list, and challenges leave more to the student. Each
  lesson's challenge is **predict-first**: the circuit's values stay hidden until the
  first **Check**.
- **Prediction steps** ask the student to fill in a circuit's truth table before they see
  it run. After a miss, "Try another circuit" gives a fresh one. If a circuit changes after
  a student has started predicting, the answers are kept and marked "Circuit changed".
- **Hints get more specific** as the student asks for more. The written hints remind them
  of the idea. The last two are worked out from their own circuit: which part to look at,
  then one wrong row walked through the gates. No hint gives the whole answer.
- **Misconception feedback** names a likely mix-up when a wrong circuit matches one, and
  may offer a short practice step on it.
- The **Gate reminder** has a card for each gate taught so far: its rule in words and its
  truth table.
- **Walkthroughs** (Lessons 1 to 8) step through a locked circuit with **Next** and
  **Back**, with a caption on each frame that says why it does what it does.
- **Projects** offer briefs, or the student's own rule, and a checklist the grader marks.
- Finishing a lesson shows a short celebration. Its sound is optional and off by default.

### Progress, saving and sharing

- Everything is saved in the browser, on the student's device. Nothing is sent anywhere,
  except what an online read-aloud voice reads, if one is used
  ([docs/accessibility.md](docs/accessibility.md)).
- Lessons open in course order. A teacher can let a student skip ahead by giving them a
  lesson's unlock code.
- Students can save their progress to a file and load it on another device.
- The progress report (`#/report`) lists each lesson's status, with a completion code a
  teacher can check.
- The sandbox saves itself. Circuits can be downloaded as files, or shared as links that
  open a copy.

### Teacher view

**For teachers**, at the foot of the home page and the lesson list, leads to `#/teacher`.
It says what the teacher view is and how to get the teacher code (it is handed out on
request, and isn't in the app or this repository), and how to report a problem. Opened
with the code, it has the teacher guide (getting started,
pacing, the help built into the lessons, rubrics and notes on every lesson), an answer key
for every step (with a link that opens each circuit in the sandbox), each lesson's unlock
code and a completion-code checker. The codes discourage skipping ahead. They are not
secure.

### Accessibility and translation

- Four themes (light and dark, each with a high-contrast version), a dyslexia-friendly
  font, a **Maximize text** button that gives the lesson text most of the screen,
  narration that reads lessons aloud, screen reader support, and building with the
  keyboard alone. Automated accessibility scans run in every theme as part of the tests.
  See [docs/accessibility.md](docs/accessibility.md).
- Lesson text is kept apart from the lesson code, in a folder per language (`en-US` for
  now). See [docs/translating.md](docs/translating.md).

### Browsers

LogicLearn runs in Chrome and Edge 111, Firefox 114, and Safari 16.4 (iPadOS 16.4), or
anything newer: browser versions from spring 2023 on. That is the range the build is made
for (Vite's default), and the browser tests run in Chromium, Firefox and WebKit.

In an older browser, or when a web filter blocks the app's script, the page says that
LogicLearn couldn't start and what to try, instead of staying blank (`index.html`).

## Quick start

```bash
npm ci
npm run dev
```

Then open http://localhost:5173.

## Commands

| Command                  | What it does                                                 |
| ------------------------ | ------------------------------------------------------------ |
| `npm run dev`            | Local dev server                                             |
| `npm test`               | Unit and content tests (Vitest)                              |
| `npm run e2e`            | Browser tests (Playwright, mouse and touch; builds the app)  |
| `npm run lint`           | ESLint                                                       |
| `npm run typecheck`      | TypeScript, for the simulator, the app and the build scripts |
| `npm run format`         | Prettier (`format:check` only reports)                       |
| `npm run build`          | Build the live site                                          |
| `npm run build:dev`      | Build the test version (its own saved-data names and banner) |
| `npm run size`           | Check the built site's download size against its budget      |
| `npm run lessons:drafts` | List the lesson text files that are still drafts             |
| `npm run lessons:review` | Check proposed lesson text before the author approves it     |

CI runs lint, `format:check`, typecheck, the unit tests, both builds, the size check and the
browser tests (Chromium, Firefox and WebKit) on every push and pull request. A separate job
reports security advisories in the packages the site ships.

## How it is built

```
src/sim/        the simulation core: circuit model, parts, simulator, truth tables,
                checker and project grader (no React or browser code)
src/editor/     the canvas (React Flow), palette, toolbar, inspector, truth table
                and check panels
src/lessons/    lesson framework, steps, hints, progress, teacher view, and the
                lesson content (content/<lesson>/)
src/storage/    saving in the browser, files and share links
src/app/        pages and routing
src/settings/   display and accessibility preferences
src/a11y/       screen reader announcements
src/narration/  read-aloud
src/i18n/       languages
src/qa/         property tests that generate random circuits and data
e2e/            Playwright tests (mouse and touch)
scripts/        lesson text tools (drafts list, review check)
docs/           plan, curriculum, reports and guides (listed below)
```

TypeScript, React, React Flow, zustand, Vite, Vitest and Playwright. GitHub Actions
deploys to GitHub Pages on every push to `main` (the live site) or `dev` (the test
version). Changes go through `dev` first: [docs/branches.md](docs/branches.md).

## Docs

- [PROJECT_PLAN.md](docs/PROJECT_PLAN.md): the full plan and the reasoning behind it
- [curriculum-outline.md](docs/curriculum-outline.md): every lesson and its steps
- [architecture.md](docs/architecture.md): how a switch flip becomes a lit light
- [accessibility.md](docs/accessibility.md): themes, narration, keyboard use and text
  alternatives
- [translating.md](docs/translating.md): adding a language
- [lesson-writing.md](docs/lesson-writing.md): how lesson text is written and approved
- [branches.md](docs/branches.md): the live site, the test version and how changes reach
  students
- Phase plans and reports: [phase-1-report.md](docs/phase-1-report.md),
  [phase-2-plan.md](docs/phase-2-plan.md), [phase-2-report.md](docs/phase-2-report.md),
  [phase-3-plan.md](docs/phase-3-plan.md), [phase-3-report.md](docs/phase-3-report.md),
  [phase-4-qa-report.md](docs/phase-4-qa-report.md)
- Milestone demo notes: [1](docs/milestone-1-demo.md), [2](docs/milestone-2-demo.md),
  [3](docs/milestone-3-demo.md)

## License

LogicLearn is released under the [MIT License](LICENSE). That covers the code, the lesson
text and the teacher guide.

The site also includes other people's open-source work: React, React Flow and a few
smaller packages (MIT, ISC and BSD licenses), and the OpenDyslexic font (SIL Open Font
License). Every build writes their license notices into one file,
`third-party-notices.txt`, which the home page links to as **Open-source licenses**
(`scripts/thirdPartyNotices.ts`). The build stops if a package's license isn't one of
those kinds.
