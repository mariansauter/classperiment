import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "Qualità dello stimolo",
        "You will see either the digit ": "Vedrai la cifra ",
        " or ": " oppure ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "Alcune cifre sono nitide, altre visivamente degradate. Indica quale cifra vedi, il più velocemente possibile, cercando di non sbagliare."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "2 → sinistra, 5 → destra, che la cifra sia nitida o no."
    })
} satisfies TaskRuntimeCopyEntry
