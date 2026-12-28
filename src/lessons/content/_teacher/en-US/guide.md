# Teacher guide

## What LogicLearn is

LogicLearn is a logic-circuit editor that runs in the browser, with a course of short lessons for high school students. Students build circuits from switches, gates and lights, and test them row by row against a truth table before they press **Check** to find out whether every row is right. The course has two units, and each one ends with a project:

- **Unit 1: Gates and truth tables** covers signals, the NOT, AND, OR and XOR gates, and working out a circuit's truth table. In its project, students decide part of a circuit's rule themselves before they build it.
- **Unit 2: Building with gates** covers NAND, NOR and XNOR, rules written in words, building a circuit for any truth table, and adding binary numbers. Its project drives a seven-segment number display.

Alongside the lessons there's an optional **editor tour**, a **test-out** for each unit for students who already know it, and a **sandbox** where students can build anything they like.

There are no accounts. Each student's progress is kept in their own browser and LogicLearn doesn't send it anywhere, which also means you can't see it from your own computer (see **Checking progress**). The only thing LogicLearn ever sends out is what it reads aloud, when it uses an online voice: the step's text, and any hints and check results showing on it, which describe the student's circuit but never name the student (see **Accessibility**).

Students can work with a mouse or a touch screen, or with the keyboard alone, and the lessons say **tap** for a tap and a mouse click alike. The layout is made for Chromebook screens and for tablets held sideways. LogicLearn is tested on the current desktop versions of Chrome, Edge, Firefox and Safari, and with touch on a tablet-sized screen.

## Getting started

Before your first lesson:

1. **Open LogicLearn on a student device, on the school network.** It's hosted on GitHub Pages, which a school web filter may block, so it's worth checking before class. Use its https:// address, since everything that uses a code, the teacher view included, only works on a secure page.
2. **Open the teacher view.** Follow the **For teachers** link at the bottom of the home page, or go to LogicLearn's main address with `#/teacher` on the end, and enter the teacher code that came with LogicLearn. The teacher view stays open in that browser until you press **Leave teacher view**, so press it before a student uses the device.
3. **Try a lesson yourself.** A lesson's unlock code opens it in your browser without the lessons before it (see **Unlock codes**), and the **Answer key** shows what each step asks for.

With students:

- On the home page, students start with **Start Lesson 1: Signals: on/off, 0/1**. After that, the same button says **Continue** and takes them back to where they left off. Students who are new to the editor can take the tour first, from **New here? Take the editor tour**. It shows as Lesson 0 and is never required.
- Lessons open in order: a lesson opens once the one before it is finished, and the steps inside a lesson open in order too. A lesson a student has started stays open.
- The Unit 1 test-out is open from the start, and the Unit 2 test-out opens once Lesson 4 is done.
- **Nothing takes students to a project.** A unit's project opens when the unit's last lesson is done, and it never holds up the next unit, but **Continue** on the home page and the **Next** button at the end of a lesson only ever lead to lessons. The page at the end of a unit's last lesson does say that the project is open, though you may want to tell students when you'd like it done.

## How a lesson works

Each lesson is a short run of steps, and every step is one of these kinds:

