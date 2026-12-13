# Challenge: a 2-bit adder

This challenge adds two numbers that are two bits long. The first is **A1 A0** and the second is **B1 B0**, where the number in each label is the bit's place, counting from 0: **A0** and **B0** are the ones bits, and **A1** and **B1** are the twos bits. So each number can be anything from 0, which is 00, up to 3, which is 11.

The answer can be as big as 3 + 3 = 6, which is **110** in binary, so it needs three bits: **S0** for the ones place, **S1** for the twos place and **S2** for the fours place. **S2** is the last carry, the one out of the twos place.

For example, 3 + 1 is **11** + **01**. In the ones place, 1 + 1 is 10, so **S0** is 0 and a 1 is carried into the twos place. There, 1 + 0 plus the carried 1 makes 10 again, so **S1** is 0 and the carry goes on to **S2**, which makes the answer **100**, or 4.

**Your task:** make lights **S2**, **S1** and **S0** show **A1 A0** + **B1 B0** in binary, for every setting of the four switches.

This challenge is **predict-first**. Until you press **Check**, the switches are the only values you can see: the three lights show **?** whether they're wired or not, and every wire is drawn the same. The **Truth table** stays hidden as well.

So start on paper. Four switches can be set 16 ways, one for each pair of numbers from 0 to 3, so write down all 16 sums with their answers as **S2 S1 S0**. Then build the circuit one place at a time, the way you'd add on paper. Once it's built, take each row of your list through your circuit one gate at a time, writing down each gate's output as you go, since that's a lot to keep track of over 16 rows, and make sure the lights come out the way your list says before you press **Check**.

After your first **Check**, the values and the **Truth table** appear whether the circuit is right or not, with any wrong rows marked. The table lists the switches and lights by their labels, **A0** before **A1** and **S0** before **S2**, so read each number from the labels instead of straight across the row.

**With a keyboard:** add gates from the **Parts** list with Enter, and make the wires in **View and edit connections**. Each gate in the lists has a number after its name, so you can tell two gates of the same kind apart.

<!-- hints -->

- Add one place at a time, the way you would on paper, starting with the ones place, **A0** + **B0**. Nothing is carried into the ones place, so which of this lesson's circuits is enough for it?
- The twos place has three bits to add: **A1**, **B1** and the carry from the ones place. Which circuit from the last step adds three bits?
