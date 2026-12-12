# Challenge: neither, with only NAND

**Your task:** using only NAND gates, make light **Y** turn on only when **neither** switch **A** nor switch **B** is on. That's NOR's rule from the start of this lesson, but there's no NOR gate in the **Parts** list, so it has to come out of NANDs.

This challenge is **predict-first**. Until you press **Check**, the switches are the only values you can see: light **Y** shows **?** whether it's wired or not, and every wire is drawn the same. The **Truth table** stays hidden as well.

So before you build, decide what **Y** should be in each of the four rows, starting with both switches off. Once it's built, take each row through your circuit one NAND gate at a time, and since that's a lot to keep track of, write each gate's output down as you go. Only then press **Check**. After your first **Check**, the values and the **Truth table** appear whether the circuit is right or not, so you can see which rows still need work.

**With a keyboard:** add NAND gates from the **Parts** list with Enter, and make the wires in **View and edit connections**, the same way as in the last two steps.

<!-- hints -->

- "Neither" is the opposite of "at least one", so **Y** should be the opposite of **A OR B** in every row.
- You built **A OR B** out of NAND gates in the last step, and a NOT out of a single NAND gate in the step before that.
