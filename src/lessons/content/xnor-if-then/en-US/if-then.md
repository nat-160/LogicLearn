# If … then

Lots of rules and promises are written as "**if** this, **then** that". Suppose you tell a friend, "If it rains, then I'll bring an umbrella." The rain is the "if" part of the promise, and bringing the umbrella is the "then" part. The day can go four ways, and in each one the promise is either kept or **broken**:

- It rains and you bring the umbrella: kept.
- It rains and you don't bring it: broken.
- It stays dry and you bring the umbrella anyway: kept, since you didn't promise anything about dry days.
- It stays dry and you leave the umbrella at home: kept as well.

So the promise is broken in just one case, when the "if" part happens and the "then" part doesn't. When the "if" part doesn't happen, it's called a **false "if"**, and a false "if" never breaks the rule, whatever the "then" part does.

With switches, the rule **if A then B** gives 1 in every row that keeps it and 0 in the one row that breaks it, with **A** on and **B** off:

| A   | B   | if A then B |
| --- | --- | ----------- |
| 0   | 0   | 1           |
| 0   | 1   | 1           |
| 1   | 0   | **0**       |
| 1   | 1   | 1           |

"If A then B" can sound a lot like "A and B", and with **A** on, the two do give the same answers. They disagree in the two rows with **A** off, where AND gives 0 but a false "if" keeps the rule, so whenever a rule has an "if" in it, test the rows where the "if" is false.

There's no gate for "if … then", but the rule can be built from two gates you know. In the example, switch **A** goes into a NOT gate, and the NOT gate's output goes into an OR gate. Switch **B** goes into the OR gate's other input, and the OR gate's output goes to light **Y**, so written with gate names, **Y** is **(NOT A) OR B**. When **A** is 0, the NOT gate sends a 1 to the OR gate, and one input at 1 is enough for OR, so **Y** is 1 whatever **B** is. When **A** is 1, the NOT gate sends a 0, which leaves **Y** the same as **B**, so the rule is only kept if **B** is on too.

Try it: set the switches all four ways, starting with both off, and check each row against the table.

This also explains the name "if and only if" from the last step. "A if and only if B" is two of these rules at once, "if A then B" and "if B then A", and the only rows that keep both are the ones where **A** and **B** match, which is XNOR's rule.

**With a keyboard:** Tab to a row of the **Truth table** and press Enter to try it.
