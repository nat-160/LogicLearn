# How AND decides

AND is the "both" gate: with two inputs, its output is 1 only when both of them are 1. This walkthrough takes switches **A** and **B** through all four rows, starting with both off, and looks at what reaches the AND gate in each one.

<!-- frames -->

- **A = 0, B = 0.** Both wires into the AND gate are thin, carrying 0s. AND needs **all** of its inputs to be 1, and here neither one is, so it gives **0** and light **Y** stays off.
- **A = 0, B = 1.** Now the wire from B is thick, carrying a 1, but the wire from A is still thin. One input on isn't enough for AND, so the output is still **0**.
- **A = 1, B = 0.** This time the wire from A is thick and the wire from B is thin, and the output is **0** again. It makes no difference which input is the 0, since a single 0 is enough to keep AND's output at 0.
- **A = 1, B = 1.** Both wires into the gate are thick, so every input is 1 and AND gives **1**: the wire out to **Y** turns thick and Y lights up. This is the only row of the four where Y is on, and if you only tested this one, even a wire straight from A to Y would look right, which is why every row gets tested.
