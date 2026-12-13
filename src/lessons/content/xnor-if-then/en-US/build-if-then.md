# Build it: if A then B

**Your task:** make light **Y** turn on in every row that keeps the rule "if A then B", and stay off in the row that breaks it.

The **Parts** list has AND, OR, NOT and XOR, and you won't need all of them. The example in the last step is one way to build it. Before you add anything, though, go through the four rows and ask the same question in each one: does this row break the rule? Your answers should agree with the **Y wanted** column of the **Truth table**.

Once the wires are in, test all four rows against **Y wanted**, starting with both switches off. Take extra care with the two rows where **A** is off. They're where "if A then B" and AND give different answers, so a circuit that acts like AND gets the other two rows right and still fails both of these. When the count says **tried 4 of 4** and every row matches, press **Check**.

**With a keyboard:** Tab to a gate in the **Parts** list and press Enter to add it, then make the wires in **View and edit connections**, where each pin is listed with its gate's name and number. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- The rule is broken in only one row, with **A** on and **B** off, so **Y wanted** is 1 in the other three. In the two rows where **A** is 0, does your **Y** light up whatever **B** is?
- With **A** at 0 the "if" is false, so **Y** has to be 1 there. Which gate turns **A**'s 0 into a 1, and which gate gives 1 when at least one of its inputs is 1?
