import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "Sostituzione simboli-cifre",
        "Use the visible code table to decide which digit matches the current symbol.": "Guarda la tabella dei codici e indica quale cifra corrisponde al simbolo attuale.",
        "The code table stays the same for the entire task. The mapping never changes.": "La tabella dei codici resta la stessa per tutto il compito. Le corrispondenze non cambiano mai.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "Rispondi il più velocemente possibile con i tasti delle cifre o con il tastierino 1-4 sullo schermo.",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "Rispondi il più velocemente possibile toccando il tastierino 1-4 sullo schermo, sotto il simbolo."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "Cerca il simbolo nella tabella dei codici e indica la cifra che c’è sotto."
    })
} satisfies TaskRuntimeCopyEntry
