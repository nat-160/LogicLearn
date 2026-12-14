---
name: write-lesson-text
description: Write the final LogicLearn lesson text in the author's voice with the lesson-writer agent, then have the author proofread and approve each file, one by one, before it replaces the draft. Run only when the author types /write-lesson-text.
argument-hint: '[lesson-folder | next] [path to the writing-voice handoff]'
disable-model-invocation: true
---

# Write lesson text, then review it file by file

The `lesson-writer` agent (`.claude/agents/lesson-writer.md`) writes a lesson's text as
proposals in `.lesson-review/`. You check each proposal's structure, show it to the author,
and put it in place only when the author approves it. The brief for the writing is
`docs/lesson-writing.md`.

**The rule that matters most:** a lesson file loses its `<!-- draft -->` line only when the
author has approved that exact file in this review. Never approve on the author's behalf,
and never approve several files with one answer.

## 1. Before you start

- Work on a feature branch based on `dev` (never on `main` or `dev` itself). Install with
  `npm ci` if `node_modules` is missing.
- **Find the voice handoff.** Use the path in the arguments, if there is one. Otherwise
  take the newest match of `ls -t ~/.claude/uploads/*/*Writing_Voice* 2>/dev/null`. If
  there is none, ask the author to attach their writing-voice handoff and stop.
- The handoff is private: never copy it into the repository, a commit, a pull request or
  any file outside `.lesson-review/`. (`.gitignore` ignores `*Writing_Voice*` as a
  safety net.)

## 2. Pick the lesson

Write in this order. A test-out comes after the lessons whose steps it reuses, so it can
reuse their approved wording; the shared texts and the teacher guide come last:

`editor-tour`, `signals`, `not-and`, `or-xor`, `circuit-to-table`, `unit-1-project`,
`test-out-1`, `nand-nor`, `xnor-if-then`, `table-to-circuit`, `adders`, `unit-2-project`,
`test-out-2`, `_shared`, `_teacher`

With a lesson folder as the argument, use it. With `next` or no argument, take the first
folder in that order that still has draft files: `npm run -s lessons:drafts` lists them
as `draft      <folder>/en-US/<file>`. Tell the author which lesson it is and how many
files are still drafts. A folder not in the list above (a new lesson) goes where the
catalog puts it. If no file is a draft, tell the author all the lesson text is final and
stop.

If `.lesson-review/<folder>/` already has proposals from earlier in this session, review
those instead of writing new ones.

## 3. Have the agent write the lesson

Spawn the `lesson-writer` agent once for the whole folder (so the files read as one
piece), in the foreground. Give it:

- the folder;
- the voice-handoff path;
- the list of draft files in that folder;
- the review directory, `.lesson-review/`.

Keep the agent's name or id: every rewrite of this lesson goes back to the same agent
with SendMessage, so it remembers what it wrote.

## 4. Check the proposals

Run `npm run -s lessons:review -- <folder>`. If any proposal has a PROBLEM, send the
output to the agent, ask it to fix only those files, and check again. The author never
sees a proposal with a structural problem.

## 5. Review one file at a time

Order: `lesson.md`, then the steps in the order of `index.ts`, then project briefs,
practice steps (`practice-*.md`) and `walkthrough.md`. In `_shared`: unit titles, gate
cards, misconceptions, then the nudges and `predict-reveal.md`.

For each file:

1. **Show it in chat.**
   - Start with a line naming the file and what it is (for example "Step 4 of 5, guided
     build: `not-and/en-US/build-and.md`").
   - Then give the agent's notes for that file (from `.lesson-review/<folder>/notes.md`).
   - Then give the **whole proposed file** in a ` ```markdown ` block. Show it as it is, so
     the hints and frame markers can be seen too.
2. **Ask with AskUserQuestion,** one file per question:
   - the question is "Approve `<folder>/<file>`?";
   - the options are **Approve**, **Rewrite** ("the agent rewrites it from your notes") and
     **Skip for now** ("it stays a draft");
   - put the whole proposed text in the Approve option's `preview`, because the author
     may see only the question;
   - say in the question that exact corrections can be typed as "Other".
3. **Act on the answer:**
   - **Approve:**
     1. Run `npm run -s lessons:review -- approve <folder>/en-US/<file>`. It puts the file
        in place without the draft marker, formats it with Prettier, and runs the lesson
        tests. If they fail, it puts the draft back and keeps the proposal: send the error
        to the agent, then show and ask again.
     2. On success, commit just that file: `git add src/lessons/content/<folder>/en-US/<file>`,
        then commit with the message `Lesson text: <folder>/<file>`, ending with the
        attribution lines this session asks for.
   - **Corrections typed as "Other":** apply them to the proposal in `.lesson-review/`
     exactly as written. Change nothing else. Then check it, show the new text and ask
     again.
   - **Rewrite** (with or without notes): send the author's notes to the same agent, for
     this file only. Then check it, show and ask again.
   - **Skip for now:** leave the draft as it is, and move on.
4. **Look for general rules.** A correction may be a general rule rather than a one-off, such
   as a term to use or avoid, or a way to phrase a kind of step. Ask the author whether to add
   it to "Decisions from review" in `docs/lesson-writing.md`. If yes, add it, commit it, and
   tell the agent.
   - If the correction is about their personal voice, say that it belongs in their own
     handoff. Don't edit the handoff.

## 6. After each lesson

- Push the branch: `git push -u origin <branch>`.
- Give the author a short summary:
  - the files approved, rewritten and skipped;
  - the last line of `npm run -s lessons:drafts`, which shows how many drafts are left.
- Ask whether to go on to the next lesson.
- Open a pull request (into `dev`) only if the author asks for one.

## Never

- Never remove a `<!-- draft -->` line, or put a proposal in place, without the author's
  approval of that file.
- Never commit `.lesson-review/` or the voice handoff.
- Never change a lesson's `index.ts`, step ids or circuits here. If the text can't be right
  because the lesson itself is wrong, tell the author.
