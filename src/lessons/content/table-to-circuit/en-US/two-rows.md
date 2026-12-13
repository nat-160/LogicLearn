# Two rows

**Your task:** make light **Y** turn on in two rows, **A = 0, B = 0** and **A = 1, B = 1**, and stay off in the other two.

Those are the rows where **A** and **B** match, which is XNOR's rule, but the **Parts** list has no XNOR gate this time, only AND, OR and NOT. The method doesn't need one, since it works on a gate's truth table the same way as on any other.

Build it in two parts. First make an AND gate for each row where **Y wanted** is 1, each one set up by the method so that it gives 1 in its own row and nowhere else. You can test each one before you go on: in the row it was built for, the wire leaving it should be thick, and in the other three rows it should be thin. Then join the two AND gates the way the method says, with one more gate whose output goes to **Y**.

Each switch is needed in both rows, so it has to reach both AND gates. One output pin can feed as many input pins as you need, with a wire of its own for each.

Test all four rows against **Y wanted**, starting with both switches off, until the count says **tried 4 of 4**. Take extra care with the row where both are off: a circuit that only has the both-on row's AND gate acts like a single AND gate, so it gets the other three rows right and still fails there.

**With a keyboard:** add gates from the **Parts** list with Enter, and make the wires in **View and edit connections**. To wire one switch to two places, choose it under **From output** once for each wire. **Circuit as text** lists each gate's output, so you can test each row's AND gate on its own there. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- In the row where both switches are 0, neither one can go straight into that row's AND gate, since AND needs 1s. What has to happen to each of them on the way in?
- **Y** should be on when one row's AND gate gives 1 **or** the other one does. Which gate joins them that way?
