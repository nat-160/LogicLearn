# Challenge: three rules

Three friends, **A**, **B** and **C**, are making plans to go to the lake on Saturday. Each of them has a switch that's on (1) if they go and off (0) if they stay home, and their plans have to keep three rules:

- **Rule 1:** if **A** goes, then **C** goes. C is driving, and A has no other way to get there.
- **Rule 2:** **B** goes exactly when **C** goes, so **B** and **C** have to match. They're twins, and their parents want them to go together or not at all.
- **Rule 3:** **A** and **B** don't both go. They work at the same store, and one of them has to cover the Saturday shift.

**Your task:** make light **Y** turn on for every plan that keeps all three rules, and stay off for any plan that breaks one of them.

This challenge is **predict-first**. Until you press **Check**, the switches are the only values you can see: light **Y** shows **?** whether it's wired or not, and every wire is drawn the same. The **Truth table** stays hidden as well.

So start on paper. Three switches can be set 8 ways: list all 8 plans in the same order as a truth table, starting with all three switches off. For each plan, write a 1 for each rule it keeps and a 0 for each rule it breaks, and **Y** should be 1 only where all three rules have a 1. Then build it the same way as in the last step, with a small circuit for each rule, joined with AND. Once it's built, take each row through your circuit one gate at a time and compare it with your list before you press **Check**. After your first **Check**, the values and the **Truth table** appear whether the circuit is right or not, so you can see which rows still need work.

**With a keyboard:** add gates from the **Parts** list with Enter, and make the wires in **View and edit connections**. Each gate in the lists has a number after its name, so you can tell two gates of the same kind apart.

<!-- hints -->

- Take the rules one at a time, with a gate or two for each, and work out on paper what each rule's part gives before you join them. Rule 1 uses **C** where the last step's rule 1 used **B**.
- **Y** needs all three rules kept at once, but an AND gate has only two input pins. How could two AND gates, one feeding the other, take in all three rules?
