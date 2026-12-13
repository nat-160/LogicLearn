# Door alarm

This alarm looks after the front door of a house, and it has three inputs and one light:

- **D** is a switch that's on (1) while the door is open, and off (0) while it's shut.
- **P** is the **panic button**, for someone at home who needs help in a hurry. It's a **push button**, a kind of input the lessons haven't used yet: it sends a 1 only while you hold it down, and goes back to 0 as soon as you let go.
- **R** is a switch that's on while the alarm is set, which people do when they go out or go to bed, and off while it isn't.
- Light **L** is the alarm itself, so while **L** is on, the alarm is sounding.

Most of the rule is decided already. While the alarm is set, opening the door sounds it, and so does pressing the panic button, or both at once. While the alarm isn't set, opening the door on its own doesn't sound it, since people come and go all day. With the door shut and nobody pressing panic, it stays quiet whether it's set or not.

**You decide:** does the panic button work while the alarm isn't set? That's the two open rows in **Your rule**, the ones where **P** is 1 and **R** is 0. A panic button that always works is there whenever someone needs it, but it also sounds the alarm every time somebody presses it by mistake, so there's a case for either answer. Choose the one you'd want in your own home, and be ready to say why.

To try a row with **P** at 1, hold **P** down and watch **L**. Tapping a row of the **Truth table** sets **P** as well, which is the easier way when you want **P** at 1 along with other inputs.

**With a keyboard:** Tab to **P** and hold down Space or Enter, and **P** stays at 1 until you let go of the key.

<!-- hints -->

- Go down **Your rule** one row at a time and find the rows where **L** is 1. Your circuit has to turn **L** on in exactly those rows and leave it off in all the others.
- Split the rows into two groups: the four where the alarm is set (**R** = 1), and the four where it isn't (**R** = 0). In each group, what has to happen for **L** to come on?
- Now put your rule into one sentence, the way Lesson 3 put **(A AND B) OR C** into words: "Y is on when A and B are both on, or when C is on". Each "and" in your sentence becomes an AND gate, and each "or" an OR gate.
