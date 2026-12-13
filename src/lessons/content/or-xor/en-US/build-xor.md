# Build it: XOR

**Your task:** make light **Y** turn on when **exactly one** of switches **A** and **B** is on.

**XOR** is in the **Parts** list now, as well as OR, and an OR gate here would get three of the four rows right, so it's worth checking which one you've picked. The XOR gate is the one with the extra curved line behind its back edge. Its two input pins are on that extra line, and its output pin is at the point, as on an OR gate.

Test every row the same way as before, starting with both switches off. **Y** should do what OR did in every row except the one with both switches on, so that's the row that tells you which gate you've built. Once all four rows match **Y wanted**, press **Check**.

**With a keyboard:** Tab to **XOR** in the **Parts** list and press Enter to add it. In **View and edit connections**, its pins are listed as **XOR gate 1, input 1**, **XOR gate 1, input 2** and **XOR gate 1, output**. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- XOR and OR only give different answers when both inputs are 1. Turn both switches on: does your **Y** match **Y wanted** in that row?
- Open the **Gate reminder** and compare the OR and XOR cards. Which one has a 0 in the row where both inputs are 1, the same as **Y wanted**?
