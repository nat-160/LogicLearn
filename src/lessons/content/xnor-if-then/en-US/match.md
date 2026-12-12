# XNOR: the inputs match

This lesson adds the last new gate of the course, the **XNOR gate**, and then uses it, along with the gates you already know, to turn rules written in words into circuits.

XNOR's name is XOR with an **N** for NOT added, and it works the same way as NAND and NOR: it works out what XOR would give and then flips the answer. XOR gives 1 when exactly one input is 1, which with two inputs means the inputs are different, so XNOR gives **1** when they're the **same**, both 0 or both 1. Put into words, XNOR's rule is that the inputs **match**.

On the canvas, an XNOR gate looks like an XOR gate (an OR shape with an extra curved line behind its back edge) plus the small circle at its point that NAND and NOR have, since that circle means NOT on any gate. Its two input pins are on the extra curved line and its output pin is just past the circle, and like every gate you've met so far, it has a card in the **Gate reminder**.

In the example, switches **A** and **B** are each wired to one of the XNOR gate's input pins, and its output pin is wired to light **Y**. Try it: set the switches all four ways, starting with both off, and watch **Y**. It's already on when you get here, since two switches that are both off match!

In everyday words, this rule often shows up as "**exactly when**". A bathroom fan might be meant to run exactly when the light is on. With the light and the fan both on, that rule is kept, and with both of them off it's kept too, so the only way to break it is for one of them to be on without the other, which is XNOR's rule with the light and the fan as its inputs. Math and logic books call the same rule "**if and only if**", as in "the fan runs if and only if the light is on", and the next step shows where that name comes from.

XNOR and AND both give 1 when both inputs are 1, and they agree in three rows out of four, which makes them pretty easy to mix up. They disagree when both inputs are 0: the inputs match there, so XNOR gives 1, but they aren't both 1, so AND gives 0.

| A   | B   | A XNOR B | A AND B |
| --- | --- | -------- | ------- |
| 0   | 0   | **1**    | **0**   |
| 0   | 1   | 0        | 0       |
| 1   | 0   | 0        | 0       |
| 1   | 1   | 1        | 1       |

So two switches that are both off still count as a match. Whenever a rule says "match" or "exactly when", the row with both switches off is the one to test, since it's the only row that tells XNOR and AND apart.

**With a keyboard:** Tab to a row of the **Truth table** and press Enter to try it.
