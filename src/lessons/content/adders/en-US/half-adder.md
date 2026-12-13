# Half adder

A circuit that adds two bits into a sum bit and a carry bit is called a **half adder**, and this step builds one from the last step's table.

**Your task:** make the circuit add **A** + **B**, with the carry bit on light **C** and the sum bit on light **S**.

The **Truth table** has a **C wanted** and an **S wanted** column, which together are the last step's table, so every row has two lights to check. **C** and **S** follow different rules, so each light gets a gate of its own, and both gates need both switches. One output pin can feed as many input pins as you need, with a wire of its own for each. The **Parts** list has AND, OR, NOT and XOR, and you won't need all of them.

Test all four rows, starting with both switches off, until the count says **tried 4 of 4**. Take extra care with the row where both switches are on: 1 + 1 is the only row with a carry, and its sum bit is **0**, so a gate that gets the other three rows of **S** right can still get that one wrong. When both lights match **C wanted** and **S wanted** in every row, press **Check**.

**With a keyboard:** Tab to a gate in the **Parts** list and press Enter to add it, then make the wires in **View and edit connections**. To wire one switch to two gates, choose it under **From output** once for each wire. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- Look at **C wanted** on its own. It's 1 in just one row, the row where both switches are 1, so which gate has that as its rule?
- **S wanted** is 1 when exactly one of the switches is 1, and 0 when both are, since 1 + 1 leaves a 0 in the ones place. Which gate has "exactly one" as its rule?
