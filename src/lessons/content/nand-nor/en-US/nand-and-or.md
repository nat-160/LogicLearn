# AND and OR from NAND

Still only NAND gates, but this time there are two lights, **X** and **Y**. (**X** is just this light's label, and doesn't mean unknown here.)

**Your task:** using only NAND gates, make light **X** show **A AND B** and light **Y** show **A OR B**.

You can build **X** first and get it right before you start on **Y**, since the two lights don't need to share any gates. The **Truth table** has a column for each light, plus an **X wanted** and a **Y wanted** column to compare them with, so every row has two lights to check. Start with both switches off, and when the count says **tried 4 of 4** and both lights match in all four rows, press **Check**.

**With a keyboard:** add NAND gates from the **Parts** list with Enter, and make the wires in **View and edit connections**. The gates are numbered, as in **NAND gate 1** and **NAND gate 2**, so you can tell them apart in the lists. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- **X**: NAND is NOT AND, so it's an AND gate with one NOT too many. What would undo that NOT? You made one out of a NAND gate in the last step.
- **Y**: A OR B is 0 only when **A** and **B** are both 0, so OR means "not neither". What does a NAND gate give when each of its inputs has been flipped on the way in?
