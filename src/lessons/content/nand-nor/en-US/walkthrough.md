# Not both, or exactly one?

NAND gives a 1 unless both of its inputs are 1, which sounds a lot like XOR's "exactly one". This walkthrough takes a NAND gate through all four rows, and in each one compares what it gives with what XOR would give on the same switches. This time the row with both switches off comes last instead of first, since it's the row where the two gates part ways.

<!-- frames -->

- **Both on.** Both wires into the NAND gate are thick, carrying 1s. Both inputs on is the one case "not both" rules out, so NAND gives **0**, the wire out to light **Y** is thin and Y is off. XOR gives 0 here as well, since two inputs on is more than exactly one.
- **Only B on.** The wire from **B** is still thick, but the wire from **A** is thin now, carrying a 0. The inputs aren't both 1 any more, so NAND gives **1**, the wire out to **Y** turns thick and Y lights up. XOR would give 1 too, as exactly one input is on.
- **Only A on.** This time the wire from **A** is thick and the wire from **B** is thin. That's still one input on and not both, so NAND gives **1** again, and so would XOR, since it makes no difference to either gate which of the two switches is the one that's on.
- **Both off.** Both wires into the gate are thin now. With neither input on, the inputs certainly aren't both on, so NAND still gives **1** and **Y** stays lit, while XOR would give **0**, as no inputs on isn't exactly one. That makes this the only row where the two gates disagree, and it's why a "not both" rule needs testing with both switches off: "neither" still counts as "not both".
