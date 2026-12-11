# OR or XOR? Predict both lights

OR and XOR only disagree in one row out of four, and this practice is about finding it. The circuit has both gates on the same two switches: **A** and **B** each go into an OR gate, whose output goes to light **X**, and into an XOR gate, whose output goes to light **Y**. (**X** is just this light's label, and doesn't mean unknown here.)

**Your task:** in **Your predictions**, choose 0 or 1 for **X** and for **Y** in each of the four rows, then press **Check my predictions**. Until you check, both lights show **?** and every wire is drawn the same, but you can still flip the switches to move the highlighted row.

Work out each light on its own, using its gate's rule. When you check, the real values appear next to yours, with any wrong row marked, and then you can go back to the step you came from.

**With a keyboard:** Tab from cell to cell in **Your predictions**, and use the arrow keys to switch a cell between 0 and 1.

<!-- hints -->

- Take one light at a time. For **X**, ask whether at least one switch is on, and for **Y**, ask whether exactly one is.
- In the row where **A** and **B** are both 1, is that at least one switch on? Is it exactly one?
