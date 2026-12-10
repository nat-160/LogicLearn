# OR: at least one

An **OR gate** has two input pins and one output pin, the same as AND, but its rule is that the output is **1** when **at least one** of its inputs is 1. "At least one" means one or more, so either input on is enough, and both on counts as well. The only way to get a 0 out of an OR gate is with every input at 0.

A doorbell with a button at the front door and another at the back door works this way: pressing either button rings the bell, and if someone happens to press both at the same time, it still rings.

In the example, switches **A** and **B** are each wired to one of the OR gate's inputs, and the gate's output is wired to light **Y**. Try it: set the switches all four ways, starting with both off, and watch **Y**.

You should get this, writing the gate's output as **A OR B**:

| A   | B   | A OR B |
| --- | --- | ------ |
| 0   | 0   | 0      |
| 0   | 1   | 1      |
| 1   | 0   | 1      |
| 1   | 1   | 1      |

That's three rows with **Y** on, where AND only had one, and the one row that leaves **Y** off is the row with both switches off.

**With a keyboard:** Tab to a row of the **Truth table** and press Enter to try it.
