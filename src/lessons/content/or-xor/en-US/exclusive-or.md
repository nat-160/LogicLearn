# XOR: exactly one

With OR, both inputs on still counts. In everyday talk, though, "or" usually means one or the other and not both: if someone asks whether you want tea or coffee, they mean you get one of them, and asking for both would be a bit odd.

That everyday "or" has a gate of its own, the **XOR gate**. XOR is short for **exclusive or**, where "exclusive" means it leaves out the case where both inputs are on, so its rule is that the output is **1** when **exactly one** of its inputs is 1. With two inputs, that means one on and the other off.

On the canvas, the XOR gate looks like an OR gate with an extra curved line behind its back edge. In the example it's wired between switches **A** and **B** and light **Y**, the same way the OR gate was. Try all four rows, starting with both switches off, and watch what **Y** does in the row where both switches are on.

Here are the two gates' outputs side by side:

| A   | B   | A OR B | A XOR B |
| --- | --- | ------ | ------- |
| 0   | 0   | 0      | 0       |
| 0   | 1   | 1      | 1       |
| 1   | 0   | 1      | 1       |
| 1   | 1   | **1**  | **0**   |

They agree in three rows and disagree only when both inputs are 1. That makes them pretty easy to mix up, since a circuit with the wrong one still gets three rows right. So whenever a rule says "or", the row with both switches on is the one to test.

**With a keyboard:** Tab to a row of the **Truth table** and press Enter to try it.
