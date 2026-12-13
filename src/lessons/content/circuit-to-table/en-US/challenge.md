# Challenge: predict every row

**Your task:** predict **Y** for all eight rows of this circuit's truth table, then press **Check my predictions**.

It's the same job as in the last two steps, except that to pass, **every** row has to be right. As before, **Y** shows **?** and every wire is drawn the same until you check, so the rows have to come from reading the circuit.

Start by following the wires: for each gate, find what goes into it and where its output goes, until you can trace every path from the three switches to **Y**. Then take the rows in counting order, starting with all three switches at 0, and work out each gate's output in turn, leaving the gate wired to **Y** for last. That's a lot to hold in your head over eight rows, so write each gate's output down next to its row as you go, and go over every row once more before you check.

If any row is wrong, you'll see which ones, along with what **Y** really is in every row. Since the answers are showing by then, this circuit is done with, and **Try another circuit** gives you a new one whose truth table you haven't seen yet. Once you've been through all of this step's circuits, they come back with their switch labels in a different order, which gives each one a new truth table, so read the labels on the switches every time.

**With a keyboard:** Tab from cell to cell in **Your predictions** and use the arrow keys to switch a cell between 0 and 1. **Circuit as text** lists every wire from where it starts to where it ends, so you can trace the circuit there as well.

<!-- hints -->

- Work through one row at a time, starting with all three switches at 0. A gate can only be worked out once you know everything going into it, so start with the gates that only switches go into, and leave the gate wired to **Y** for last.
- Before you start on a circuit, follow each switch's wire to the gate it goes into, and read the switch's label. After a few tries the labels can be in a different order, and the same picture then has a different truth table.
