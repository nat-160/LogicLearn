# OR or XOR?

XOR gives a 1 when exactly one of its inputs is 1. This walkthrough takes it through all four rows, starting with both switches off, and in each row compares what it gives with what OR would give on the same switches.

<!-- frames -->

- **Both off.** Both wires into the XOR gate are thin, carrying 0s. XOR needs exactly one input to be 1, and here neither is, so it gives **0** and light **Y** stays off. OR would give 0 as well, since it needs at least one.
- **Only B on.** The wire from **B** is thick now, carrying a 1, while the wire from **A** is still thin. That's exactly one input on, so XOR gives **1** and **Y** lights up, which is what OR would do too.
- **Only A on.** This time the wire from **A** is thick and the wire from **B** is thin. It's still exactly one input on, so XOR gives **1** again, the same as OR would, since neither gate cares which of the two switches is the one that's on.
- **Both on.** Both wires into the gate are thick now. Two inputs on is one too many for XOR, so it gives **0** and **Y** goes dark. OR would give **1** here, as two is still at least one, which makes this the only row of the four where the two gates disagree.
- **Both on, one more time.** This is the row to remember. When a rule says "or", ask whether both at once is allowed: if it is, the rule is OR, and if it isn't, it's XOR. Either way, test the row with both switches on, since it's the only row that shows which of the two you've built.
