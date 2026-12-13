# What is a logic gate?

Computers work with signals that are always 1 or 0, like the ones you sent from switches to lights in Lesson 1. A wire carries a signal along without changing it, though, so with only switches and lights, the most a light can do is copy a switch. The parts that actually work something out are called logic gates.

A **logic gate** (or just **gate**) is a part that takes one or more signals in and sends one signal out, and each kind of gate has its own **rule** that decides what the signal going out will be. A switch only has an output pin and a light only has an input pin, but a gate has both: signals come in at its input pins, and its result leaves from its output pin.

The example has the simplest gate there is, the **NOT gate**, which has one input pin and one output pin. Switch **A** is wired to the gate's input, and the gate's output is wired to light **Y**.

Try it: tap switch **A** a few times and watch light **Y**. You might notice that Y is already on before you touch anything, even though A is off!

The NOT gate's rule is that its output is the **opposite** of its input, so a 0 coming in sends a 1 out, and a 1 coming in sends a 0 out. The wires show it too, since whenever the wire from A is thin, carrying a 0, the wire from the gate to Y is thick, carrying a 1, and the other way around. Written down, the gate's output is **NOT A**, which you can read as "the opposite of A":

| A   | NOT A |
| --- | ----- |
| 0   | 1     |
| 1   | 0     |

Y is wired to the gate's output, so the **Truth table** has the same two rows, with **Y** where this table has NOT A.
