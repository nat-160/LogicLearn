# Challenge: three rules

Three friends, **A**, **B** and **C**, are making plans to go to the lake on Saturday. Each of them has a switch that's on (1) if they go and off (0) if they stay home, and their plans have to keep three rules:

- **Rule 1:** if **A** goes, then **C** goes. C is driving, and A has no other way to get there.
- **Rule 2:** **B** goes exactly when **C** goes, so **B** and **C** have to match. They're twins, and their parents want them to go together or not at all.
- **Rule 3:** **A** and **B** don't both go. They work at the same store, and one of them has to cover the Saturday shift.

**Your task:** make light **Y** turn on for every plan that keeps all three rules, and stay off for any plan that breaks one of them. The **Parts** list has all seven gates this time, so you can use whichever ones you like.

This one is **predict-first** as well, the same as the first challenge: **Y** shows **?** and the **Truth table** stays hidden until your first **Check**.

So start on paper. Three switches can be set 8 ways: list all 8 plans in the same order as a truth table, starting with all three switches off, and next to each one, write down whether **Y** should be on or off for it. Once your circuit is built, take each row through it one gate at a time and compare **Y** with your list before you press **Check**.

**With a keyboard:** add gates from the **Parts** list with Enter, and make the wires in **View and edit connections**, as in the first challenge. Each gate in the lists has a number after its name, so you can tell two gates of the same kind apart.
