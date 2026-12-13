# Just one row

**Your task:** make light **Y** turn on in **one row only**, the row with **A = 0, B = 1, C = 0**, and stay off in the other seven. It's the only row with a 1 in the **Y wanted** column of the **Truth table**.

In words, that row is "**B by itself**": **B** is on, and both of the other switches are off. Build it with the method from the last step, taking the switches one at a time: look at each one's value in the row, and decide whether it goes straight into an AND gate or through a NOT gate first. The **Parts** list has AND, OR and NOT, and you won't need all of them.

Once the wires are in, test all eight rows against **Y wanted** in counting order, starting with all three switches off, until the count says **tried 8 of 8**. Most of that testing is making sure **Y** stays off, since a circuit with a NOT missing still lights up in the row it was built for, and then in other rows as well.

**With a keyboard:** Tab to a gate in the **Parts** list and press Enter to add it, then make the wires in **View and edit connections**, where each pin is listed with its gate's name and number. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- In the row **A = 0, B = 1, C = 0**, which switches are 0? Each of those has to go through a NOT gate before it reaches an AND gate.
- An AND gate has two input pins, but this row has three switches to take in. How could two AND gates work together so that all three get in?
