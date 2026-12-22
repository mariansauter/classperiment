import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "Traitement global et local (tâche de Navon)",
        "You will see a large letter that is made up of smaller letters.": "Vous allez voir une grande lettre formée de petites lettres.",
        "Before each trial, an instruction will tell you to focus on either the ": "Avant chaque essai, une consigne vous indique de vous concentrer soit sur la ",
        " letter or the ": " lettre, soit sur les ",
        " letters.": " lettres.",
        "Identify whether the letter you are focusing on is an ": "Indiquez si la lettre sur laquelle vous vous concentrez est un ",
        " or an ": " ou un ",
        ".": ".",
        "LARGE": "GRANDE",
        "SMALL": "PETITES"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "GRANDE : répondez pour la grande lettre. PETITES : répondez pour les petites lettres."
    }),
    summary: section({
        "Global Precedence": "Précédence globale",
        "Interference Effect": "Effet d’interférence",
        "Congruent RT": "TR congruent",
        "Global RT": "TR global",
        "Local RT": "TR local",
        "Local RT - Global RT": "TR local − TR global",
        "Incongruent RT - Congruent RT": "TR incongruent − TR congruent",
        "Time difference identifying Local vs Global targets": "Écart de temps entre cibles locales et globales",
        "Interference from the distractor level": "Interférence venant du niveau distracteur"
    })
} satisfies TaskRuntimeCopyEntry
