# Curriculum outline (scaffolded lesson plan)

> **Status:** Units 1 and 2 are built, with final lesson text approved by the author
> (December 2026). The order was confirmed with the author (`PROJECT_PLAN.md` §5). This
> page describes the lessons as built. Each lesson's text is in
> `src/lessons/content/<lesson>/en-US/`; the teacher guide (`_teacher/en-US/guide.md`)
> adds where students get stuck and which mistakes each step recognizes.

## Built lessons and their step ids

Step ids name the text files and key saved progress, so they never change once released.

| Lesson                        | Folder             | Steps (kind)                                                                                                                            |
| ----------------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| 0 Editor tour (optional)      | `editor-tour`      | `the-editor` (explain), `add-and-connect`, `fix-it` (guided)                                                                            |
| Unit 1 test-out               | `test-out-1`       | `and-not`, `exactly-one` (challenge), `predict-table` (predict challenge)                                                               |
| 1 Signals                     | `signals`          | `on-and-off`, `unknown-x` (explain), `label-and-wire` (guided), `fan-out` (challenge)                                                   |
| 2 NOT and AND                 | `not-and`          | `what-is-a-gate` (explain), `build-not` (guided), `meet-and` (explain), `build-and` (guided), `challenge`                               |
| 3 OR and XOR                  | `or-xor`           | `meet-or` (explain), `build-or` (guided), `exclusive-or` (explain), `build-xor`, `table-to-circuit` (guided), `exactly-one` (challenge) |
| 4 From circuit to truth table | `circuit-to-table` | `count-the-rows` (explain), `predict-two`, `find-the-row` (predict), `challenge` (predict challenge)                                    |
| Unit 1 project                | `unit-1-project`   | `brief` (explain), `build` (project: briefs `door-alarm`, `voting`)                                                                     |
| Unit 2 test-out               | `test-out-2`       | `neither`, `three-rules`, `any-table` (challenge)                                                                                       |
| 5 NAND and NOR                | `nand-nor`         | `not-both` (explain), `build-not-both`, `nand-not`, `nand-and-or` (guided), `neither` (challenge)                                       |
| 6 XNOR, if … then             | `xnor-if-then`     | `match`, `if-then` (explain), `build-if-then`, `two-rules` (guided), `three-rules` (challenge)                                          |
| 7 From truth table to circuit | `table-to-circuit` | `one-row-at-a-time` (explain), `by-itself`, `two-rows` (guided), `any-table` (challenge)                                                |
| 8 Adders                      | `adders`           | `adding-bits` (explain), `half-adder`, `full-adder` (guided), `two-bit-adder` (challenge)                                               |
| Unit 2 project                | `unit-2-project`   | `brief` (explain), `build` (project: brief `digits`)                                                                                    |

## How every lesson is built

Each lesson goes **explain → guided build → challenge**, following the direct
instruction → guided construction → open construction sequence from the course.

- **Explain:** short text, most of them next to an example circuit the student can try
  but not change.
- **Guided:** locked switches and lights, a short parts list, and written hints shown one
  at a time, followed by two hints worked out from the student's own circuit. No hint
  gives the whole answer.
- **Challenge:** less help. Every challenge in Lessons 1 to 8 is **predict-first**: the
  circuit's values and truth table stay hidden until the first Check. (Lesson 4's
  challenge is a prediction, which moves to a new circuit after a miss.)
- **Feedback:** a failed check gives one wrong row as an example, with a button that sets
  the switches to it. When the wrong rows match a recognized mistake (the _misconception
  signature_, the pattern of wrong rows), the check names it and asks a question about it.
  Pressing Check before trying every row (on tables of up to 8 rows) suggests trying the
  rest first.
