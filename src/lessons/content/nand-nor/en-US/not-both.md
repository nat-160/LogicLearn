# NAND: not both

You know four gates from Unit 1 (NOT, AND, OR and XOR), and this lesson adds two more. Each of the new ones is a gate you already know with a NOT built in.

The first is the **NAND gate**, and its name is short for **NOT AND**. It works out what an AND gate would give and then flips the answer, so its output is the opposite of AND's in every row. AND gives 1 only when both inputs are 1, which means NAND gives **0** only when both inputs are 1, and **1** in the other three rows. Put into words, NAND's rule is "**not both**".

On the canvas, a NAND gate looks like an AND gate, with its input pins on the flat side and its output pin on the round side, plus a **small circle** between the round side and the output pin. A NOT gate has the same small circle at its point, and on any gate it means NOT: whatever the rest of the gate works out gets flipped on its way out.

In the example, switches **A** and **B** are each wired to one of the NAND gate's input pins, and its output pin is wired to light **Y**. Try it: set the switches all four ways, starting with both off, and watch **Y**. You might notice that Y is on before you touch anything, since two switches that are both off certainly aren't both on!

You'll find "not both" in everyday rules as well. A pool with two lifeguards might have a rule that they can't both be off duty at the same time. If one of them is off duty the rule is kept, and if both are on duty it's kept as well, so the only thing it stops is both of them off duty at once, the same as NAND.

"Not both" sounds a lot like XOR's rule, "**exactly one**", and the two gates do agree in three rows out of four. The row where they disagree is the one with both inputs at 0: the inputs aren't both 1 there, so NAND gives 1, but no inputs on isn't exactly one, so XOR gives 0.

| A   | B   | A NAND B | A XOR B |
| --- | --- | -------- | ------- |
| 0   | 0   | **1**    | **0**   |
| 0   | 1   | 1        | 1       |
| 1   | 0   | 1        | 1       |
| 1   | 1   | 0        | 0       |

So "not both" allows **neither** as well. Whenever a rule says "not both", the row with both switches off is the one to test, since it's the only row that tells NAND and XOR apart.

The second new gate is the **NOR gate**, short for **NOT OR**, which looks like an OR gate with the same small circle at its point. OR gives 1 when at least one input is 1, so NOR gives **1** only when **neither** A nor B is 1, which with two inputs means both at 0. There's no NOR example on this step, but NOR has a card in the **Gate reminder**, along with every other gate you've met so far, each with its rule and truth table. This lesson's challenge comes back to it.

**With a keyboard:** Tab to a row of the **Truth table** and press Enter to try it.
