import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "Compito di Simon",
        "You will see a colored circle appear on either the left or right side of the screen.": "Sul lato sinistro o destro dello schermo compare un cerchio colorato.",
        "Your task is to respond to the ": "Rispondi al ",
        "COLOR": "COLORE",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " del cerchio, il più velocemente possibile, cercando di non sbagliare. Non badare a dove compare.",
        " Blue": " Blu",
        " Green": " Verde"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "Blu → sinistra, verde → destra, ovunque compaia il cerchio."
    })
} satisfies TaskRuntimeCopyEntry
