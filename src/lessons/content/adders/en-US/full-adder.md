# Full adder

A half adder is all the ones place needs, since there are only two bits to add there. Bigger numbers are added the way you'd add them on paper, one place at a time starting with the ones, and every place after the ones place has three bits to add: one from each number, plus the carry from the place before it. A circuit that adds three bits is called a **full adder**, and it can be made from two half adders and one more gate, which is where the half adder gets its name.

A full adder's inputs are **A** and **B**, one bit from each number, and **Cin**, short for **carry in**, which is the carry from the place before. Its outputs are the sum bit **S** and **Cout**, short for **carry out**, the carry it passes on to the next place. Even with all three inputs at 1, the answer is 1 + 1 + 1 = 3, which is **11** in binary, so two bits of answer are still enough.

That works out to a rule for each output:

- **S** is 1 when an **odd** number of the inputs are 1, which means one of them or all three.
- **Cout** is 1 when **two or more** of the inputs are 1.

**Your task:** make the circuit add **A** + **B** + **Cin**, with the sum bit on light **S** and the carry out on light **Cout**.

Adding three bits is two additions of two bits, one after the other, so build it from two half adders like the one in the last step, plus one more gate for **Cout**. Start with the half adder for **A** + **B**, and test it before you go on: in every row, the wires leaving its two gates should match the sum bit and the carry bit of **A** + **B**, thick for a 1 and thin for a 0. Then work out what the second half adder has to add, and how the two half adders' carries become **Cout**.

With three switches the **Truth table** has 8 rows, so test them all against **Cout wanted** and **S wanted**, starting with all three switches off, until the count says **tried 8 of 8**. The row with all three on is worth a second look, since it's the only one where both lights should be on.

**With a keyboard:** add gates from the **Parts** list with Enter, and make the wires in **View and edit connections**. Each gate in the lists has a number after its name, so you can tell two gates of the same kind apart, and **Circuit as text** lists each gate's output, so you can test the first half adder on its own there. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- Add the bits one pair at a time, the same as on paper: **A** + **B** first, then **Cin**. Which of the first half adder's two outputs does **Cin** get added to?
- Each half adder gives a carry of its own, and **Cout** should be 1 whenever either of them carries. Which gate joins two signals that way?
