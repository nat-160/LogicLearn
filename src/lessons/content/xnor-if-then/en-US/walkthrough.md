# When is "if A then B" broken?

The rule "if A then B" is broken in one row only, with **A** on and **B** off. This walkthrough builds the rule a different way from this lesson's example, by watching for that one row. Switch **A** goes straight into a NAND gate, while switch **B** goes through a NOT gate first, so the NAND gate gets **A** and **NOT B**, and its output goes to light **Y**. The NAND gate's inputs are both 1 only when **A** is on and **B** is off, and that's the one case where NAND gives 0, so **Y** goes off in the row that breaks the rule and nowhere else. The two rows with **A** off come last, since they're the ones that are easiest to get wrong.

<!-- frames -->

- **A = 1, B = 1.** The "if" part happens and so does the "then" part, so the rule is kept. **B**'s 1 reaches the NOT gate on a thick wire and leaves as a 0 on a thin one, so the NAND gate gets a 1 from **A** and a 0 from the NOT gate. Its inputs aren't both 1, so NAND gives **1**, the wire out to **Y** is thick and **Y** is on.
- **A = 1, B = 0.** This row breaks the rule: **A** is on, but **B** is off. The NOT gate turns **B**'s 0 into a 1, so both wires into the NAND gate are thick now, and both inputs at 1 is the one case NAND rules out. It gives **0**, the wire out to **Y** turns thin and **Y** goes off, which it does in no other row.
- **A = 0, B = 0.** Now **A** is off, so the "if" is false. The NOT gate still sends a 1, but the wire from **A** into the NAND gate is thin, so its inputs aren't both 1 and it gives **1**: **Y** is on again. With **A** off, nothing **B** does can break the rule.
- **A = 0, B = 1.** The "if" is still false, so the rule is kept, even though **B** is on without **A**. The NOT gate sends a 0 this time, so both wires into the NAND gate are thin, and NAND gives **1** once more. That's **Y** on in three rows out of four, and these last two rows are where "if A then B" and AND give different answers, since AND would give 0 in both of them.
