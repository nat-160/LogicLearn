# Writing the lesson text

The final lesson text is written by the `lesson-writer` agent in the author's own voice,
and the author proofreads and approves every file before it replaces the draft. This page
is the agent's brief: who the text is for, what each file does, and the rules a file must
follow. Run the whole process with **`/write-lesson-text`** in a Claude Code session
(`.claude/skills/write-lesson-text/SKILL.md`).

**Status (December 2026):** every lesson file and the shared text were approved one file
at a time, the teacher guide was reviewed in its pull request, and
`npm run lessons:drafts` listed no drafts. Since then the About, Privacy and For teachers
pages were added as drafts (`_shared/page-*.md`), still to be written and approved; run
`/write-lesson-text _shared` for them. The process is for new
text: a new lesson, step, brief or practice step starts as short draft notes marked
`<!-- draft -->` (see `CLAUDE.md`), and `/write-lesson-text` picks up any folder that has
one.

## The voice

The author's writing-voice handoff is **not in this repository** (it holds personal
writing samples). The author uploads it at the start of a writing session, and the skill
passes its path to the agent. Its rules come first: its core voice, everything it bans,
and its spelling notes apply to every file. Where it gives examples, the agent imitates
the examples.

## Who reads the text

- **High school students** (about ages 14 to 18), most of them new to logic gates, often on
  a Chromebook or a tablet, sometimes reading on a narrow screen.
- **Screen readers and the built-in narration read the text aloud.** Never rely on color or
  position alone ("the red light", "the gate on the left"): name parts by their labels
  (**A**, **B**, **Y**) and say what they do.
- **Teachers** read the teacher guide (`_teacher/en-US/guide.md`). It is the one file
  written for adults: practical, with pacing and classroom advice.

## What each file is for

| File                                      | What it does                                                                                                                                                                                                        |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lesson.md`                               | `# Lesson title`, then **one sentence** for the lesson list.                                                                                                                                                        |
| explain step                              | Introduces an idea next to an example circuit the student can try but not edit. Define each new term before using it.                                                                                               |
| guided step                               | A build task with locked switches and lights and a short parts list. Say exactly what to build, using the labels in the circuit.                                                                                    |
| challenge step                            | Less help. Some are predict-first (values stay hidden until **Check**): say so, and ask the student to work out every row first.                                                                                    |
| predict step                              | The student fills in the truth table before seeing the values. A challenge-level one moves to a new circuit after a miss.                                                                                           |
| project step and briefs (`<brief-id>.md`) | Open tasks: the student picks a brief and writes part of the rule. Describe the situation, not the circuit.                                                                                                         |
| `practice-<id>.md`                        | A short extra step on one idea, offered after a matching mistake. Name the idea; don't scold.                                                                                                                       |
| `walkthrough.md`                          | A title, a short introduction, then after `<!-- frames -->` one caption per frame, saying **why** the circuit does what it does.                                                                                    |
| test-outs (`test-out-1`, `test-out-2`)    | The unit's challenges again, with **no hints**. Reuse the approved wording of the original step, framed as "show what you already know".                                                                            |
| `_shared/unit-N.md`                       | A unit's title and one-line summary.                                                                                                                                                                                |
| `_shared/gate-<TYPE>.md`                  | The gate reminder card: the gate's rule in plain words (its truth table is drawn by the app).                                                                                                                       |
| `_shared/misconception-<id>.md`           | Feedback for a recognized mistake. The title is the message students see; the hint is a question that points at the difference.                                                                                     |
| `_shared/nudge-*.md`, `predict-reveal.md` | Short nudges (try every row, ask for a hint) and the prompt after a missed guided prediction.                                                                                                                       |
| `_shared/page-*.md`                       | The About, Privacy and For teachers pages, read by adults (teachers, school IT). Say only what the draft bullets state: the privacy page's facts were checked against the code, so add no promise that isn't there. |

## Format rules

These are checked by `npm run lessons:review` (and `npm test` once a file is in place):

- The first line is `# Title`. Nothing goes before it (the `<!-- draft -->` line goes).
- Keep `<!-- hints -->` where the draft has it, with at least one hint, and add none where
  it has none (test-outs and explain steps have no hints). A different number of hints is
  allowed, but say why in the notes.
- **Hints never give the whole answer.** They remind the student of the idea and point at
  where to look. On build steps, two more hints are worked out from the student's own
  circuit by the app, after the written ones. Project briefs get none of those, so a
  brief's written hints are all the help there is. No hint starts with "Show me how".
- A walkthrough keeps exactly one caption per frame, in order.
- Keep `{placeholders}` such as `{output}`, `{tried}` or `{total}` exactly as they are.
- Every picture needs a description: `![what it shows](picture.png)`.
- Markdown is fine: **bold** for labels and key words, short lists, small tables.

## Getting the facts right

- Read the lesson's `index.ts` before writing. Labels, the task, the parts allowed and the
  expected outputs must match it exactly. Work out truth tables from the circuit; never
  guess a row.
- Use the words the app shows: **Check**, **Check my predictions**, **Try another circuit**,
  **Show a hint**, **Start over**, **Continue**, **Next step**, **Gate reminder**,
  **Truth table**, **Walkthrough**, **View and edit connections**, **Circuit as text**.
- Keep each term the same from lesson to lesson (read the approved text of earlier
  lessons). A term is defined the first time it appears in the course.
- Keep the teaching in the draft: the draft bullets list what each step must cover, and
  `docs/curriculum-outline.md` says why. Change the wording, not the lesson.
- Never put the teacher code, or any full answer, in lesson text. Full answers are only in
  the teacher view's answer key.

## Decisions from review

General rules the author set while proofreading. They apply to every file from then on.
(A preference about the author's personal voice belongs in their handoff instead.)

- **"Tap" covers a click too.** Say "tap" for both touch and mouse. The editor tour says
  once that a click works the same way, so later lessons don't write "tap or click".
- **Keyboard steps get their own paragraph.** Put them in one short paragraph that starts
  with **With a keyboard:**, after the touch and mouse steps, so other students can skip it.
- **Ctrl shortcuts only.** Give the Windows and Chromebook keys (Ctrl+Z, Ctrl+Shift+Z) and
  leave out the Mac Cmd versions, to keep the text short.
- **Stay on the step's idea.** Leave out asides the step doesn't need: history and people,
  other notations or programming, and app features the step doesn't use. If the outline
  mentions one, put it in the notes instead of the text.