- **Explain** steps introduce an idea, most of them next to an example circuit that students can try but not change.
- **Guided** steps are building tasks. The switches and lights are usually already placed and can't be deleted, the **Parts** list is short, and the step is done when **Check** finds every row of the truth table right. (The tour's second step starts with an empty canvas, and in Lesson 1's _Label and wire_ the lights can be relabelled.)
- **Predict** steps, in Lesson 4, have students fill in a circuit's truth table before the circuit shows its values.
- **Challenge** steps end each lesson with less help. In Lessons 1 to 8 the challenge is **predict-first**: its values stay hidden until **Check**, so students have to work out every row on paper before they see any. After the first **Check** the values show as usual, and **Start over** hides them again until the next **Check**, unless the step is already done. (Lesson 4's challenge is a prediction, which moves to a new circuit after a miss.)

Each unit's project is a different kind of step again, with a checklist in place of a single check (see **Projects and rubrics**).

A student's circuit is saved on each step as they work. **Start over** puts back the step's starting circuit, and **Undo** brings their work back if they didn't mean it.

## Pacing

| Period             | Suggested pace                                                  |
| ------------------ | --------------------------------------------------------------- |
| 45 minutes         | One lesson per period, and the unit project over two periods.   |
| 50 minutes         | One lesson per period, with time to discuss the challenge.      |
| 90 minutes (block) | Two lessons per block, or one lesson and half the unit project. |

- **Lesson 6 (XNOR, "if … then" and rules in words) is the hardest**, so allow extra time. Students tend to read "if A then B" as AND, and the last two steps turn several rules from a story into one circuit.
- **Lesson 8 ends with the largest truth table in the course**, 16 rows, which students work out on paper before they press **Check**.
- **The challenge at the end of each lesson** is a good moment to ask students to explain their reasoning, since its values stay hidden until **Check** and they have to work out each row themselves.
- If most of the class hasn't used the editor before, you may want to go through the editor tour together at the start of Lesson 1.

## Help built into the lessons

Most of the help is there when a student asks for it, and some of it shows up after a check that fails.

### Before a check

If a student presses **Check** before trying every row, a note comes up first, such as "You have tried 2 of 4 rows." It has a button that sets the switches to a row they haven't tried, and a **Check anyway** button. The note comes up once for each version of a circuit, and only on tables of up to 8 rows, while the values are showing, no light shows **?** and the switches have the task's labels.

### After a failed check

A failed check says **Not yet.** with the number of wrong rows, marks them in the **Truth table**, and writes one of them out: "For example, with A = 1, B = 0, your circuit gives Y = 0, but the task wants Y = 1." A **Set the switches to this row** button sets up that row, so the student can follow the signal through their circuit.

### Recognized mistakes

When the wrong rows match a mistake the app knows, the check also names it, and asks a question that points at the rows where it shows. The first four below are swaps that research on students' logic mistakes found: a harder rule built as an easier one that agrees with it in all but one or two rows, then tested only in the rows where the two agree.

| The message says, in short                                        | Where it can come up             |
| ----------------------------------------------------------------- | -------------------------------- |
| The circuit acts like OR, but the rule is "exactly one"           | Lessons 3 and 8, Unit 1 test-out |
| The circuit acts like XOR, but the rule is "not both"             | Lessons 5 and 6                  |
| The circuit acts like AND, but the rule is "the inputs match"     | Lesson 7                         |
| The circuit acts like AND, but a false "if" never breaks the rule | Lesson 6, Unit 2 test-out        |
| The only wrong row is the one with every switch at 0              | Any build step                   |
| A light is the opposite of what the task wants in every row       | Any build step                   |
| A light never changes when a switch changes, though it should     | Any build step                   |

The first four are recognized on tasks with two switches, and inside one rule of a word problem. In a word problem (Lesson 6) the message starts with the rule it's in, as in "Rule 1:", and on a step with several lights it can start with the light, as in "Output S:". In a test-out the mistake is named without its question.

### Hints

Every build step has a **Show a hint** button, which shows one hint at a time. The step's written hints come first and remind the student of the idea. Then come two that the app works out from the student's circuit as it is at that moment: **Look at your circuit** points at the part to look at, and **Try one row** follows one wrong row through the gates. None of them gives the whole circuit. After two failed checks with no hint shown, a note says **Stuck? A hint is ready.**

Predict steps and project briefs have written hints only, and explain steps and test-outs have none. In a predict-first challenge, the two worked-out hints only show while the values do, since they'd give values away.

### Practice steps

Lessons 3, 5, 6 and 7 have short practice steps, five in all, each on one idea. Four of them are predictions that set two rules side by side, such as OR next to XOR, and one is a small build. After a check finds the mistake a practice step is made for, or after three failed checks on a step that offers one, a note asks **Want a short practice on this first?** with a link such as **Practice: OR or XOR? Predict both lights**. Practice steps are optional and don't count toward finishing a lesson, and the progress report shows how many a student has finished.

### Walkthroughs

Each of Lessons 1 to 8 has a walkthrough: a locked circuit that the student steps through with **Next** and **Back**, with a caption on each frame that says why the circuit does what it does. It's offered on explain steps and after a failed check, as **Watch how it works**, from the step that teaches its idea onward. Test-outs don't offer it.

### The Gate reminder

From Lesson 2 on, the **Gate reminder** has a card for each gate taught so far, with its rule in words and its truth table. Since it's a reference card, the test-outs have it too: the Unit 1 test-out with the four Unit 1 gates, and the Unit 2 test-out with all seven.

## Projects and rubrics

Each unit ends with a project. It opens when the unit's last lesson is done (Lesson 4 or Lesson 8), or when the student passes the unit's test-out, and it never holds up the next unit.

In a project, **Check my project** gives a checklist where each line says **Done** or **Not yet**, and the project is finished when every line says **Done**. When the circuit gets a row wrong, one wrong row is written out with a **Set the switches to this row** button, as in the lessons. Each brief has three written hints, and that's all the help a project gives: there are no worked-out hints, recognized mistakes, practice steps or walkthrough.

### Unit 1 project: Design a circuit

Students choose one of two briefs in **Choose your project**. Each brief keeps its own work, so they can read both before they decide.

- **Door alarm.** Switch **D** is on while the door is open, **P** is a panic button (a push button, which sends 1 only while it's held down), switch **R** is on while the alarm is set, and light **L** is the alarm. The brief decides six of the eight rows, and the student decides whether the panic button works while the alarm isn't set, which is the two rows where **P** is 1 and **R** is 0.
- **Voting machine.** Three judges, **A**, **B** and **C**, vote yes or no with their switches, and light **Y** shows whether the act passes. The brief decides only two rows: with no yes votes the vote fails, and with three it passes. The student decides the other six, for example whether one yes is enough, whether it takes a majority or all three, or whether one judge has a veto.

Students fill in the open rows of **Your rule**, then build a circuit for it from AND, OR, NOT and XOR. The checklist has five lines:

1. Your rule keeps the cases the brief gives.
2. Your rule uses every input.
3. Your circuit follows your rule in every row.
4. Every output depends on every input.
5. Uses at least 2 gates.

When you grade it, these are worth knowing:

- **Any choice for the open rows can pass.** The checklist checks the circuit against the student's own rule, so students with different rules can all finish, and what sets them apart is their reasons (see **The hidden rubric**).
- **Line 1 always says Done**, since **Your rule** doesn't let students change the brief's rows. For the door alarm, line 2 always does too, as the brief's rows already depend on all three inputs. For the voting machine it can fail, for example with a rule where one judge's vote never changes the result.
- **The answer key's example** for each brief is one set of choices among many.

### Unit 2 project: Number display

There's one brief, **Show 0, 1, 2, 3**. Switches **A** and **B** set a number from 0 to 3 in binary, with **A** as the twos bit and **B** as the ones bit, and seven-segment display **D** has to show it. This time the rule is fixed: **The rule** comes filled in, with a column for each segment from **D.a** to **D.g**, so every display should look the same and only the circuits differ. Students can use all seven gates.

The checklist has one line, **Your circuit follows the rule in every row.** The brief points out that two segments have the same column, and that one gate can feed several segments. It also warns that one segment is on for every number, which is a small puzzle of its own since no part is always on.

### The hidden rubric

The checklist only shows that a circuit works. The course outline adds a rubric for your own grading, which students don't see.

**Unit 1 project:**

- **Design explanation.** The student can give a reason for each choice in their rule, such as whether the panic button works while the alarm isn't set, or what it takes for a vote to pass. Both briefs tell students to have a reason ready.
- **Clear labels.** Students can give each gate they add a label of up to 8 characters, in the panel that opens for a selected part. The brief's own switches and light keep their labels.
- **Tidy layout.** The circuit is easy to follow from the switches to the light.
- **Tested all rows.** The student tried every row before pressing **Check my project**. No report shows this, but the **Truth table** shows a count such as **tried 8 of 8**, so you can ask to see it.

**Unit 2 project:** the same as Unit 1, plus reuse of earlier circuits. Since the rule is fixed, the design explanation is about the circuit, such as how the student worked out each segment. Reuse is about building on what's already there: one signal or gate shared by several segments, and segments built from a gate whose rule the student recognized from the lessons.

## Test-outs

A test-out is an optional quiz for a student who already knows a unit. It's made of three challenges from the unit, which open in order, and a student passes by finishing all three.

- **Unit 1 test-out, "Already know Unit 1?"** It's open from the start. Its challenges are Lesson 2's _on, but not that one_ and Lesson 3's _exactly one, without XOR_, then a prediction challenge on circuits of its own, whose truth tables never match one that Lesson 4's challenge can show. Passing counts Lessons 1 to 4 as done.
- **Unit 2 test-out, "Already know Unit 2?"** It opens once Lesson 4 is done, or once the student passes the Unit 1 test-out. Its challenges are Lesson 5's _neither, with only NAND_, Lesson 6's _three rules_ and Lesson 7's _any table_. Passing counts Lessons 5 to 8 as done.

Test-outs have no hints of any kind, and a failed check offers neither a practice step nor a walkthrough. A recognized mistake is still named, without its question, and the **Gate reminder** has every gate up to the end of the unit. Students can press **Check** as often as they like, and as in the lessons' challenges, the values stay hidden until the first **Check** and show after it. The prediction challenge moves to a new circuit after a miss, as Lesson 4's does.

When a student passes:

- The unit's lessons count as done, so the lessons after them open, and so does the unit's project. In the lesson list and on the progress report, those lessons say **Tested out**, unless the student finished them anyway.
- The unit's project and the editor tour aren't counted as done.
- A test-out's challenges are separate from the lessons' steps, so passing doesn't mark any lesson step as done, and the lessons stay open to do later.
- The completion code lists the test-out, and leaves out the lessons it counts (see **Checking progress**).

**Passing the Unit 2 test-out counts Lesson 8 (adders) as done, though none of its challenges is about adding.** In the same way, the Unit 1 test-out has no challenge from Lesson 1, though its two build challenges need the wiring Lesson 1 teaches. If you want every student to learn about adders, you may want students who test out of Unit 2 to do Lesson 8 anyway: it's open to them, and the Unit 2 project's brief explains binary again for anyone who skipped it.

## Checking progress

There's no class dashboard, since each student's progress is only in their own browser. To see it, ask students for their progress report.

**The progress report.** On the **Lessons** page, under **Your progress**, students open **Print my progress report**. The report, **My progress report**, has:

- a name field, which is only for printing and isn't saved, and the date;
- every lesson, project and test-out, with its status (**Done**, **Tested out**, a count such as **2 of 5 steps**, or **Not started**) and the date of its last activity;
- the number of practice steps finished;
- the **Completion code**, such as LL-B3F9K2-X7MA.

Students print it, or save it as a PDF, with **Print or save as PDF**.

**Checking a code.** In the teacher view, type the code into **Check a completion code** and press **Check**. Capitals, spaces and dashes don't matter. A good code says "The code checks out", with the day it was made and a list of what's finished. A mistyped or changed one says "That code doesn't check out: it was mistyped or changed."

**What a code shows.** Only what's finished, meaning the lessons, projects and test-outs whose last step is done. A lesson that's partly done isn't in the list, and neither is a lesson counted through a test-out, so "Unit 1 test-out" in the list stands for Lessons 1 to 4. The report makes a new code each time it's opened, with that day's date in it. A code holds nothing about the student or their circuits, and neither the code nor the report shows how many hints or checks a student used. The progress file keeps those counts, but nothing in LogicLearn shows them to you.

**How far to trust a code.** A changed or mistyped code won't check out, so a student can't simply edit one. LogicLearn's source is public, though, so a determined student could make a code that does check out, and you may want to use the codes alongside what you see in class.

## Saving and moving progress

Students' work saves in their browser as they go: which steps are done, and the circuit on each step. Browsers can erase it, though: Safari after 7 days without a visit, and shared or guest-mode Chromebooks when the session ends. On shared devices, it's worth having students save a progress file at the end of each lesson.

- **Save my progress to a file**, on the **Lessons** page, downloads a file named like `logiclearn-progress-2026-12-14.json`. It holds each step's progress (whether it's done, how many checks and hints were used, the rows tried, the dates, prediction scores and any recognized mistakes), the circuit saved on each step (with a project's rule), the lessons opened with unlock codes, and choices such as a project's brief and a step's predictions. The app suggests keeping it somewhere safe, like a school drive.
- **Load progress from a file** brings it back, in the same browser or on another computer. Loading never undoes progress or replaces a circuit the browser already has. The one thing it can replace is a step's predictions, when the file's are further along.
- The file doesn't hold the accessibility settings or the sandbox's circuit, which has its own **Save file** button.

## Unlock codes

The teacher view's **Unlock codes** table has a code for every lesson, project and test-out. To let a student skip ahead, give them the code for the lesson they should start. On the **Lessons** page, that lesson says which lesson to finish first, such as **Finish Lesson 4 first**. The student opens **Have a code from your teacher?** under it, types the code, and presses the button, such as **Open Lesson 5**. A wrong code says "That code doesn't open this lesson. Check it with your teacher."

- **A code opens that one lesson.** The lessons after it open the usual way, once it's finished.
- **Each code is the same for every student, and it doesn't change**, so a student could pass a code on to a friend, and it stays the same from one year to the next.
- **An opened lesson stays open** in that browser, and it goes into the student's progress file.
- Codes are 6 characters long and leave out 0, 1, I and O, so they're easy to read out loud. Capitals and spaces don't matter when a student types one.

## The answer key

In the teacher view, the **Answer key** shows one lesson at a time: choose it under **Lesson**, then open a step to see its answer.

- **Build steps** show **The table to build**, and **A solution**: the circuit's parts and its wires listed in words, with a link that opens a copy of the circuit in the sandbox.
- **Predict steps** show each circuit in words, with its truth table.
- **Projects** show an example rule and circuit for each brief.
- **Practice steps** come after the lesson's steps. Explain steps have nothing to answer, so they aren't listed.

A solution is one circuit that passes, and students' circuits can look quite different and still pass, since **Check** only compares the rows. After a miss, the prediction challenges (Lesson 4's and the Unit 1 test-out's) move on to the next circuit, and once those are used up, they come back with the switch labels in another order. Those relabelled versions aren't in the key, so you'd work them out from the circuit.

The answer key prints from the browser's own print command. Its steps are folded, so open the ones you want on paper first. The sandbox links don't print.

Keep the teacher code to yourself, since the answer key is behind it, and press **Leave teacher view** on any device a student might use. The code keeps students out of the teacher view, but LogicLearn's source is public, so the answers could be found by someone set on looking for them.

## The sandbox

Students reach the sandbox from **Sandbox** at the top of every page, or **Open the sandbox** on the home page. It has all seven gates, and a gate there can have 2, 3 or 4 inputs (**Number of inputs**, in the panel for a selected gate), which the lessons never use. Its **Check** panel has six practice tasks to choose from, such as **Majority vote** and **Half adder**, with the same recognized mistakes as the lessons.

Sandbox work saves in the browser. The toolbar has **Save file** and **Open file** for files, and **Share**, which copies a link that opens a copy of the circuit. The circuit travels inside the link itself, so nothing is uploaded. The sandbox doesn't count toward any lesson, and it's handy for showing a circuit to the class or for students who finish early.

## Accessibility

Students open **⚙ Accessibility** at the top right of any page. Settings apply right away and are saved on that device, and until a student changes one, LogicLearn follows the device's own settings.

| Setting                     | What it does                                     |
| --------------------------- | ------------------------------------------------ |
| High contrast               | Stronger colours and thicker lines               |
| Dark mode                   | Light text on a dark background                  |
| Dyslexia-friendly font      | OpenDyslexic, with wider spacing                 |
| Read each lesson step aloud | Reads each step as it opens                      |
| Sound effects               | A chime when a lesson is finished (off at first) |
| Use my device's settings    | Forgets the choices above                        |

High contrast and dark mode work together, so there are four themes in all.

- **⤢ Maximize text**, at the top of the lesson text on every step, makes the text take most of the screen in slightly larger type, with the circuit and truth table in a column beside it. It stays on until the student presses **⤡ Normal size** or **Use my device's settings**. It isn't offered on narrow screens, where the text already spans the screen.
- Every step also has a **Read this step aloud** button, and the settings have a **Speaking speed** and a choice of **Voice**. Voices marked **(on this device)** run on the device. A voice marked **(online)** is used if a student picks it, or on a device with no voice of its own, where the browser's default voice may be an online one. An online voice sends what's read aloud to an online service: the step's text, and any hints and check results showing on it, which describe the student's circuit but never name the student. In a browser that can't read aloud, the settings suggest Select-to-speak on a Chromebook, or Read&Write for Google Chrome.
- Nothing depends on colour alone. A wire carrying 1 is thick and one carrying 0 is thin, an unknown value is dashed, and wrong rows say "wrong" as well as being marked.
- LogicLearn is built to the conventions that screen readers such as NVDA, VoiceOver and ChromeVox rely on: parts and wires have names, and check results and hints are read out as they appear.

**With a keyboard:** Tab moves through the page. Parts are added from the **Parts** list with Enter, and wires are made in **View and edit connections**, which also lists every wire with a **Remove** button. **Circuit as text** lists every part with its value. Enter on a row of the **Truth table** sets the switches to that row, and Ctrl+Z and Ctrl+Shift+Z undo and redo. A push button stays down while Space or Enter is held, and with a screen reader, one press holds it down and the next lets it go.

## Standards

The lessons are matched to the standards below. This guide is the only place in LogicLearn that lists them, lesson by lesson, in the two tables that follow.

- **IB Computer Science** (the syllabus first assessed in May 2027): A1.2.3, the purpose and use of logic gates; A1.2.4, truth tables; A1.2.5, logic diagrams.
- **CSTA 3B-CS-02** (2017 standards): "Illustrate ways computing systems implement logic, input, and output through hardware components."
- **AP Computer Science Principles** doesn't cover logic gates. Its Topic 3.5 covers Boolean expressions only, so no lesson is matched to it.

The IB codes come from third-party materials, and CSTA is revising its standards, so it's worth checking both against the current documents.

## Unit 1, lesson by lesson

| Lesson          | Walkthrough | Practice | Standards                 |
| --------------- | ----------- | -------- | ------------------------- |
| Editor tour     | None        | None     | None                      |
| Unit 1 test-out | None        | None     | IB A1.2.3, A1.2.4, A1.2.5 |
| Lesson 1        | From step 2 | None     | IB A1.2.3                 |
| Lesson 2        | From step 3 | None     | IB A1.2.3, A1.2.4         |
| Lesson 3        | From step 3 | 1        | IB A1.2.4, A1.2.5         |
| Lesson 4        | From step 1 | None     | IB A1.2.4                 |
| Unit 1 project  | None        | None     | CSTA 3B-CS-02             |

"From step 2" means the walkthrough is offered on step 2 and every step after it. The notes on where students get stuck come from the mistakes each step is built to catch, and from its hints.

### Editor tour

1. _Meet the editor_ (explain)
2. _Add parts and connect them_ (guided)
3. _Fix a mistake_ (guided)

The tour is optional and always open, and it shows as Lesson 0. Students meet the canvas and the **Truth table**, add a switch and a light and wire them together, then delete a NOT gate from a circuit and rewire it, with **Undo** and **Redo** to fix any slips. It's also where students are told that a mouse click works wherever a lesson says **tap**. The first step has a link to skip the tour and start Lesson 1.

**Where students get stuck:** the last step's check allows no gates at all, so a circuit with **A** wired straight to **Y** still fails if the NOT gate is left on the canvas.

**Recognized mistakes:** only the general ones. **Practice and walkthrough:** none.

### Unit 1 test-out: Already know Unit 1?

1. _Challenge: on, but not that one_ (challenge, from Lesson 2)
2. _Challenge: exactly one, without XOR_ (challenge, from Lesson 3)
3. _Challenge: predict every row_ (predict challenge, with circuits of its own)

See **Test-outs**.

### Lesson 1: Signals: on/off, 0/1

1. _On and off, 1 and 0_ (explain)
2. _Unknown: not connected_ (explain)
3. _Label and wire_ (guided)
4. _Challenge: one switch, two lights_ (challenge, predict-first)

Students learn that a signal is a 1 or a 0, with switches as inputs and lights as outputs, and that a light with no wire shows **?**, meaning unknown. They relabel two lights and wire each one to a switch, then wire one switch to two lights.

**Where students get stuck:** labels have to match exactly, capital letters and all, since **Check** finds lights by their labels, so a light still labelled **L1** doesn't count as **Y**. In the challenge, both lights show **?** until **Check**, wired or not, and students have to see that one output pin can feed two lights with a wire each, as a wire can't carry on from one light to the next.

**Recognized mistakes:** only the general ones. **Walkthrough:** _How signals travel_, from step 2.

### Lesson 2: NOT and AND

1. _What is a logic gate?_ (explain)
2. _Build it: NOT_ (guided)
3. _AND: all inputs must be on_ (explain)
4. _Build it: AND_ (guided)
5. _Challenge: on, but not that one_ (challenge, predict-first)

Students learn what a gate is, starting with NOT, which gives the opposite of its input. Then comes AND, which gives 1 only when all its inputs are 1, and they build a circuit for each gate, testing every row from all switches off. The challenge asks for a light that's on when **A** is on and **B** is off.

**Where students get stuck:** in _Build it: NOT_, wiring **A** straight to **Y** as in Lesson 1, so the signal skips the gate. In the challenge, "**B** is off" has to become a 1 before it's any use to an AND gate.

**Recognized mistakes:** only the general ones. **Walkthrough:** _How AND decides_, from step 3.

### Lesson 3: OR and XOR

1. _OR: at least one_ (explain)
2. _Build it: OR_ (guided)
3. _XOR: exactly one_ (explain)
4. _Build it: XOR_ (guided)
5. _From a table to a circuit_ (guided)
6. _Challenge: exactly one, without XOR_ (challenge, predict-first)

Students learn OR, "at least one", and XOR, "exactly one", and that the two differ only when both inputs are 1. In _From a table to a circuit_ they build **(A AND B) OR C**, their first circuit with three switches. The challenge asks for "exactly one" with only AND, OR and NOT gates, which means keeping two rules at once.

**Where students get stuck:** building OR where "exactly one" is wanted. It's wrong only in the row with both switches on, which is pretty easy to leave untested, and the **Parts** list in _Build it: XOR_ has OR in it too. In the challenge, each switch has to feed more than one gate.

**Recognized mistakes:** OR built for "exactly one", in _Build it: XOR_ and the challenge. **Practice:** _OR or XOR? Predict both lights_, offered on those two steps. **Walkthrough:** _OR or XOR?_, from step 3.

### Lesson 4: From circuit to truth table

1. _How many rows?_ (explain)
2. _Predict a truth table_ (predict)
3. _Find the row_ (predict)
4. _Challenge: predict every row_ (predict challenge)

Students learn that each switch doubles the number of rows, so 2 switches give 4 and 3 give 8, and how to list the rows in counting order so that none gets missed. Then they work out locked circuits row by row, a gate at a time, before the circuits show their values, so there's nothing to build in this lesson.

**Where students get stuck:** the two guided predictions are done once every row is filled in, right or not. Wrong rows are marked, with a box asking the student to work out why, so the challenge is the first prediction that has to be right. After a miss it moves to another circuit, and after its three circuits they come back with the switch labels in another order, so the same picture has a different truth table.

**Recognized mistakes:** none, since there's nothing to build. **Walkthrough:** _Working out a truth table_, from step 1, on a circuit that no step asks about.

### Unit 1 project: Design a circuit

1. _Your project_ (explain)
2. _Design and build_ (project, with the briefs _Door alarm_ and _Voting machine_)

See **Projects and rubrics**.

## Unit 2, lesson by lesson

| Lesson          | Walkthrough | Practice | Standards                        |
| --------------- | ----------- | -------- | -------------------------------- |
| Unit 2 test-out | None        | None     | IB A1.2.3, A1.2.4, A1.2.5        |
| Lesson 5        | From step 1 | 1        | IB A1.2.3, A1.2.4                |
| Lesson 6        | From step 2 | 2        | IB A1.2.3, A1.2.4, A1.2.5        |
| Lesson 7        | From step 1 | 1        | IB A1.2.4, A1.2.5                |
| Lesson 8        | From step 1 | None     | IB A1.2.3, A1.2.5, CSTA 3B-CS-02 |
| Unit 2 project  | None        | None     | CSTA 3B-CS-02                    |

### Unit 2 test-out: Already know Unit 2?

1. _Challenge: neither, with only NAND_ (challenge, from Lesson 5)
2. _Challenge: three rules_ (challenge, from Lesson 6)
3. _Challenge: any table_ (challenge, from Lesson 7)

See **Test-outs**, including the note on Lesson 8.

### Lesson 5: NAND and NOR

1. _NAND: not both_ (explain)
2. _Build it: not both_ (guided)
3. _NOT from NAND_ (guided)
4. _AND and OR from NAND_ (guided)
5. _Challenge: neither, with only NAND_ (challenge, predict-first)

Students learn NAND, "not both", and NOR, "neither". "Not both" also allows neither, so NAND and XOR differ in the row with both inputs at 0. They build "not both" from the Unit 1 gates, then use only NAND gates to build NOT, then AND and OR, and finally "neither".

**Where students get stuck:** in _Build it: not both_, building XOR, "exactly one", which is wrong only in the row with both switches off. In the NAND-only steps, the NOT made from a NAND gate in step 3 comes back in each step after it, and _AND and OR from NAND_ has two lights to get right in every row.

**Recognized mistakes:** XOR built for "not both", in _Build it: not both_. No mistake is recognized for NOR, so the NAND-only steps get the general messages. **Practice:** _Not both, or exactly one? Predict both lights_, offered on _Build it: not both_. **Walkthrough:** _Not both, or exactly one?_, from step 1.

### Lesson 6: XNOR, "if … then" and rules in words

1. _XNOR: the inputs match_ (explain)
2. _If … then_ (explain)
3. _Build it: if A then B_ (guided)
4. _Two rules at once_ (guided)
5. _Challenge: three rules_ (challenge, predict-first)

Students learn XNOR, which gives 1 when its inputs match, and that "if A then B" is broken only when **A** is on and **B** is off, so a false "if" never breaks the rule. They build "if A then B", then turn rules from a story into a circuit, with a small circuit for each rule joined with AND: two rules about getting to school, then three about friends' plans for a day at the lake.

**Where students get stuck:** this is the hardest lesson. Students tend to build "if A then B" as AND, which is wrong in the rows where **A** is 0. In the word problems, when a mistake is inside one rule, the check names the rule. No step before the challenge needs XNOR, and in the challenge only two of the eight plans keep all three rules. A misread rule 2 or rule 3 gives the same table there, so the check can't tell which rule it was, and says instead that the only wrong row is the one with every switch at 0.

**Recognized mistakes:** "if … then" built as AND, in _Build it: if A then B_ and in rule 1 of both word problems, and "not both" built as XOR, in rule 2 of _Two rules at once_. **Practice:** _AND or "if A then B"? Predict both lights_, offered on steps 3 to 5, and _AND or XNOR? Predict both lights_, offered on the challenge after the all-zeros message. **Walkthrough:** _When is "if A then B" broken?_, from step 2. The XNOR practice doesn't offer it, since it's about "if … then".

### Lesson 7: From truth table to circuit

1. _One row at a time_ (explain)
2. _Just one row_ (guided)
3. _Two rows_ (guided)
4. _Challenge: any table_ (challenge, predict-first)

Students learn a method that builds a circuit for any truth table: an AND gate for each row where the output is 1, with a NOT on each switch that's 0 in that row, and OR to join the rows. That's why "by itself" and "without" need a NOT. Every step shows the table to build, the challenge included, though the challenge hides the circuit's own values until **Check**.

**Where students get stuck:** leaving out a NOT, so the light comes on in its own row and in others as well. In _Two rows_, the wanted table is XNOR's, so a circuit with only the AND gate for the row where both switches are on gets the "inputs match" message.

**Recognized mistakes:** a light that ignores a switch, more than likely because of a missing NOT, in all three build steps, and AND built where the inputs should match, in _Two rows_. A circuit that's right except for a row it leaves out isn't reported as ignoring a switch. **Practice:** _A by itself_, a small build, offered on steps 2 to 4. **Walkthrough:** _One row, by itself_, from step 1.

### Lesson 8: Useful circuits: adding numbers

1. _Adding in binary_ (explain)
2. _Half adder_ (guided)
3. _Full adder_ (guided)
4. _Challenge: a 2-bit adder_ (challenge, predict-first)

Students learn how numbers are written and added in binary, then build a half adder, which gives a sum bit and a carry bit, a full adder from two half adders and one more gate, and a 2-bit adder. Sum lights are green and carry lights red, and their labels say which is which as well (**S**, **C** and **Cout**, and **S0** to **S2**). In the 2-bit adder **S2** is red, since it's the last carry, and in the full adder the carry in, **Cin**, is a switch.

**Where students get stuck:** the challenge has the largest truth table in the course. Its four switches give 16 rows, with three lights to get right in each, all worked out on paper before the first **Check**, and the note about trying every row doesn't appear for 16 rows. The columns read with the biggest place first (**A1 A0**, **B1 B0**, **S2 S1 S0**), the same as the numbers.

**Recognized mistakes:** in _Half adder_, **S** built with OR gets the "exactly one" message, starting with "Output S:". The full adder and the challenge have more than two switches, so they get the general messages. **Walkthrough:** _Numbers in binary_, from step 1, which shows binary numbers on two switches and two lights, with no gates.

### Unit 2 project: Number display

1. _Your project_ (explain)
2. _Build the display_ (project, with the brief _Show 0, 1, 2, 3_)

See **Projects and rubrics**.
