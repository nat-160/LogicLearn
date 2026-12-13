# One row at a time

You've already worked out truth tables from circuits, and this lesson goes the other way. You start with a truth table, maybe with no rule in words to go on, and build a circuit for it, using a method that works for any table.

The method only looks at the rows where the output is **1**, since those are the rows where the light has to come on. Each of those rows is one exact combination of switch settings, so for each one you build an **AND** that takes in every switch and gives 1 in that row and in no other:

- a switch that is **1** in the row goes straight into the AND;
- a switch that is **0** in the row goes in through a **NOT** gate first, which turns its 0 into the 1 that AND needs.

AND only gives 1 when all of its inputs are 1, and with the NOT gates in place, that happens only when every switch is set the way the row says.

In the example, light **Y** is on in one row only, **A = 1, B = 0**, which you could also put into words as "**A by itself**" or "**A without B**". **A** is 1 in that row, so switch **A** goes straight into an AND gate, and **B** is 0, so switch **B** goes through a NOT gate on its way to the AND gate's other input. The AND gate's output goes to light **Y**, so written with gate names, **Y** is **A AND (NOT B)**, which is the rule from Unit 1's "on, but not that one" challenge. Try it: set the switches all four ways, starting with both off, and check that **Y** comes on in that one row and no other.

"By itself" and "without" are where NOT gates most often go missing. It's pretty common to read "A by itself" as just **A** and wire **A** straight to **Y**, but then **Y** comes on in the row **A = 1, B = 1** as well, and **A** isn't by itself there. "By itself" means every other switch has to be **off**, and "without B" means **B** has to be off, so either way, each switch that has to be off goes in through a NOT. With three switches, "A by itself" means **B** and **C** are both off.

When the output is 1 in more than one row, each of those rows gets an AND of its own, built the same way, and an **OR** gate joins them. **Y** should be on whenever any one of those rows comes up, which is when one of the ANDs gives 1, and OR gives 1 when at least one of its inputs is 1.

A rule written with gate names, such as **A AND (NOT B)**, is called a **Boolean expression**. Each gate name in the expression is a gate in the circuit, and the brackets show which gate feeds which, so you can go from an expression to a circuit and back again.

Textbooks often write expressions with symbols in place of the gate names. NOT A is written **Ā**, with a bar over the letter. AND is written with a multiplication dot, as in **A·B**, since multiplying 1s and 0s gives 1 only when every one of them is 1, and OR is written with a plus sign, as in **A + B**. So **A AND (NOT B)** becomes **A·B̄**, read "A and not B". That's where this method gets its name, a **sum of products**: each row is an AND, a "product", and OR "adds" the rows together. The + doesn't mean adding numbers, though, since 1 + 1 is still 1 when + means OR.

**With a keyboard:** Tab to a row of the **Truth table** and press Enter to try it.
