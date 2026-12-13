# NOT from NAND

From this step to the end of the lesson, the **Parts** list has just one gate in it, **NAND**. That may sound pretty limiting, but NAND gates on their own can be wired up to do the job of any other gate, which is why NAND is called a **universal gate** (NOR is another one). It's also one of the simplest gates to make on a real chip, simpler than AND, so chip designers use a lot of them.

**Your task:** using only NAND gates, make light **Y** show the opposite of switch **A**, the way a NOT gate would. One NAND gate is enough.

A NAND gate has two input pins and this step has only one switch, so the puzzle is what to wire into each pin. If you'd like NAND's rule and truth table in front of you while you work it out, they're on its card in the **Gate reminder**.

Test both rows, **A** off and **A** on, against **Y wanted** before you press **Check**. If **Y** shows **?** in either row, part of the circuit is missing a wire, since a gate input with nothing wired to it is unknown (X).

**With a keyboard:** Tab to **NAND** in the **Parts** list and press Enter to add it. In **View and edit connections**, its pins are listed as **NAND gate 1, input 1**, **NAND gate 1, input 2** and **NAND gate 1, output**. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- One output pin can feed as many input pins as you like, with a wire of its own for each. Which input pins could the pin on **A** feed here?
- What does a NAND gate give when both of its inputs are the same, both 0 or both 1? Compare that with **Y wanted**.
