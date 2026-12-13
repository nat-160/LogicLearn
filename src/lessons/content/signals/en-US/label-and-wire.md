# Label and wire

Every input and output has a **label**, a short name such as **A** or **Y**. The **Truth table** names its columns by these labels and **Check** finds parts by them, so a light labelled L1 can't count as light Y, however well it's wired.

This step starts with switches **A** and **B** and two lights labelled **L1** and **L2**. All four parts are already here, so there's no **Parts** list this time.

**Your task:** rename light **L1** to **Y** and light **L2** to **Z**, then connect switch **A** to light **Y** and switch **B** to light **Z**.

- **Rename a light:** tap the light to select it, and a **Label** box appears in the **Light** panel. Type the new label as a capital letter, since labels have to match exactly, then press Enter or tap somewhere else.
- **Connect:** the small dot on the edge of a part is its **pin**, where a wire starts or ends. A switch's pin is its output and a light's pin is its input. Tap the pin on **A**, then the pin on **Y**, and a wire appears between them. Do the same for **B** and **Z**.

As soon as a light has its new label, the **Truth table** adds a column for what the task wants, **Y wanted** or **Z wanted**. Two switches can be set four ways, so try all four rows (tapping a row sets the switches to it) and make sure each light matches its wanted column in every row before you press **Check**.

**With a keyboard:** Tab to light **L1** and press Enter to select it, then Tab on to the **Label** box, type Y and press Enter. Do the same for **L2**. For the wires, open **View and edit connections**, choose **Switch A** under **From output** and **Light Y** under **To input**, and press **Connect**, then do the same for **B** and **Z**. To try a row, Tab to it in the **Truth table** and press Enter.

<!-- hints -->

- Start with the labels, since **Check** looks for a light labelled **Y** and a light labelled **Z**, capital letters and all. Tap the light itself, away from its pin, to bring up its **Label** box.
- Each light copies one switch, so each one needs a wire of its own. Which switch goes with **Y**, and which with **Z**?
- Tap each of the four rows of the **Truth table** and compare the columns. In every row Y should match A and Z should match B, and a **?** in a light's column means that light has no wire yet.
