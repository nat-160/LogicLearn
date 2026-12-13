# Working out a truth table

This walkthrough works out a truth table the way this lesson's steps ask you to: one row at a time in counting order, following the signal from the switches through each gate to the light. Switch **A** goes straight into an OR gate, while switch **B** goes through a NOT gate first, so the OR gate gets **A** and **NOT B**, and its output goes to light **Y**. Written with gate names, that's **A OR (NOT B)**.

<!-- frames -->

- **A = 0, B = 0**, the all-zeros row, which is where every table starts. A gate can only be worked out once its inputs are known, so the NOT gate comes first: B's 0 reaches it on a thin wire, and it sends out a **1**, so the wire leaving it is thick.
- Same row, now at the OR gate. It gets a 0 from **A** on a thin wire and a 1 from the NOT gate on a thick one, and OR only needs at least one input at 1, so it gives **1** and **Y** lights up. That's the first row done: **Y = 1**.
- **A = 0, B = 1.** The NOT gate turns B's 1 into a **0**, so both wires into the OR gate are thin now, one carrying A's 0 and the other the NOT gate's 0. With no input at 1, OR gives **0** and **Y** stays off.
- **A = 1, B = 0.** The wire from **A** into the OR gate is thick, and one input at 1 is already enough for OR, so it gives **1** whatever the NOT gate sends. (Here the NOT gate sends a 1 as well, so both wires into the OR gate are thick.)
- **A = 1, B = 1.** **A** is 1 again, so OR gives **1** again, even though the NOT gate now sends a 0. That's all four rows, and **Y** is on in every one of them except **A = 0, B = 1**. Since the rows went in counting order, you know none of them was missed.
