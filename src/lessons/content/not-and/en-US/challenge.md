# Challenge: on, but not that one

**Your task:** make light **Y** turn on when switch **A** is on **and** switch **B** is **off**.

This challenge is **predict-first**, like the last one in Lesson 1. Until you press **Check**, the switches are the only values you can see: light **Y** shows **?** and every wire is drawn the same. The **Truth table** stays hidden as well.

That means working it out yourself. Before you build, decide what **Y** should be in each of the four rows, on paper or in your head, starting with both switches off. Once it's built, take each row through your circuit one gate at a time and make sure **Y** comes out the way you decided, and only then press **Check**.

You'll need two different gates for this one. After your first **Check**, the values and the **Truth table** appear whether the circuit is right or not, so you can see which rows still need work.

**With a keyboard:** add the gates from the **Parts** list with Enter, and make the wires in **View and edit connections**, the same way as in the last two steps.

<!-- hints -->

- "B is off" means the same as "NOT B is on". Which gate turns B's 0 into a 1?
- So **Y** should be on only when A is on and NOT B is on, both at once. Which gate needs all of its inputs to be 1?
