# Your project

This project uses a part you haven't wired up before, the **seven-segment display**, which is the kind of number display you'll see on a microwave or an alarm clock. It draws each digit with up to seven short bars called **segments**, and each segment is named with a letter from **a** to **g**. The letters go clockwise around the outside: **a** across the top, **b** and **c** down the right side, **d** across the bottom, and **e** and **f** up the left side. That leaves **g**, the bar across the middle.

Each segment has an input pin of its own, so the display is really seven lights in one part: a 1 on a segment's pin lights that segment, and a 0 leaves it dark. A digit is just a pattern of lit segments. A **1**, for example, is **b** and **c** on their own, the two bars on the right, and a **0** is every segment except **g**, so the bar across the middle is the only one left dark.

In this project, two switches, **A** and **B**, set a number from 0 to 3, and the display shows it. The switches give the number in **binary**, which is how computers write numbers, using only the digits 0 and 1, and each of those digits is called a **bit**. A 2-bit number has a twos place and a ones place, and here **A** is the twos bit and **B** is the ones bit. So with **A** written first, **00** is 0, **01** is 1, **10** is 2 and **11** is 3, since 2 + 1 = 3. Those are also the four rows of a truth table for **A** and **B**, in counting order.

Each number always lights the same segments, so the display's whole truth table is decided before you start, and the next step shows it as **The rule**. Every segment gets a column of its own, named with the display's label, **D**, and the segment's letter, so the columns go from **D.a** to **D.g**. That's seven outputs, which is more than any circuit you've built so far, so you'll take them one at a time.

You can build it from any of the seven gates you know, and each of them has a card in the **Gate reminder**. When it's built, press **Check my project**. That gives you a **checklist** of what the project needs, and the project is finished when every line on it says **Done**.
