import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "Negatives Priming",
        "You will see two numbers on the screen at the same time: one ": "Du siehst gleichzeitig zwei Zahlen auf dem Bildschirm: eine ",
        " (Target) and one ": " (Ziel) und eine ",
        "GRAY": "GRAUE",
        " (Distractor).": " (Distraktor).",
        "Your task is to identify whether the ": "Deine Aufgabe ist es zu entscheiden, ob die ",
        " number is ODD or EVEN.": " Zahl UNGERADE oder GERADE ist.",
        "ONLY pay attention to the BLUE number.": "Achte NUR auf die BLAUE Zahl.",
        "BLUE": "BLAUE",
        "ODD Target": "UNGERADES Ziel",
        "EVEN Target": "GERADES Ziel"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "Achte nur auf die blaue Zahl: ungerade oder gerade?"
    }),
    summary: section({
        "Negative Priming": "Negatives Priming",
        "NP RT - Control RT": "NP-RT - Kontroll-RT",
        "Control Trial RT": "RT Kontrolldurchgänge",
        "Negative Primed RT": "RT negativ geprimt",
        "(Slower)": "(langsamer)",
        "Time taken longer to respond to a previously ignored distractor": "Zusätzliche Reaktionszeit auf einen zuvor ignorierten Distraktor"
    })
} satisfies TaskRuntimeCopyEntry
