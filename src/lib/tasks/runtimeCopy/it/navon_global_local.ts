import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "Elaborazione globale vs locale (compito di Navon)",
        "You will see a large letter that is made up of smaller letters.": "Vedrai una lettera grande formata da lettere più piccole.",
        "Before each trial, an instruction will tell you to focus on either the ": "Prima di ogni prova un’indicazione ti dice se concentrarti sulla lettera ",
        " letter or the ": " o sulle lettere ",
        " letters.": ".",
        "Identify whether the letter you are focusing on is an ": "Indica se la lettera su cui ti concentri è una ",
        " or an ": " o una ",
        ".": ".",
        "LARGE": "GRANDE",
        "SMALL": "PICCOLE"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "GRANDE: rispondi in base alla lettera grande. PICCOLE: rispondi in base alle lettere piccole."
    }),
    summary: section({
        "Global Precedence": "Precedenza globale",
        "Interference Effect": "Effetto di interferenza",
        "Congruent RT": "TR congruente",
        "Global RT": "TR globale",
        "Local RT": "TR locale",
        "Local RT - Global RT": "TR locale - TR globale",
        "Incongruent RT - Congruent RT": "TR incongruente - TR congruente",
        "Time difference identifying Local vs Global targets": "Differenza di tempo tra bersagli locali e globali",
        "Interference from the distractor level": "Interferenza dal livello distrattore"
    })
} satisfies TaskRuntimeCopyEntry
