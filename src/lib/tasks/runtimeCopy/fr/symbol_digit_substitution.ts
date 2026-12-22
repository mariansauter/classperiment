import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "Substitution symboles-chiffres",
        "Use the visible code table to decide which digit matches the current symbol.": "Servez-vous de la table de codage affichée pour trouver le chiffre qui correspond au symbole actuel.",
        "The code table stays the same for the entire task. The mapping never changes.": "La table de codage reste la même pendant toute la tâche. Les correspondances ne changent jamais.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "Répondez le plus vite possible, avec les touches des chiffres ou le pavé 1-4 à l’écran.",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "Répondez le plus vite possible en appuyant sur le pavé 1-4 à l’écran, sous le symbole."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "Repérez le symbole dans la table de codage et donnez le chiffre indiqué en dessous."
    })
} satisfies TaskRuntimeCopyEntry
