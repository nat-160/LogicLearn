# Not both, or exactly one? Predict both lights

NAND and XOR give the same answer in three rows out of four, and this practice is about the row where they don't. The circuit has both gates on the same two switches: **A** and **B** each go into a NAND gate, whose output goes to light **X**, and into an XOR gate, whose output goes to light **Y**. (**X** is just this light's label, and doesn't mean unknown here.)

**Your task:** in **Your predictions**, choose 0 or 1 for **X** and for **Y** in each of the four rows, then press **Check my predictions**. Until you check, both lights show **?** and every wire is drawn the same, but you can still flip the switches to move the highlighted row.

Work out each light from its own gate's rule, "not both" for **X** and "exactly one" for **Y**. When you check, the real values appear next to yours with any wrong row marked, and then you can go back to the step you came from. If a row does come out wrong, you'll also be offered this lesson's walkthrough, which takes a NAND gate through the same four rows and compares it with XOR in each one.

**With a keyboard:** Tab from cell to cell in **Your predictions**, and use the arrow keys to switch a cell between 0 and 1.

<!-- hints -->

- Take one light at a time. For **X**, ask whether the two switches are both on, since NAND gives 1 unless they are. For **Y**, ask whether exactly one switch is on.
- In the row where **A** and **B** are both 0, are the switches both on? Is exactly one of them on?
