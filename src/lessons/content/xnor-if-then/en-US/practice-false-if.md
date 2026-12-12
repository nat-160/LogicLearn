# AND or "if A then B"? Predict both lights

"If A then B" and AND give the same answers whenever **A** is on, and this practice is about the two rows where **A** is off. The circuit has both on the same two switches. **A** and **B** each go into an AND gate, whose output goes to light **X**. **A** also goes into a NOT gate, and the NOT gate's output and **B** go into an OR gate, whose output goes to light **Y**, so **Y** is **(NOT A) OR B**, the "if A then B" circuit from this lesson. (**X** is just this light's label, and doesn't mean unknown here.)

**Your task:** in **Your predictions**, choose 0 or 1 for **X** and for **Y** in each of the four rows, then press **Check my predictions**. Until you check, both lights show **?** and every wire is drawn the same, but you can still flip the switches to move the highlighted row.

Work out each light from its own rule: for **X**, whether both switches are on, and for **Y**, whether the row keeps "if A then B" or breaks it. When you check, the real values appear next to yours with any wrong row marked, and then you can go back to the step you came from. If a row does come out wrong, you'll also be offered this lesson's walkthrough, which takes "if A then B" through the same four rows, built a different way.

**With a keyboard:** Tab from cell to cell in **Your predictions**, and use the arrow keys to switch a cell between 0 and 1.

<!-- hints -->

- Take one light at a time. For **X**, ask whether both switches are on. For **Y**, ask whether the row breaks the rule, which only happens with **A** on and **B** off.
- In the two rows where **A** is 0, the "if" is false. Can a false "if" break the rule? And are both switches on?
