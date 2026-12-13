# Show 0, 1, 2, 3

Switches **A** and **B** set a number from 0 to 3, and display **D** shows it.

- **A** is the twos bit and **B** is the ones bit, so with **A** first, **00** is 0, **01** is 1, **10** is 2 and **11** is 3. The rows of **The rule** come in that order.
- **D** should light the segments that **The rule** gives for each number. In the row for 1, for example, where **A** is 0 and **B** is 1, only **D.b** and **D.c** are 1.

Two of the segments have exactly the same column, so one signal can light both of them, since one output pin can feed as many input pins as you need, with a wire of its own for each. Gates can be shared too: if two segments both need the opposite of a switch, for example, one NOT gate can feed both of their circuits.

One segment is on for every number, and nothing in the **Parts** list is always on, so that one is a small puzzle of its own.

<!-- hints -->

- Before you build anything, compare each segment's column in **The rule** with the columns of **A** and **B**. Is any segment on exactly when a switch is on, or exactly when it's off? A segment like that needs very little circuit.
- One column has a single 1, which is one row by itself, and three have a single 0. For a single 0, which gate gives 1 in every row but one?
- Segment **b** is the one that's on for every number. Using switch **A** alone, can you make two signals where at least one of them is 1, whichever way **A** is set?
