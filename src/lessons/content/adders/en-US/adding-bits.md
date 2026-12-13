# Adding in binary

Computers add numbers with logic gates, and in this lesson you'll build the circuits that do it. A signal is always 0 or 1, so computers write numbers in **binary**, which uses just those two digits, and each digit of a binary number is called a **bit**.

In everyday numbers, each place is worth ten times as much as the one before it, which is why the place after the ones place is the tens place. Binary numbers have places too, but each one is worth only **twice** the one before, so binary has a ones place, a twos place, a fours place, an eights place and so on. The binary number **101**, for example, has a 1 in the fours place, a 0 in the twos place and a 1 in the ones place, so it's 4 + 1 = **5**.

Adding two bits has four cases, one for each row of a truth table with switches **A** and **B**:

- 0 + 0 = 0
- 0 + 1 = 1
- 1 + 0 = 1
- 1 + 1 = 2, which is **10** in binary

There's no digit 2 in binary, so 1 + 1 works the same way as 5 + 5 in everyday numbers: the answer is too big for the ones place, so you write **0** there and **carry** a 1 into the next place, which in binary is the twos place. (Lesson 7 used + for OR, where 1 + 1 comes out as 1, but in this lesson + means adding numbers, so 1 + 1 is two.)

So adding two bits gives an answer two bits long: the **sum bit**, **S**, for the ones place, and the **carry bit**, **C**, for the twos place. Read together as **C S**, the two output columns of this table are the answer in binary, so the last row reads **10**, which is two.

| A   | B   | C (carry) | S (sum) |
| --- | --- | --------- | ------- |
| 0   | 0   | 0         | 0       |
| 0   | 1   | 0         | 1       |
| 1   | 0   | 0         | 1       |
| 1   | 1   | 1         | 0       |

Each output column, looked at on its own, is the truth table of a gate you already know. Before you go on, work out which gate goes with each column, since the next step asks you to build this table. If you'd like every gate's truth table in front of you, they're on the cards in the **Gate reminder**.
