import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "Amorçage négatif",
        "You will see two numbers on the screen at the same time: one ": "Deux nombres apparaissent en même temps à l’écran : l’un ",
        " (Target) and one ": " (la cible), l’autre ",
        "GRAY": "GRIS",
        " (Distractor).": " (le distracteur).",
        "Your task is to identify whether the ": "Indiquez si le nombre ",
        " number is ODD or EVEN.": " est IMPAIR ou PAIR.",
        "ONLY pay attention to the BLUE number.": "Regardez UNIQUEMENT le nombre BLEU.",
        "BLUE": "BLEU",
        "ODD Target": "Cible IMPAIRE",
        "EVEN Target": "Cible PAIRE"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "Seul le nombre bleu compte : impair ou pair ?"
    }),
    summary: section({
        "Negative Priming": "Amorçage négatif",
        "NP RT - Control RT": "TR amorcé − contrôle",
        "Control Trial RT": "TR essais contrôle",
        "Negative Primed RT": "TR amorçage négatif",
        "(Slower)": "(plus long)",
        "Time taken longer to respond to a previously ignored distractor": "Temps de réaction supplémentaire face à un distracteur ignoré juste avant"
    })
} satisfies TaskRuntimeCopyEntry
