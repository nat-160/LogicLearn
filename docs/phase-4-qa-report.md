# Phase 4 QA report: automated testing and bug checking

**Status (2026-11-30):** three test-and-review passes found 16 problems. 15 were bugs in the
app and 1 was a flaky test. All 16 are fixed, and each fix has a test that fails without it.
The work is on the branch `claude/stoic-galileo-5wwq3b`, in a pull request into `dev`.

## Summary

|                                                                       | Before          | After                                               |
| --------------------------------------------------------------------- | --------------- | --------------------------------------------------- |
| Unit and content tests (Vitest)                                       | 666             | **712**, all passing                                |
| Browser tests (Playwright: Chromium with a mouse, and with taps only) | 217             | **233**, all passing (97 skipped by design[^skips]) |
| Pages crawled × themes × screen widths, with problems found           | not done before | 83 × 2 × 2, **0 problems**                          |
| Lint and typecheck                                                    | clean           | clean                                               |
| Main script size (minified / gzipped)                                 | 670 kB / 207 kB | 676 kB / 206 kB                                     |

[^skips]: The accessibility scans run once, on the mouse project only, and the keyboard-only tests are skipped on the touch project.

| Severity  | Count | Meaning                                                             |
| --------- | ----- | ------------------------------------------------------------------- |
| Medium    | 3     | A student could pass without learning (copy answers), or lose work. |
| Low       | 12    | Confusing or annoying, with a way around it, or rare.               |
| Test only | 1     | A flaky test. The app was fine.                                     |

## How the testing was done

### Pass 1: automated sweep

| Check                                              | What it covers                                                                                                                                                                                                                                                                                                                                                                                   | Result             |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| Baseline                                           | Lint, typecheck, 666 unit tests, the live and test-version builds, 217 browser tests                                                                                                                                                                                                                                                                                                             | All passed         |
| **Page crawler** (a script driving a real browser) | Every page in the app: home, lessons, sandbox, report, teacher view and guide, a missing page, and every lesson step, practice step, walkthrough and celebration (83 routes). Each one in a light theme and the high-contrast dark theme, at desktop width (1280px) and phone width (320px, the same as 400% zoom). All lessons are seeded as done and teacher view is on, so nothing is locked. | 1 finding (**F1**) |
| What the crawler checks on each page               | Browser console errors and warnings, page crashes, exactly one main heading, no sideways scrolling, and serious accessibility problems (axe-core)                                                                                                                                                                                                                                                |                    |
| **Property tests** (`src/qa/`)                     | 900 random circuits (3 seeds × 300, loops included) and 500 junk inputs for each loader of untrusted data. See the list below.                                                                                                                                                                                                                                                                   | 0 findings         |
| **Flakiness re-run**                               | The 11 newest browser test files, run 3 times each. The CI history couldn't be read (the GitHub API refused it), so this was done locally instead.                                                                                                                                                                                                                                               | 198 of 198 passed  |

The property tests check that, for random circuits:

- tracing a row through the gates agrees with the truth table;
- a circuit passes a check against its own truth table, or reports its loop;
- flipping one row makes the checker name that row as the example;
- generated hints and grader messages never say "undefined", "NaN" or "[object …]";
- saving and loading a circuit keeps its truth table.

The junk inputs go to saved progress, progress files, circuit files and share links, preferences, page addresses, lesson text, and completion codes.

### Pass 2: independent code review

A separate reviewer agent traced the code of the lesson screens, saving, progress files,
codes and gating, without seeing the reasoning behind them. It looked for ways a student
could lose work, get stuck, or pass without learning. It found **M1, M2 and L1–L6**. Each
fix was then made in turn (see _The resolution process_ below).

### Pass 3: review of the fixes

A second independent reviewer read only the fix commits. It looked for anything they broke
or didn't fully fix, and found **R1–R6**. All six were real, and all are fixed.

### Final run

- The full browser suite found **F2**, a flaky test that failed about 1 run in 12.
- After all the fixes:
  - lint and typecheck are clean;
  - 712 of 712 unit tests and 233 of 233 browser tests pass;
  - the crawler finds 0 problems on the live build;
  - every changed browser test file passes 3 runs in a row (see _Numbers_ below).

## Findings

