# Challenge: exactly one, without XOR

**Your task:** make light **Y** turn on when **exactly one** of switches **A** and **B** is on. That's XOR's rule, but there's no XOR gate in the **Parts** list this time, so you'll have to build it from AND, OR and NOT.

"Exactly one" is the same as two rules holding at once: **at least one** switch is on, **and** the switches are **not both** on. You can build each of those rules from the gates you have, and **Y** should be on only in the rows where both of them are true.

This challenge is **predict-first**, like the one in Lesson 2: **Y** shows **?** and the **Truth table** stays hidden until your first **Check**. So before you build, decide what **Y** should be in each of the four rows, starting with both switches off. Once it's built, take every row through your circuit one gate at a time, and be extra careful with the row where both switches are on, since that's where "exactly one" and "at least one" give different answers.

**With a keyboard:** add the gates from the **Parts** list with Enter, and make the wires in **View and edit connections**. Gates of the same kind are numbered, as in **AND gate 1** and **AND gate 2**, so you can tell them apart in the lists.

<!-- hints -->

- Take the two rules one at a time. "At least one is on" is a single gate from this lesson, and "not both" is the opposite of "both", so which two gates, one after the other, give you that?
- **Y** should be on only when both rules are true at the same time. Which gate gives a 1 only when every one of its inputs is 1?
- **A** and **B** each have to reach more than one gate. As in Lesson 1's challenge, one output pin can feed as many inputs as you need, with a wire of its own for each.
