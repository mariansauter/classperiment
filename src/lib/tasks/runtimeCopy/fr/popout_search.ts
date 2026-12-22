import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "Tâche de recherche visuelle",
        "You will see a grid containing several shapes.": "Vous allez voir une grille de plusieurs formes.",
        "Your task is to determine whether a ": "Indiquez le plus vite possible, en évitant les erreurs, si un ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " est PRÉSENT ou ABSENT.",
        "Blue Circle": "cercle bleu",
        "← Absent": "← Absent",
        "Present →": "Présent →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "Présent si vous voyez un cercle bleu, sinon Absent."
    }),
    summary: section(
        {
            "Feature Slope": "Pente (trait)",
            "Conjunction Slope": "Pente (conjonction)",
            "ms / item": "ms / item",
            "Reaction time increase per additional item": "Hausse du TR par item supplémentaire"
        },
        {
            "Error Rate: ": "Erreurs : ",
            "Conjunction: ": "Conjonction : ",
            "Feature: ": "Trait : "
        }
    )
} satisfies TaskRuntimeCopyEntry
