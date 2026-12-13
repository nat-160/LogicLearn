# Build it: not both

**Your task:** make light **Y** turn on unless switches **A** and **B** are **both** on, which is NAND's rule from the last step.

The **Parts** list has no NAND gate this time, so you'll have to build "not both" out of gates you already know. It has AND, OR, NOT and XOR, and you won't need all of them. "Not both" may sound familiar, too: it was one of the two rules in Unit 1's "exactly one, without XOR" challenge.

Once the wires are in, test all four rows against **Y wanted**, starting with both switches off. That's the row to be most careful with, since it's where "not both" and XOR's "exactly one" give different answers, so a circuit that acts like XOR gets the other three rows right and still fails there. When the count says **tried 4 of 4** and every row matches, press **Check**.

**With a keyboard:** Tab to a gate in the **Parts** list and press Enter to add it, then make the wires in **View and edit connections**, where each pin is listed with its gate's name and number. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- "Not both" is the opposite of "both". Which gate means "both"?
- With both switches off, are **A** and **B** both on? So what should **Y** be in that row, and does your circuit give that?
