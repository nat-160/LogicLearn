# Numbers in binary

Before any adding, this walkthrough shows how bits make a number. Switch **A1** is wired straight to light **T**, for the twos place, and switch **A0** straight to light **O**, for the ones place, so each light shows the bit its switch is set to. Read together, **T** first and **O** last, the two lights show a 2-bit binary number, since binary puts the ones place last the same way everyday numbers do.

<!-- frames -->

- **A1 = 0, A0 = 0.** Both lights are off, showing 0 and 0, so the number is **00**: a 0 in both places, which is **0**.
- **A1 = 0, A0 = 1.** Only **O** is on, so the number is **01**: a 0 in the twos place and a 1 in the ones place, which is **1**.
- **A1 = 1, A0 = 0.** Now only **T** is on, so the number is **10**, which is **2**. It's the same single 1 as in the last frame, but in the twos place it's worth twice as much.
- **A1 = 1, A0 = 1.** Both lights are on, so the number is **11**, which is 2 + 1 = **3**, the biggest number two bits can show.
- **A1 = 1, A0 = 0** again, since this is what **1 + 1** comes to. One plus one is two, but the ones place can only hold a 0 or a 1, so it gets a **0** and a 1 is **carried** into the twos place, which makes **10**. That's why adding two bits always gives two bits of answer: a sum bit for the ones place and a carry bit for the twos place.