| ID  | What a student or teacher would notice                                                                                                                                                             | Severity  | Found by        |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------- |
| F1  | On a phone or at 400% zoom, the top bar scrolled sideways and the Accessibility button was off-screen.                                                                                             | Low       | Pass 1: crawler |
| M1  | In a prediction challenge, after three misses the first circuit came back, with its answers already shown. The Unit 1 test-out used the same circuits. A second tab could be used to copy answers. | Medium    | Pass 2          |
| M2  | With a step open in two tabs, the older tab saved its old circuit over newer work.                                                                                                                 | Medium    | Pass 2          |
| L1  | A progress file didn't carry lessons opened with a teacher's code, the chosen project brief, or where a prediction challenge was.                                                                  | Low       | Pass 2          |
| L2  | An unlock code or teacher view didn't reach other open tabs, and one tab could erase another tab's code.                                                                                           | Low       | Pass 2          |
| L3  | After "Check anyway", every second Check showed the "try every row" nudge again.                                                                                                                   | Low       | Pass 2          |
| L4  | Undoing a part move cleared the check result, the rows tried and the highlights.                                                                                                                   | Low       | Pass 2          |
| L5  | After a reload, a predict-first step hid its values again, and hints worked out from the circuit collapsed.                                                                                        | Low       | Pass 2          |
| L6  | The walkthrough's "Back to step N" went to the first unfinished step, not the step it was opened from.                                                                                             | Low       | Pass 2          |
| R1  | When the browser blocks saving, each new unlock code dropped the previous one, and loading a file opened only its last lesson.                                                                     | Low       | Pass 3          |
| R2  | The test-out's prediction answers could still be collected by missing Lesson 4's challenge on purpose about 7 times.                                                                               | Medium    | Pass 3          |
| R3  | An edited progress file with a huge circuit number could freeze the tab.                                                                                                                           | Low       | Pass 3          |
| R4  | After Start over, a reload showed a predict-first step's values again.                                                                                                                             | Low       | Pass 3          |
| R5  | Predictions saved before this change could be shown against the wrong circuit.                                                                                                                     | Low       | Pass 3          |
| R6  | After the browser's Back button, a page restored from its cache could still save an old circuit over newer work.                                                                                   | Low       | Pass 3          |
| F2  | A browser test sometimes failed (1 run in 12).                                                                                                                                                     | Test only | Final run       |

## How each was resolved

Each entry gives the root cause, the fix, and the test that guards it. The short hash is the
commit with the fix.

**F1 – top bar on narrow screens** (`7ae9675`)

- _Cause:_ the top bar was a single row that never wrapped, so below about 540px it was wider than the screen.
- _Fix:_ the bar wraps, with tighter spacing below 560px (`app.css`), following WCAG 1.4.10 Reflow.
- _Test:_ in `accessibility.spec.ts`, four pages at 320px must not scroll sideways, and the Accessibility button must be on screen. These tests failed before the fix.

**M1 – prediction answers could be copied** (`148422f`, completed by R2 and R5)

- _Cause:_ "Try another circuit" counted up through the step's circuits and wrapped around to the first.
- _Fix:_ new module `predictVariants.ts`.
  - Once a step's circuits are used up, they come back with their switch labels in another order. The wiring stays the same, but the truth table is different.
  - "Try another circuit" skips any table the student has already seen. Lesson 4 now offers 12 different tables before any repeat.
  - A tab follows a prediction that another tab took further, and never saves over it. It re-reads the saved state before grading.
- _Tests:_
  - `predictVariants.test.ts`;
  - a browser test with two tabs: once one tab shows the answers, the other can't grade the same circuit.

**M2 – an older tab saved over newer work** (`205be42`, completed by R6)

- _Cause:_ each tab kept its own copy of the circuit. Nothing told one tab that another had saved.
- _Fix:_ a hook, `useOtherTabs`, listens for saves from other tabs.
  - Build and project steps load the newer circuit, rule or brief as an undoable change.
  - That change isn't saved again (the new `quiet` option of `loadDoc`), so two tabs can never keep saving to each other.
- _Tests:_
  - a store test for `quiet`;
  - a browser test with two tabs on one step: each tab's part shows in the other, and nothing is lost after a reload.

**L1 – progress files left things out** (`879afab`)

- _Cause:_ the file format was designed before unlock codes and briefs were saved separately.
- _Fix:_ new optional fields, `unlocked` and `state`. Older files still load, and older versions of the app ignore the fields. Every entry is checked as it loads.
  - Unlock codes are added to the ones already in the browser.
  - A brief choice only fills a gap.
  - A prediction is taken only if it is further along, so a student never gets back a circuit whose answers they've seen.
