# Changelog

What changed in each version of LogicLearn, newest first. The home page shows the version
a site is running. How a version is released: [docs/branches.md](docs/branches.md).

## 1.0.0 (December 2026)

The first version for classroom use.

### The course

- An editor for logic circuits that works with a mouse, with touch only, or with the
  keyboard alone: switches, push buttons, lights, a seven-segment display and seven gates.
- Unit 1 (Gates and truth tables) and Unit 2 (Building with gates): an editor tour, eight
  lessons, two projects and two test-outs, with final lesson text.
- A live truth table, a checker that shows a wrong row and recognizes common mix-ups,
  hints that get more specific without giving the answer, practice steps and walkthroughs.
- Progress saved in the browser, with progress files, a printable report and completion
  codes. Nothing is sent anywhere.
- A teacher view: the teacher guide, an answer key, unlock codes and a completion-code
  checker.
- Four themes, a dyslexia-friendly font, read-aloud, Maximize text and screen reader
  support.

### Getting ready for real use

- LogicLearn has a license (MIT), and the site carries the license notices of everything
  built into it. The home page links to them.
- A browser that is too old, or a web filter that blocks the app, gets a message that
  says so, where there used to be a blank page.
- An address typed without the `#` (such as `…/LogicLearn/teacher`) opens the page that
  was meant.
- Shared links show a preview, iPads get an icon for Add to Home Screen, and search
  engines no longer list the test version.
- **Check**, **Show a hint** and **Next step** stay in view under the lesson text, where
  Check used to be one to two screens down on a school laptop. On a tablet held upright
  they stay at the bottom of the screen, with a button to jump between the instructions
  and the circuit. **Start over** is on the circuit toolbar, beside Undo, and the
  **Gate reminder** is beside the truth table.
- When the browser won't save (storage blocked by a school setting, or full), a warning
  says so and offers the progress file. Before, work was lost without a word.
- A page that breaks shows a message with a way back, where it used to go blank.
- Each page has its own name in the browser tab.
- The home page and the lesson list end with links to new **About** and **Privacy**
  pages, which say who made LogicLearn and what it keeps and where.
- **For teachers**, in the same place, is the way into the teacher view, which had no
  link before. It says how to get the teacher code and how to report a problem, and the
  code is typed as dots.
- The home page shows the version.
- The build tools were updated past their security advisories, and are kept up to date
  by weekly update pull requests. None of the advisories were in the site itself.
- The site's download size has a budget that the tests check, and the browser tests also
  run with touch in Safari's engine.
