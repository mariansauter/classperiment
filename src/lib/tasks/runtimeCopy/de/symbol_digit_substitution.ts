import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "Symbol-Ziffern-Substitution",
        "Use the visible code table to decide which digit matches the current symbol.": "Nutze die sichtbare Codetabelle, um zu entscheiden, welche Ziffer zum aktuellen Symbol gehört.",
        "The code table stays the same for the entire task. The mapping never changes.": "Die Codetabelle bleibt während der gesamten Aufgabe gleich. Die Zuordnung ändert sich nie.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "Reagiere so schnell wie möglich und nutze dazu die Zahlentasten oder das Bildschirm-Ziffernfeld 1-4.",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "Reagiere so schnell wie möglich, indem du auf das Bildschirm-Ziffernfeld 1-4 unter dem Symbol tippst."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "Such das Symbol in der Codetabelle und gib die Ziffer darunter an."
    })
} satisfies TaskRuntimeCopyEntry
