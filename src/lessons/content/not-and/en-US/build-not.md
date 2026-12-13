# Build it: NOT

Now build the circuit from the last step yourself. Switch **A** and light **Y** belong to the task, so they're already on the canvas and can't be deleted, and the **Parts** list has just one part this time, **NOT**.

**Your task:** make light **Y** show the opposite of switch **A**, so that Y is on when A is off and off when A is on.

- **Add the gate:** tap **NOT** in the **Parts** list, or drag it onto the canvas.
- **Wire it:** connect switch **A** to the gate's input pin, then the gate's output pin to light **Y**, by tapping one pin and then the other as in Lesson 1. On a NOT gate, the input pin is on the flat side of the triangle and the output pin is at its point, just past the small circle.

Until both wires are in, **Y** shows **?**. A gate with nothing wired to its input has no signal to work from, so its output is unknown (X) as well, and if it's already wired to Y, that wire is drawn dashed.

Once they're both in, flip **A** both ways and make sure **Y** matches **Y wanted** in both rows of the **Truth table** before you press **Check**. If you need a gate's rule again, open **Gate reminder**, which has a card for each gate in this lesson with its rule and its truth table.

**With a keyboard:** Tab to **NOT** in the **Parts** list and press Enter to add it. Then open **View and edit connections** and make two wires, **Switch A** to **NOT gate 1, input** and then **NOT gate 1, output** to **Light Y**, by choosing each pair under **From output** and **To input** and pressing **Connect**. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- The signal from **A** has to go through the NOT gate on its way to **Y**, since the gate is the part that turns it into its opposite. That takes two wires, one into the gate and one out of it.
- Every wire runs from an output pin to an input pin. **A** has only an output and **Y** has only an input, so which of the gate's two pins goes with each of them?
- In Lesson 1 each light was wired straight to a switch, but a wire from **A** straight to **Y** skips the gate, so Y just copies A. A light's input takes one wire at a time, so wiring the gate's output to **Y** replaces a wire that came straight from A.
