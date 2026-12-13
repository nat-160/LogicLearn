# A by itself

With two switches, "**A** by itself" means **A** is on and **B** is off, so it's one row out of four, **A = 1, B = 0**. This practice is about the "**B** is off" half, which is the half that's easy to leave out.

**Your task:** make light **Y** turn on when **A** is on by itself, and stay off in the other three rows.

The **Parts** list has AND, OR and NOT, and you won't need all of them. **Y wanted** is 1 in just one row of the **Truth table**, so most of the testing is making sure **Y** stays off in the other three. Test all four rows, starting with both switches off, and when the count says **tried 4 of 4** and every row matches, press **Check**.

If **Check** finds a wrong row, you'll also be offered this lesson's walkthrough, which takes a circuit for "B by itself" through all four rows and shows what its NOT gate does in each one. Once your circuit passes, you can go back to the step you came from.

**With a keyboard:** Tab to a gate in the **Parts** list and press Enter to add it, then make the wires in **View and edit connections**. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- A wire from **A** straight to **Y** isn't enough, since it also lights **Y** in the row where **B** is on. What else has to be true in the row you want?
- "By itself" means **B** has to be off as well. Which gate turns "**B** is off" into a 1?