- _Tests:_
  - `progressFile.test.ts`: saving and loading, damaged entries, older files, and the import rules;
  - the junk-data property test feeds junk into the new fields;
  - the progress-file browser test carries an unlock code.

**L2 – codes and teacher view across tabs** (`205be42`, completed by R1)

- _Cause:_
  - each tab wrote its own list of unlocked lessons, so the last tab to save erased another tab's codes;
  - nothing listened for changes from other tabs.
- _Fix:_ `unlock()` adds to the saved list. Unlock codes, "Unlock all" and teacher view now follow other tabs (`followOtherTabs` in `storage.ts`).
- _Tests:_
  - `otherTabs.test.ts`;
  - a browser test: a code entered in one tab opens the lesson in another.

**L3 – the nudge came back** (`4092da7`)

- _Cause:_ "Check anyway" forgot that the nudge had been shown for this version of the circuit.
- _Fix:_ the nudge is put away for that version instead.
- _Test:_ a browser test: Check, then Check anyway, then Check again gives a result straight away, and both checks are recorded.

**L4 – undoing a move cleared the result** (`4112e5b`)

- _Cause:_ undo and redo always rebuilt the circuit as if it were a new design.
- _Fix:_ `sameDesign()` in `circuit.ts` spots versions that differ only in where parts sit. For those, undo and redo just move the parts back.
- _Tests:_
  - `sameDesign` unit tests;
  - a store test: undoing a move keeps the rows tried, the result and the highlights.

**L5 – a reload hid values and hints** (`4092da7`, completed by R4)

- _Cause:_
  - the "already checked" flag lived only in memory;
  - the number of revealed hints was capped when the page loaded, at a moment when the circuit's own hints weren't there yet.
- _Fix:_
  - a step that has been checked before stays checked after a reload;
  - the hint count is capped when the hints are shown, not when they are loaded.
- _Tests:_
  - a browser test: values and every revealed hint survive a reload;
  - `useHintLadder.test.ts` for the cap.

**L6 – the walkthrough sent students elsewhere** (`0bb6751`)

- _Cause:_ the walkthrough link didn't say where it was opened from.
- _Fix:_ the link now carries the step, as `#/lesson/<id>/walkthrough/<step>`. From a practice step, it carries the step the practice belongs to. A link without a step behaves as before.
- _Tests:_
  - `routes.test.ts`;
  - a browser test: opened from a finished step 2, the link goes back to step 2.

**R1 – codes lost when the browser blocks saving** (`4122474`)

- _Cause:_ the L2 fix rebuilt the list from storage only. Blocked storage reads as empty.
- _Fix:_ the list now combines this tab's codes with the saved ones.
- _Test:_ in `otherTabs.test.ts`, with storage blocked.

**R2 – test-out answers could be collected in Lesson 4** (`d73bc74`)

- _Cause:_ relabelling only shuffled the same 12 tables between the two steps.
- _Fix:_ the test-out's prediction challenge has circuits of its own:
  - (A XOR B) AND C;
  - NOT (A AND B) AND C;
  - (A AND B) XOR C.

  That gives 9 tables, none of which Lesson 4 can show.

- _Test:_ none of the test-out's tables, in any switch order, matches one from Lesson 4.

**R3 – a huge circuit number froze the tab** (`d73bc74`)

- _Cause:_ the search for an unseen circuit never ended once the number was too big to count past.
- _Fix:_ circuit numbers above 10,000 are refused when loaded, both from the browser and from files. No student gets near that: it would take 10,000 misses.
- _Tests:_ `predictState.test.ts` and `progressFile.test.ts`.

**R4 – Start over, then reload, showed values** (`4644aa7`)

- _Cause:_ the L5 fix didn't remember that Start over had hidden the values again.
- _Fix:_ Start over saves that, and the next Check clears it.
- _Test:_ the predict-first browser test now also reloads after Start over and after a Check.

**R5 – old saves used the old numbering** (`d73bc74`)

- _Cause:_ before M1, circuit number 3 meant circuit 0 again. Now it means circuit 0 with its labels in another order.
- _Fix:_
  - saves now record how they are numbered;
  - an old save that is past the written circuits starts on a circuit the student hasn't seen;
  - prediction state is now parsed in its own testable module, `predictState.ts`.
- _Test:_ `predictState.test.ts`.

**R6 – pages restored by the Back button** (`4122474`)

