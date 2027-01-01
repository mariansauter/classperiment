import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "Wykrywanie zmian",
        "You will briefly see an array of colored squares.": "Na krótko pojawia się układ kolorowych kwadratów.",
        "Then, the screen will go blank for a short moment.": "Potem ekran przez chwilę jest pusty.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "Następnie pojawia się kolejny układ kwadratów. Zdecyduj, czy oba układy są dokładnie ",
        " as the first, or if one square has a ": " (żaden kwadrat nie zmienił koloru), czy ",
        " color.": " (jeden kwadrat zmienił kolor).",
        "← Same": "← Takie same",
        "Different →": "Różne →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "Takie same, jeśli żaden kwadrat nie zmienił koloru. Różne, jeśli jeden zmienił kolor."
    }),
    summary: section({
        "Visual WM Capacity": "Wzrokowa pamięć robocza",
        "Cowan's K Capacity": "Pojemność K według Cowana",
        "Set Size 2": "2 elementy",
        "Set Size 4": "4 elementy",
        "Set Size 6": "6 elementów",
        "items": "elem.",
        // established abbreviation, kept as-is in German
        "ACC": "poprawnych"
    })
} satisfies TaskRuntimeCopyEntry
