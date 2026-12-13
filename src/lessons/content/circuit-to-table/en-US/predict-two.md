# Predict a truth table

For the rest of this lesson, each circuit is already built and can't be changed. Your job is to **predict** its truth table, which means working out what light **Y** will be in every row before the circuit shows you, and then checking your answers against it.

In this circuit, switch **A** goes into a **NOT** gate, and the NOT gate's output goes into an **AND** gate. Switch **B** goes into the AND gate's other input, and the AND gate's output goes to light **Y**. Written with gate names, **Y** is **(NOT A) AND B**.

Until you check, it works like the predict-first challenges: **Y** shows **?** and every wire is drawn the same, so the picture gives nothing away. You can still flip the switches, which moves the highlighted row in **Your predictions** and helps you keep your place, but **Y** stays at ?.

**Your predictions** takes the place of the **Truth table** here. It has the same four rows in counting order, with **A** and **B** already filled in, and in each row you tap **0** or **1** for **Y**.

**Your task:** predict **Y** in all four rows, then press **Check my predictions**.

Take the rows in order, starting with both switches at 0. In each row, work out the NOT gate first, since the AND gate needs its output, and then what the AND gate gives with that and **B**. It's pretty easy to lose track of NOT A partway down, so you may want to write it beside each row on paper.

A count such as **2 of 4 rows filled in** keeps track as you go, and if you press **Check my predictions** with a row still blank, it tells you how many rows still need a prediction and takes you to the first one. A checked prediction can't be changed, so look over every row before you press it.

Once you check, **Y** and the wires show their values, and each row shows what **Y** really is next to your prediction, marked **✓ right** or **✗ wrong**. In this step a complete prediction is all it takes to finish, so **Next step** appears whether your rows are right or not. If one is marked wrong, it's still worth finding out why before you go on: set the switches to that row and follow the signal through both gates until you see where your answer went a different way.

**With a keyboard:** Tab from cell to cell in **Your predictions**, and use the arrow keys to switch a cell between 0 and 1. **Circuit as text** lists every part and wire, if you'd rather read the circuit than look at it.

<!-- hints -->

- Start with the row where both switches are 0. **A** is 0, so the NOT gate gives 1. What does the AND gate give with that 1 and the 0 from **B**?
- The AND gate gives 1 only when both of its inputs are 1, and one of those inputs is NOT A. What do **A** and **B** each have to be for **Y** to be 1?