- _Cause:_ browsers don't tell a page kept in the back-forward cache about saves made in other tabs.
- _Fix:_ tabs also check for changes when such a page is shown again (`pageshow` with `persisted`).
- _Test:_ `otherTabs.test.ts`.

**F2 – a flaky browser test** (`7b9c986`)

- _Cause:_ the progress-file test added a part before step 2 had appeared. The helper counts parts first, and step 1's example has one more part than step 2.
- _Fix:_ the test waits for step 2 before adding the part.
- _Check:_ 20 of 20 runs pass.

## The resolution process

Every finding went through the same steps:

1. **Record it.** The finding was logged with the pass that found it and a severity.
   Medium findings were fixed first.
2. **Reproduce or trace it.**
   - Crawler and test findings were reproduced in a browser.
   - Review findings were traced through the code to a concrete path: what a student
     clicks, and what then goes wrong.
   - Findings without such a path were not counted. All 14 review findings had one.
3. **Find the root cause, not just the symptom.**
   - Example: the nudge (L3) wasn't "shown too often"; the code forgot that it had
     already been put away for that circuit.
   - Related bugs were fixed at their shared cause. M2, L2 and R6 all come from tabs
     not hearing about each other's saves.
4. **Write a test that fails.**
   - Each finding got a unit test or a browser test.
   - Each test was run against the old code to see it fail, then against the fix to see
     it pass. (For L1, R3 and R5, the tests use new fields or modules, so they can't run
     against the old code.)
5. **Make the smallest fix that removes the cause**, in the project's style: plain-language
   comments, storage only through `storageKey()`, announcements through `announce()`.
6. **Run everything:** lint, typecheck, all unit tests, and the affected browser tests
   before each commit; the full suite at the end.
7. **Get the fixes reviewed.** A second independent reviewer read only the fixes (Pass 3)
   and found six more problems. Those went through the same steps.
8. **Do a final sweep:**
   - the full browser suite, which found F2;
   - the changed browser tests repeated 3 times each;
   - the crawler again on the final live build.

One commit per finding (or per closely related pair), and each commit message gives the
cause, the fix and the test.

## Checked and found sound

- **The test version's separate storage prefix.** The test site never touches live data.
- **Old saved data still loads**, including progress from earlier phases.
- **Progress files** restore practice, test-out and brief work.
- **Gating:** lessons and steps open in the right order.
- **Page addresses** are read safely, and unknown ones show a "not found" page.
- **Autosave** never saves from an idle tab.
- **Start over** can be undone.
- **No page has console errors** or serious accessibility problems in either theme.
  Every page has one main heading.

## Not bugs (recorded for the record)

- **Circuits with loops** fail the "passes its own table" property on purpose. The checker
  reports the loop (`HAS_CYCLE`) instead of guessing, and the property test now expects that.
- **Script size grew** from about 160 kB in Phase 1 to 676 kB (206 kB gzipped). It wasn't
  analysed further. Splitting the script up is optional polish, not a fix.
- **Mistakes in the test setup, caught and corrected:**
  - The crawler's first run used the test-version build, whose storage names differ, so
    every lesson looked locked. It was rebuilt as the live version and run again.
  - The junk-data generator set `__proto__` as an ordinary key, which changed the junk's
    prototype instead of adding a key. It now adds keys the way `JSON.parse` does.

## Known limitations

- A prediction challenge repeats a table after every table has been seen: 12 misses in
  Lesson 4, and 9 in the test-out.
- The teacher view's answer key shows the circuits as written, not the relabelled ones.
  Students see those only after several misses.
- A walkthrough opened from a practice step goes back to the lesson step that the practice
  belongs to, not to the practice itself.
- Tabs only stay in step when the browser allows saving. With storage blocked, each tab
  keeps its own copy, as before.
- Firefox and WebKit run in CI only. This QA ran Chromium, with a mouse and with taps only.

## Numbers

| Run                                                      | Result                                                            |
| -------------------------------------------------------- | ----------------------------------------------------------------- |
| Unit and content tests (37 files)                        | 712 passed                                                        |
| Browser tests, full suite (Chromium mouse + touch)       | 233 passed, 97 skipped by design                                  |
| Changed browser test files (7), each run 3 times (final) | 192 passed, 12 skipped (keyboard-only tests on the touch project) |
| Crawler: 83 routes × 2 themes × 2 widths                 | 0 problems                                                        |
| Flaky test F2 after its fix                              | 20 of 20 runs passed                                              |
