# How signals travel

This walkthrough follows the signal from switch **A** along its wire to light **Y**, then looks at light **Z**, which has no wire at all.

<!-- frames -->

- Switch **A** is off, so it sends a **0** along its wire, which is drawn thin. Light **Y** gets that 0 and stays off, showing 0.
- Now **A** is on and sends a **1**. The wire carries the 1 to **Y**, so **Y** lights up and shows 1, and the wire is drawn thick for as long as it carries a 1.
- **A** is still on, but light **Z** has no wire, so nothing tells it 1 or 0 and it shows **?**, for unknown (X). That's a different thing from off, as an off light has a 0 coming in and Z has nothing coming in at all.
- **A** is back to 0, so **Y** shows 0 again, while **Z** still shows **?**, since no wire brings it anything. Every signal is a 1 or a 0, and a **?** means a wire is missing somewhere, so that's the first thing to look for when you see one.
