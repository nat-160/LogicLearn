# AND or XNOR? Predict both lights

XNOR's rule, "the inputs match", gives a 1 when both inputs are on, the same as AND, and the two gates agree in three rows out of four. This practice is about the row where they don't. The circuit has both gates on the same two switches: **A** and **B** each go into an AND gate, whose output goes to light **X**, and into an XNOR gate, whose output goes to light **Y**. (**X** is just this light's label, and doesn't mean unknown here.)

**Your task:** in **Your predictions**, choose 0 or 1 for **X** and for **Y** in each of the four rows, then press **Check my predictions**. Until you check, both lights show **?** and every wire is drawn the same, but you can still flip the switches to move the highlighted row.

Work out each light from its own gate's rule, "both on" for **X** and "the inputs match" for **Y**. When you check, the real values appear next to yours with any wrong row marked, and then you can go back to the step you came from.

**With a keyboard:** Tab from cell to cell in **Your predictions**, and use the arrow keys to switch a cell between 0 and 1.

<!-- hints -->

- Take one light at a time. For **X**, ask whether both switches are on. For **Y**, ask whether the two switches are the same, both on or both off.
- In the row where **A** and **B** are both 0, are the switches both on? Do they match?
