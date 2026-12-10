# AND: all inputs must be on

An **AND gate** has two input pins and one output pin, and its rule is that the output is **1** only when **all** of its inputs are 1. With two inputs, "all" means both, so if either input is 0, the output is 0.

A lot of cars with a start button work this way: the engine only starts if you press the button **and** have your foot on the brake, and doing just one of the two does nothing.

In the example, switches **A** and **B** are each wired to one of the AND gate's inputs, and the gate's output is wired to light **Y**. Try it: set the switches every way they can go, starting with both off, and watch **Y**.

Each switch can be 0 or 1, so two switches can be set 2 × 2 = **4** ways, and the **Truth table** has a row for each. A **✓** appears next to a row once you've tried it, either with the switches or by tapping the row, and the count next to the **Truth table** heading, such as **tried 2 of 4**, keeps track. The row with both switches off is marked from the start, since that's how the switches begin.

Here's what you should find, writing the gate's output as **A AND B**:

| A   | B   | A AND B |
| --- | --- | ------- |
| 0   | 0   | 0       |
| 0   | 1   | 0       |
| 1   | 0   | 0       |
| 1   | 1   | 1       |

Only one of the four rows lights **Y**, the one where A and B are both 1.

**With a keyboard:** Tab to a row of the **Truth table** and press Enter to try it.
