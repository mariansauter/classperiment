import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "Task switching (cambio di compito)",
        "You will see a letter and a number paired together (e.g., ": "Vedrai una lettera e un numero in coppia (per es. ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "La coppia compare su uno sfondo colorato, che ti dice quale dei due compiti svolgere:",
        "BLUE BACKGROUND:": "SFONDO BLU:",
        " Ignore the number. Identify the ": " ignora il numero e classifica la ",
        "Letter": "lettera",
        " (Vowel vs Consonant).": " (vocale o consonante).",
        "ORANGE BACKGROUND:": "SFONDO ARANCIONE:",
        " Ignore the letter. Identify the ": " ignora la lettera e classifica il ",
        "Number": "numero",
        " (Odd vs Even).": " (dispari o pari).",
        " or ": " o ",
        "Vowel ": "Vocale ",
        "Consonant ": "Consonante ",
        "Odd ": "Dispari ",
        "Even ": "Pari ",
        "OR": "OPPURE"
    }),
    runner: section({
        "Vowel": "Vocale",
        "Consonant": "Consonante"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "Tempo in più quando la regola cambia rispetto a quando si ripete",
        "Switch RT - Repeat RT": "TR cambio - TR ripetizione",
        "Repeat Task RT": "TR compito ripetuto",
        "Switch Task RT": "TR cambio di compito",
        "(Slower)": "(più lento)"
    })
} satisfies TaskRuntimeCopyEntry
