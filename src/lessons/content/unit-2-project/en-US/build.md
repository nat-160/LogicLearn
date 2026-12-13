# Build the display

**Your task:** make display **D** show the number that switches **A** and **B** are set to, for all four numbers, until the checklist says **Done**.

**The rule** is the display's truth table, with a row for each number and a column for each segment, from **D.a** to **D.g**. It's all filled in, and none of it can be changed. The switches and the display are already on the canvas and can't be deleted, and each of the display's input pins is marked with its segment's letter.

Seven outputs is a lot to keep track of at once, so take **one segment at a time**. Read on its own, a segment's column is a small truth table with four rows, so you can build it the same way as any other truth table, one row at a time: an AND gate for each row where the column has a 1, with a NOT on each switch that's 0 in that row, and OR to join the rows. That always works, but most of these columns need a lot fewer gates than that, so before you build one, check whether its column is a rule you know already, such as a gate's rule from the **Gate reminder**.

Test each segment as soon as it's wired: set the switches all four ways, and compare its column in the **Truth table** with its **wanted** column, **D.a** with **D.a wanted** and so on.

Once all seven are wired, test all four rows again, starting with both switches off, until the count says **tried 4 of 4**. In every row, **D** should show the number the switches are set to. Then press **Check my project**.

This project's checklist has just one line, and it says **Done** once your circuit follows **The rule** in every row. While a segment still has nothing wired to it, the line says your circuit isn't finished yet, and the message under it asks whether everything is connected. When your circuit gets a row wrong, the wrong rows are marked in the **Truth table**, and one of them is written out with the segments it gets wrong and a **Set the switches to this row** button, so you can set up that number and follow the signal to each of those segments. Changing the circuit hides the checklist, as it described the old version, so press **Check my project** again after each fix. Once the line says **Done**, the project is finished, and a **Finish project** button appears.

**With a keyboard:** add gates from the **Parts** list with Enter, and make the wires in **View and edit connections**, where the display's pins are listed as **Seven-segment display D, segment a** and so on, up to **segment g**. To wire one output to several pins, choose it under **From output** once for each wire. **Circuit as text** says which number the display shows, as in **Seven-segment display D: shows 2**, and lists each segment that isn't connected yet. To try a row, Tab to it in the **Truth table** and press Enter.
