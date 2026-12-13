# Voting machine

Three judges, **A**, **B** and **C**, vote on each act in a talent show, and this machine shows whether the act goes through to the next round.

- Each judge has a switch, which they turn on (1) for a yes vote and leave off (0) for a no.
- Light **Y** shows the result: on means the vote passes, and off means it fails.

The brief only settles two cases. If nobody votes yes, the vote fails, and if all three judges vote yes, it passes.

**You decide** the rest, which is the six open rows in **Your rule**, all the ways the judges can disagree. Does one yes vote pass, or does it take two, which is a **majority** of the three? Maybe it has to be all three, or maybe one judge gets a **veto**, meaning a no from them makes the vote fail whatever the other two say. Contests use all kinds of rules, so pick the one that seems fairest to you, and be ready to explain it.

<!-- hints -->

- Read **Your rule** one row at a time and note which votes pass, the rows where **Y** is 1. Those are the only rows where your circuit should light **Y**.
- Your rule has to depend on all three judges, so for each judge, there should be a row where changing only their vote changes **Y**. If a judge never makes a difference, why have them on the panel?
- Put your rule into words first, then turn the words into gates. For a majority, which pairs of judges could pass a vote between them?
