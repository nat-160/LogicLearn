# Challenge: one switch, two lights

**Your task:** make **both** lights, **Y** and **Z**, show what switch **A** is set to.

In the last step each switch had a light to itself. A switch still has only one pin, its output, but an output can feed as many inputs as you like, with each one getting its own wire from that same pin.

This challenge is **predict-first**: until you press **Check**, every value except switch A's stays hidden, and so does the **Truth table**. Both lights show **?** until then, wired or not, so in this challenge a ? doesn't mean a wire is missing.

Before you press **Check**, work out what **Y** and **Z** should show with A = 0, and then with A = 1, and look over your wires to make sure they give both rows.

**With a keyboard:** make the wires in **View and edit connections**, the same way as in the last step.

<!-- hints -->

- Every wire runs from an output to an input. A light's only pin is its input, so a wire can't carry on from **Y** to **Z**.
- One output can feed more than one input. How many wires can start at the pin on **A**?
