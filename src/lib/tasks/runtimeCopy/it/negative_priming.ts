import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "Priming negativo",
        "You will see two numbers on the screen at the same time: one ": "Sullo schermo vedrai due numeri insieme: uno ",
        " (Target) and one ": " (bersaglio) e uno ",
        "GRAY": "GRIGIO",
        " (Distractor).": " (distrattore).",
        "Your task is to identify whether the ": "Indica se il numero ",
        " number is ODD or EVEN.": " è DISPARI o PARI.",
        "ONLY pay attention to the BLUE number.": "Guarda SOLO il numero BLU.",
        "BLUE": "BLU",
        "ODD Target": "Bersaglio DISPARI",
        "EVEN Target": "Bersaglio PARI"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "Conta solo il numero blu: dispari o pari?"
    }),
    summary: section({
        "Negative Priming": "Priming negativo",
        "NP RT - Control RT": "TR NP - TR controllo",
        "Control Trial RT": "TR prove di controllo",
        "Negative Primed RT": "TR priming negativo",
        "(Slower)": "(più lento)",
        "Time taken longer to respond to a previously ignored distractor": "Tempo in più per rispondere a un distrattore ignorato poco prima"
    })
} satisfies TaskRuntimeCopyEntry
