# Architecture

How LogicLearn turns a drawing into a working circuit.

```
 student taps / drags                                    screen
        │                                                  ▲
        ▼                                                  │
 ┌──────────────┐   pure edit functions   ┌──────────────┐ │  React Flow draws parts
 │ editor store │ ──────────────────────► │  CircuitDoc  │ │  and wires; each part
 │  (zustand)   │ ◄── undo / redo ─────── │ (the design) │ │  reads its own pin values
 └──────┬───────┘                         └──────┬───────┘ │
        │ switch flips                           │ compile │
        ▼                                        ▼         │
 ┌──────────────┐  setInput / reset      ┌──────────────┐  │
 │  Simulator   │ ◄───────────────────── │   netlist    │  │
 │ (event-driven│ ── values of every ──────────────────────┘
 │  unit delay) │    pin (snapshot)
 └──────────────┘
        ▲
        │ fresh simulator per row
 ┌──────┴───────┐      ┌───────────────┐      ┌──────────────────┐
 │ truth table  │ ───► │    checker    │ ───► │ misconception    │
 │ (every row)  │      │ (vs CheckSpec)│      │ signatures       │
 └──────────────┘      └───────┬───────┘      └──────────────────┘
                               │
                       ┌───────┴───────┐
                       │    grader     │  projects: the student's own rule
                       │ (checklist of │  + criteria → "Done / Not yet"
                       │   criteria)   │
                       └───────────────┘
```

## The pieces

**`src/sim` — the simulation core.** Pure TypeScript with no React or browser code, so it
can be unit-tested, run in a Web Worker or used by a grader. A type-checking rule and a
lint rule keep it that way.

- `circuit.ts` – the **CircuitDoc**: parts, positions and wires. It holds the _design_
  only, never which wires are on. Every edit returns a new document, so undo is just "go
  back to the previous document".
- `registry.ts`, `components.ts` – what each part _is_: its pins and how it computes
  outputs. Switches are marked as inputs and lights as outputs; new parts plug in here.
- `values.ts` – signals are 0, 1 or **X** (unknown/unconnected), with three-valued logic:
  AND(0, X) is 0 because the answer can't depend on X, but AND(1, X) is X.
- `compile.ts` – turns the document into a fast **netlist**: one signal per output pin,
  and for each input pin the signal it reads. Also finds loops.
- `simulator.ts` – **event-driven, unit-delay** simulation. A flipped switch schedules
  the parts that read it; each tick, scheduled parts recompute and all changes land
  together; repeat until nothing changes. A loop that never settles is caught by a tick
  budget and reported.
- `truthTable.ts` – runs every input combination from a clean start.
- `checker.ts` – compares a circuit with a **CheckSpec** (labels + expected rows + gate
  rules) and returns exactly which rows are wrong and why.
- `misconceptions.ts` – recognizes specific mistakes from the _pattern_ of wrong rows,
  e.g. an XOR built for "not both" is wrong only on the 0,0 row. It looks at each output
  on its own, at each rule of a word problem, and for outputs that are inverted or
  ignore an input.
- `grader.ts` – grades a project: the circuit against the student's own rule, plus a
  checklist of criteria (the rule keeps the brief's rows, every output depends on every
  input, gate counts, required parts). It returns codes and numbers; the lesson screens
  write the sentences.
- `serialize.ts` – loading untrusted JSON (files, links, storage) safely.
- `trace.ts` – one row traced through a circuit, gate by gate: what each gate receives
  and gives. Check results ("for example, with A = 0, B = 1 …") and the "Try one row"
  hint use it.

**`src/editor` — the canvas.** One zustand store per editor holds the document, the
switch settings, the latest simulation values, React Flow's nodes and edges, and the
undo history. React Flow handles panning, zooming, dragging and connecting; our own
components draw the gates (hand-made ANSI/IEEE distinctive shapes, whose input edge grows
for 3 or 4 inputs, `nodes/shapes.tsx`) and wires. Touch is first-class: tap-to-add,
tap-to-connect, 36px pin targets, and buttons for every shortcut. In a lesson the editor
also holds the lesson text panel, which **Maximize text** widens (`LeadWidthToggle.tsx`),
and under it the step's action bar: a step renders its buttons in `<LeadActions>`, and
they are drawn in that bar, which stays in view (`LeadActions.tsx`).

**`src/lessons` — the course.** A lesson is data: steps with starter circuits, reference
solutions, check specs and hints, plus one Markdown file of text per step (and shared
text in `content/_shared/`). There are five step kinds, each with its own view:

- `explain` – text and an example circuit to explore;
- `guided` and `challenge` – build a circuit, press Check (`BuildStepView`);
- `predict` – fill in a circuit's truth table before it shows its values;
- `project` – choose a brief, write your own rule, build, get a checklist.

Practice steps are build or predict steps kept outside the numbered steps (so they never
shift the numbering), offered after a recognized mistake (`practice.ts`). Lessons 1 to 8
each have a walkthrough (`WalkthroughPage.tsx`), and each unit has a test-out that reuses
its challenges.

Hints come in two kinds: the step's written ones, then two worked out from the student's
circuit (`circuitHints.ts`, using `trace.ts`). Each step's circuit is saved as the student
works (`stepWork.ts`); changing a step's locked starter parts discards saved circuits made
for the old ones. Starter parts belong to the task, so they can't be deleted: `locked`
parts can't be changed at all, and `keep` parts (Lesson 1's lights to rename) can still be
relabelled. Their Delete buttons stay on screen, greyed out. Predictions are saved too (`predictState.ts`), with a fingerprint of the
wiring they were made for, so a later change to the circuit's wiring shows a "Circuit
changed" note instead of silently keeping or losing them.

Teachers have their own view (`TeacherPage.tsx`: guide, answer key, unlock codes,
completion-code checker) behind a teacher code. Every code is checked in the browser with
SHA-256 (`codes.ts`) – they discourage rather than secure, as the source is public.
Before the code is entered, the same page says what the teacher view is, how to get the
code, and how to report a problem (`ProblemDetails.tsx` shows the details to paste in;
nothing is sent by the app).

The pages that aren't an editor end with the site's links (`SiteFooter.tsx`): About and
Privacy (`InfoPage.tsx`), For teachers, and the licenses. Their words are shared text
files (`_shared/<locale>/page-*.md`), written and reviewed like lesson text.

Lessons open in course order and steps in lesson order (`gating.ts`), with escapes: a
started lesson stays open, projects never block the next unit, and the test version can
unlock everything. Progress (no personal data) is saved in the browser; it is checked
field by field when loaded, and two copies are merged without undoing anything
(`progress.ts`). Students can save it, with their circuits, to a file and load it
elsewhere (`progressFile.ts`). Content tests prove every step is solvable and not
already solved.

**`src/storage`, `src/app`** — localStorage with safe fallbacks, circuit files, share
links (the circuit is compressed into the link itself, so no server is needed), pages,
and hash-based routing for GitHub Pages. Every saved name goes through `storageKey()`, so
the test version (`npm run build:dev`) saves under its own names.

**`src/settings`, `src/a11y`, `src/narration`, `src/i18n`** — display preferences (themes,
the dyslexia-friendly font, Maximize text, read-aloud, sound), saved and checked field by
field (`preferences.ts`) and applied to the page (`display.ts`); screen reader
announcements through one pair of live regions (`announce()`); read-aloud with the
browser's own speech; and the languages the lesson text can be shown in (`locales.ts`).
See [accessibility.md](accessibility.md) and [translating.md](translating.md).