- **Practice steps:** after a recognized mistake (or 3 failed checks), a short practice
  step on just that idea is offered. Built: `or-xor` `both-on` (OR or XOR?), `nand-nor`
  `neither-on` (not both, or exactly one?), `xnor-if-then` `false-if` (AND or "if A then
  B"?) and `both-off` (AND or XNOR?), `table-to-circuit` `alone` (A by itself).
- **Walkthroughs:** one per lesson (1–8), a locked circuit stepped through frame by frame
  with captions that explain why. Offered on explain steps and after a failed check, from
  the step that teaches its idea onward.
- **Gate reminder:** from Lesson 2 on, a card for each gate taught so far.
- **Habits in every lesson** (from Herman et al., ICER '08): check **every** row, starting
  with all zeros; re-read the rule and check each row before pressing Check.
- **Test-outs:** `test-out-1` and `test-out-2`, three challenges each from the unit, with
  no hints, practice steps or walkthroughs. Passing one counts the unit's lessons as done
  and opens its project.

Standards: IB CS A1.2.3 (purpose and use of logic gates), A1.2.4 (truth tables), A1.2.5
(logic diagrams); CSTA 3B-CS-02. AP CSP Topic 3.5 covers Boolean expressions only, so no
lesson is matched to it.

---

## Unit 1: Gates and truth tables

### Lesson 0: Editor tour (optional)

- Explain: the canvas, the Parts list and the Truth table. A mouse click works wherever a
  lesson says "tap". A link skips the tour and starts Lesson 1.
- Guided: from an empty canvas, add a switch and a light and wire them (tap a pin, then a
  pin).
- Guided: delete a NOT gate from a circuit and rewire it, with Undo and Redo for slips.
- No challenge and no walkthrough. Always open, shown as Lesson 0, never required.

### Unit 1 test-out: Already know Unit 1?

- Lesson 2's challenge, Lesson 3's challenge, then a prediction challenge on circuits of
  its own (no truth table it can show matches one from Lesson 4's challenge).
- Open from the start. Standards: A1.2.3, A1.2.4, A1.2.5.

### Lesson 1: Signals – on/off, 0/1

- Explain: a signal is on (1) or off (0); switches are inputs, lights are outputs.
- Explain: **unknown means "not connected"**: a wire with no signal is dashed, and a light
  with no wire shows "?".
- Guided: relabel two lights and wire each one to a switch (labels must match exactly).
- Challenge (predict-first): one switch, two lights (fan-out: one output pin feeds two
  wires).
- Walkthrough: _How signals travel_. Standards: A1.2.3.

### Lesson 2: NOT and AND

- Explain: a logic gate follows a rule; NOT gives the opposite of its input.
- Guided: build NOT (locked A and Y; parts: NOT).
- Explain: AND gives 1 only when **all** its inputs are 1; 2 inputs give 4 rows.
- Guided: build AND, testing every row, starting with both switches off.
- Challenge (predict-first): "Y on when A is on and B is **off**" → A AND (NOT B).
- Walkthrough: _How AND decides_. Standards: A1.2.3, A1.2.4.

### Lesson 3: OR and XOR

- Explain: OR gives 1 when **at least one** input is 1.
- Explain: XOR, **exactly one**; everyday "or" often means one or the other, not both.
  OR and XOR differ only in the row where both inputs are 1.
- Guided: build OR; build XOR (the parts list has OR too).
- Guided: build `(A AND B) OR C` from its truth table, the first circuit with three
  switches.
- Challenge (predict-first): "exactly one" with only AND, OR and NOT (signature: OR for
  XOR, wrong on 1,1).
- Practice: _OR or XOR? Predict both lights_. Walkthrough: _OR or XOR?_. Standards:
  A1.2.4, A1.2.5.

### Lesson 4: From circuit to truth table

- Explain: each switch doubles the number of rows (n inputs → 2ⁿ rows); list rows in
  counting order so none is missed.
- Predict: fill in a locked circuit's truth table before it shows its values; wrong rows
  are marked.
- Predict: find the row where a circuit's light is on.
- Challenge (predict): every row must be right. A miss moves to another circuit, and the
  circuits come back with their switch labels in another order once all are used.
- Walkthrough: _Working out a truth table_. Standards: A1.2.4.

### Unit 1 project: Design a circuit

- Pick one: **door alarm** (switches D, R and push button P, light L; the student decides
  whether the panic button works while the alarm isn't set) or **voting machine** (three
  judges A, B, C and light Y; the brief fixes only 0 and 3 yes votes).
- The student fills in the open rows of **Your rule**, then builds it from AND, OR, NOT
  and XOR.
- Automatic checklist (the grader): the rule keeps the brief's rows and uses every input;
  the circuit follows the rule in every row; every output depends on every input; at
  least 2 gates.
- Hidden teacher rubric: design explanation, clear labels, tidy layout, tested all rows.
- Standards: CSTA 3B-CS-02.

---

## Unit 2: Building with gates

### Unit 2 test-out: Already know Unit 2?

- The challenges of Lessons 5, 6 and 7. None is about adding, though passing counts
  Lesson 8 as done too.
- Opens when Lesson 4 is done or the Unit 1 test-out is passed. Standards: A1.2.3,
  A1.2.4, A1.2.5.

### Lesson 5: NAND and NOR

- Explain: NAND is "**not both**" and NOR is "neither". **"Not both" ≠ "exactly one"**:
  NAND and XOR differ only when both inputs are 0.
- Guided: build "not both" from the Unit 1 gates (signature: XOR for "not both", wrong on
  0,0).
- Guided ("only NAND"): build NOT from NAND, then AND and OR (two lights).
- Challenge (predict-first): "neither", with only NAND.
- Practice: _Not both, or exactly one? Predict both lights_. Walkthrough: _Not both, or
  exactly one?_. Standards: A1.2.3, A1.2.4.

### Lesson 6: XNOR, "if … then" and rules in words

- Explain: XNOR is 1 when the inputs **match**. It is not AND.
- Explain: **"if A then B"** is broken only when A is on and B is off, so a false "if"
  never breaks the rule. Logic "if" is a rule, not cause and effect.
- Guided: build "if A then B" (signature: AND for "if … then", wrong on 0,0 and 0,1).
- Guided: two rules about getting to school. Method: **a small circuit for each rule,
  joined with AND**.
- Challenge (predict-first): three rules about friends' plans for a day at the lake. The
  check names the rule a mistake is in.
- Practice: _AND or "if A then B"?_ and _AND or XNOR?_ (predict both lights).
  Walkthrough: _When is "if A then B" broken?_. Standards: A1.2.3, A1.2.4, A1.2.5.

### Lesson 7: From truth table to circuit

- Explain: sum of products. An AND gate for each row where the output is 1, with a NOT on
  each switch that's 0 in that row, and OR to join the rows, so **"by itself" and
  "without" need NOTs**. Boolean expressions, and the textbook notation
  (`NOT A` = `Ā`, `A·B`, `A + B`).
- Guided: one row of three switches ("B by itself"); then two rows (XNOR's table;
  signature: AND for "match"). Every step shows the table to build.
- Challenge (predict-first): build a circuit for any 3-input table.
- Practice: _A by itself_ (a small build). Walkthrough: _One row, by itself_. Standards:
  A1.2.4, A1.2.5.

### Lesson 8: Useful circuits – adding numbers

- Explain: numbers in binary (place values), and adding two bits: a sum bit S and a carry
  bit C.
- Guided: half adder, S and C, whose columns are XOR's and AND's rules (sum lights green,
  carry lights red).
- Guided: full adder from two half adders and one more gate (carry in Cin is a switch).
- Challenge (predict-first): 2-bit adder, 16 rows, with columns read biggest place first
  (A1 A0, B1 B0, S2 S1 S0).
- Walkthrough: _Numbers in binary_. Standards: A1.2.3, A1.2.5, CSTA 3B-CS-02.

### Unit 2 project: Number display

- One brief, `digits` (**Show 0, 1, 2, 3**): switches A and B set a number in binary, and
  seven-segment display D shows it. The rule is fixed, a column for each segment D.a to
  D.g; all seven gates are allowed.
- Automatic checklist: the circuit follows the rule in every row.
- Hidden teacher rubric: as Unit 1, plus reuse of earlier circuits.
- A second brief (a 2-bit adder shown on the display) was planned but not built.
- Standards: CSTA 3B-CS-02.

---

## Stretch (Phase 4): dropped

The author dropped the stretch work in December 2026, so Lesson 9 will not be built in
this course. The outline stays here for later work.

### Lesson 9: Memory – latches and clocks (dropped)

- Explain: a loop can **remember**: the SR latch.
- Guided: build an SR latch from two NOR gates; set and reset it.
- Explain: a clock; the D latch stores a bit when the clock is on.
- Challenge: store one bit.
- Needs: clock part, sequential checks (input sequences, not just truth tables), and the
  simulator's settling strategy (see `PROJECT_PLAN.md` §3.5).
