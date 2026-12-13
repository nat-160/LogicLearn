# Design and build

**Your task:** design and build a circuit for one of the two briefs, until every line of its checklist says **Done**. There are four steps to it:

1. **Choose a brief** in **Choose your project**. Each brief keeps its own rule and circuit, so you can switch over to read the other one and come back without losing any work.
2. **Finish your rule.** **Your rule** is the brief's truth table, with the brief's rows already filled in, and those can't be changed. In each open row you choose **0** or **1** for the light, and a count such as **6 of 8 rows filled in** keeps track. As soon as every row is filled in, **Your rule** shows the checklist's first two lines, since those are about the rule alone.
3. **Build it** from the gates in the **Parts** list. The inputs and the light belong to the brief, so they're already on the canvas and can't be deleted. Once your rule is finished, the **Truth table** shows it as a **wanted** column, **L wanted** or **Y wanted**, so test all eight rows against it, starting with every input at 0, until the count says **tried 8 of 8**.
4. **Press Check my project** for the whole checklist. If **Your rule** still has an open row, you're told how many are left to fill in instead.

The checklist has five lines, and each one says **Done** or **Not yet**:

- **Your rule keeps the cases the brief gives.**
- **Your rule uses every input.**
- **Your circuit follows your rule in every row.** Any row where it doesn't is marked in the **Truth table**.
- **Every output depends on every input.**
- **Uses at least 2 gates.**

A **Not yet** line says what's missing. When your circuit gets a row wrong, one of the wrong rows is written out with a **Set the switches to this row** button, so you can follow the signal through your circuit in that row and find where it goes a different way from your rule. Changing the circuit or the rule hides the checklist, as it described the old version, so press **Check my project** again after each fix. Once every line says **Done**, the project is finished, and a **Finish project** button appears.

**With a keyboard:** in **Choose your project**, the arrow keys move between the two briefs. In **Your rule**, Tab from cell to cell and use the arrow keys to choose 0 or 1. Add gates from the **Parts** list with Enter and make the wires in **View and edit connections**. To try a row, Tab to it in the **Truth table** and press Enter.
