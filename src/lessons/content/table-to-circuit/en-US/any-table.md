# Challenge: any table

**Your task:** build a circuit whose light **Y** matches **The table to build** in all eight rows. The **Parts** list has AND, OR and NOT.

This challenge is **predict-first**. Until you press **Check**, the switches are the only values you can see: light **Y** shows **?** whether it's wired or not, and every wire is drawn the same. The **Truth table** stays hidden as well, and **The table to build** shows in its place, with what **Y** should be for every setting of **A**, **B** and **C**.

So start on paper. Write down the rows where **Y** is 1, and for each one, which switches go straight into its AND gates and which go through a NOT, the same as in the last two steps. Then build it, joining the rows with OR. Once it's built, take each row of **The table to build** through your circuit one gate at a time, in counting order, and make sure **Y** comes out the way the table says before you press **Check**. After your first **Check**, the values appear whether the circuit is right or not, and the **Truth table** takes the place of **The table to build**, with a **Y wanted** column and any wrong rows marked, so you can see which rows still need work.

Giving each row its own AND gates always works, but with three switches in every row it adds up to a lot of gates, so here's a way to need fewer. When two of the rows where **Y** is 1 differ in just one switch, that switch makes no difference to them, so the two rows can share one AND gate, which takes in only the two switches that stay the same. With two switches, for example, if **Y** were 1 in both rows with **A** on, **A = 1, B = 0** and **A = 1, B = 1**, then **B** wouldn't matter and **Y** would simply be **A**. That's the difference between "**A** on", which is two rows, and "**A** by itself", which is one.

**With a keyboard:** add gates from the **Parts** list with Enter, and make the wires in **View and edit connections**. Each gate in the lists has a number after its name, so you can tell two gates of the same kind apart.

<!-- hints -->

- Write down only the rows of **The table to build** where **Y** is 1. Each of them needs all three switches to reach its AND gates, with a NOT on every switch that's 0 in that row, and then OR joins the rows. You can make the circuit smaller afterwards, if you like.
- Two of the rows where **Y** is 1 differ in just one switch. Which two rows are they, and which switch is it? Those two rows can share one AND gate, as the step explains.
