# Find the row

This circuit has three switches, so its truth table has 8 rows, and its light is on in exactly **one** of them. Once you've found that row the rest are easy, since **Y** is 0 in all the others.

Switch **B** goes into a **NOT** gate. Switch **A** and the NOT gate's output go into an **AND** gate, and that gate's output goes into a second AND gate along with switch **C**. The second AND gate is the one wired to light **Y**.

You could work through all eight rows one at a time, as in the last step, but when a light is on in only one row, it's quicker to start at **Y** and work backward. Ask what the gate wired to **Y** needs in order to give a 1, then what each of its inputs needs in turn, until you're back at the switches. An AND gate needs **all** of its inputs at 1, and a NOT gate only sends out a 1 when a 0 comes in.

**Your task:** predict **Y** for all eight rows in **Your predictions**, then press **Check my predictions**.

When you think you've found the row, check it the forward way before you fill in the table: take that row's switch values through the gates one at a time and make sure **Y** comes out as 1. As in the last step, a complete prediction finishes the step, and checking marks any rows you got wrong.

**With a keyboard:** Tab from cell to cell in **Your predictions** and use the arrow keys for 0 or 1, as in the last step. **Circuit as text** calls the two AND gates **AND gate 1**, the one **A** goes into, and **AND gate 2**, the one wired to **Y**.

<!-- hints -->

- **Y** is wired to an AND gate, so both of that gate's inputs have to be 1, and one of them comes straight from switch **C**. Where does the other one come from, and what does that gate need in turn?
- **B** goes through the NOT gate before it reaches an AND gate, so that gate gets the opposite of **B**. What does **B** have to be for it to get a 1 there?
