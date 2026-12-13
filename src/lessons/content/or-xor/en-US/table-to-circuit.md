# From a table to a circuit

This step has three switches, **A**, **B** and **C**. Each one can be 0 or 1, so together they can be set 2 × 2 × 2 = **8** ways, and the **Truth table** has a row for each. The **Y wanted** column is already filled in, so the table tells you what light **Y** should do in all eight rows before you've added a single part.

**Your task:** make **Y** match **Y wanted** in every row. In words, **Y** is on when **A** and **B** are both on, or when **C** is on. Written with gate names, that's **(A AND B) OR C**, and the brackets work the same way as in math: the part inside them is worked out first.

So build it in two parts. First make **A AND B** with one gate, then use a second gate to combine that result with **C**. A gate's output can go into another gate's input, the same as in Lesson 2's challenge, where one gate fed the next.

To test a row, follow it through the circuit one gate at a time: work out what the AND gate gives, then what the OR gate gives with that and **C**, and compare it with **Y wanted**. Tap through all eight rows before you press **Check**, until the count says **tried 8 of 8**.

**With a keyboard:** add the gates from the **Parts** list with Enter, and make the wires in **View and edit connections**, where a gate's output is listed with its number, such as **AND gate 1, output**. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- Start with the part in brackets. Once a gate gives **A AND B**, its result still has to meet **C** before it reaches **Y**, so where should that gate's output wire go?
- The OR gate has two input pins. One of them gets the first gate's output, so what goes into the other one?
- **Y wanted** is 1 in every row where **C** is 1, and in one more row as well. Which row is that, and does your **Y** light up there?
