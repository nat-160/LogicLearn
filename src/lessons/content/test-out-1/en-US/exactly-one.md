# Challenge: exactly one, without XOR

**Your task:** make light **Y** turn on when **exactly one** of switches **A** and **B** is on. That's the XOR gate's rule, but the **Parts** list has no XOR gate, so you'll have to build it from AND, OR and NOT.

"Exactly one" is the same as two rules holding at once: **at least one** switch is on, **and** the switches are **not both** on. You can build each of those rules from the gates you have, and **Y** should be on only in the rows where both of them are true. One switch can feed several gates at once, since an output pin can be wired to as many inputs as you need.

This one is **predict-first** as well, the same as the first challenge: **Y** shows **?** and the **Truth table** stays hidden until your first **Check**. So before you build, decide what **Y** should be in each of the four rows, starting with both switches off. Once it's built, take every row through your circuit one gate at a time, and be extra careful with the row where both switches are on, since that's where "exactly one" and "at least one" give different answers.

**With a keyboard:** add the gates from the **Parts** list with Enter, and make the wires in **View and edit connections**, as in the first challenge. Each gate in the lists has a number after its name, such as **AND gate 1**, so you can tell two gates of the same kind apart.
