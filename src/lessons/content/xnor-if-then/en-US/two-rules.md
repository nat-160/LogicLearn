# Two rules at once

Rules for real situations are usually written in words, and there are often a few of them that all have to be kept at once. You've done this once already: Unit 1's "exactly one, without XOR" challenge was two rules at the same time, "at least one" and "not both". This step and the next one do the same with rules from a story.

A high school has two rules about getting to school, and each switch stands for one fact about a student:

- **A** is on if the student rides the school bus.
- **B** is on if they have a bus pass.
- **C** is on if they have a parking permit.

The rules are:

- **Rule 1:** if a student rides the bus, then they have a bus pass. That's **if A then B**.
- **Rule 2:** a student can't have both a bus pass and a parking permit, since a permit is for students who drive themselves. That's **not both B and C**.

**Your task:** make light **Y** turn on for a student who keeps both rules, and stay off for one who breaks either of them.

The way to do it is one rule at a time. Build a small circuit for each rule on its own, whose output is 1 in the rows that keep that rule, and check it before you go on: in each row, the wire leaving it should be thick when the rule is kept and thin when it's broken. Then join the two rules with an **AND** gate, since **Y** should be on only when rule 1 is kept and rule 2 is kept as well. Working out every rule at once in your head is where mistakes creep in, so keep the rules apart until that last gate.

The **Parts** list has every gate you know this time, and you won't need all of them. With three switches, the **Truth table** has 8 rows, so test them all against **Y wanted**, starting with all three switches off, until the count says **tried 8 of 8**. If **Check** finds a mix-up inside one rule, such as an "if" built as AND, its message starts with that rule's number.

**With a keyboard:** add gates from the **Parts** list with Enter, and make the wires in **View and edit connections**. To wire one switch to two gates, choose it under **From output** once for each wire. **Circuit as text** lists each gate's output, so you can check each rule's circuit on its own there. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- Rule 1 is the rule you built in the last step, with the same two switches. Rule 2 is "not both": which gate has that as its rule?
- **B** is in both rules, so it has to reach both rules' circuits. One output pin can feed as many input pins as you need, with a wire of its own for each.
