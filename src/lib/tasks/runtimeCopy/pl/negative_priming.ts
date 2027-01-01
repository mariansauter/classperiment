import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "Torowanie negatywne",
        "You will see two numbers on the screen at the same time: one ": "Na ekranie pojawiają się jednocześnie dwie liczby: jedna w kolorze ",
        " (Target) and one ": " (cel) i jedna w kolorze ",
        "GRAY": "SZARYM",
        " (Distractor).": " (dystraktor).",
        "Your task is to identify whether the ": "Zdecyduj, czy liczba w kolorze ",
        " number is ODD or EVEN.": " jest PARZYSTA, czy NIEPARZYSTA.",
        "ONLY pay attention to the BLUE number.": "Zwracaj uwagę TYLKO na liczbę w kolorze NIEBIESKIM.",
        "BLUE": "NIEBIESKIM",
        "ODD Target": "NIEPARZYSTA",
        "EVEN Target": "PARZYSTA"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "Oceniaj tylko niebieską liczbę: nieparzysta czy parzysta?"
    }),
    summary: section({
        "Negative Priming": "Torowanie negatywne",
        "NP RT - Control RT": "RT torowanie neg. − kontrola",
        "Control Trial RT": "RT (kontrolne)",
        "Negative Primed RT": "RT (torowane neg.)",
        "(Slower)": "(wolniej)",
        "Time taken longer to respond to a previously ignored distractor": "O ile dłużej trwa reakcja na bodziec, który przed chwilą był ignorowanym dystraktorem"
    })
} satisfies TaskRuntimeCopyEntry
