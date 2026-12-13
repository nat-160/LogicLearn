# How many rows?

In this lesson you'll work out a circuit's whole truth table yourself, from the circuit alone, before it shows you any values. The first thing to know is how many rows the table needs.

You've counted rows before: two switches can be set 2 × 2 = **4** ways, and three switches 2 × 2 × 2 = **8** ways. Every switch you add **doubles** the number of rows, since each row you already had now comes up twice, once with the new switch at 0 and once with it at 1, so a fourth switch would make it 16. With **n** switches, that's 2 multiplied by itself n times, which is written **2ⁿ**, and it grows pretty quickly: a circuit with 10 switches would need 1,024 rows!

Knowing how many rows there are only helps if you can list them all without missing one or writing one twice, so truth tables put their rows in **counting order**. Read the switches in each row as one number, **A** first, so that A = 1, B = 0, C = 1 reads as 101. In counting order the rows go 000, 001, 010, 011, 100, 101, 110, 111, which are the numbers 0 to 7 written in binary. You don't need to know binary to write them, though, since there's a pattern going down the table: **C** changes on every row, **B** every two rows, and **A** every four. The first row is always the one with every switch at 0, which, as Lesson 2 said, is the row people skip most often.

The example is **(A AND B) OR C**, the circuit you built from its table in Lesson 3, and its **Truth table** lists all eight rows in counting order. Try it: pick a row, work out **Y** one gate at a time the way you tested rows in Lesson 3, then set the switches to that row and see whether **Y** agrees with you. The next three steps ask for the same thing, except that the circuit keeps its values hidden until you've worked out every row yourself.

**With a keyboard:** Tab to a row of the **Truth table** and press Enter to try it.
