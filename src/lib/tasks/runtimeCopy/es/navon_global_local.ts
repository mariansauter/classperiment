import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "Procesamiento global frente a local (tarea de Navon)",
        "You will see a large letter that is made up of smaller letters.": "Verás una letra grande formada por letras más pequeñas.",
        "Before each trial, an instruction will tell you to focus on either the ": "Antes de cada ensayo, una indicación te dirá si debes fijarte en la letra ",
        " letter or the ": " o en las letras ",
        " letters.": ".",
        "Identify whether the letter you are focusing on is an ": "Decide si la letra en la que te fijas es una ",
        " or an ": " o una ",
        ".": ".",
        "LARGE": "GRANDE",
        "SMALL": "PEQUEÑAS"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "GRANDE: responde según la letra grande. PEQUEÑAS: responde según las letras pequeñas."
    }),
    summary: section({
        "Global Precedence": "Precedencia global",
        "Interference Effect": "Efecto de interferencia",
        "Congruent RT": "TR congruente",
        "Global RT": "TR global",
        "Local RT": "TR local",
        "Local RT - Global RT": "TR local − TR global",
        "Incongruent RT - Congruent RT": "TR incongruente − TR congruente",
        "Time difference identifying Local vs Global targets": "Diferencia de tiempo entre objetivos locales y globales",
        "Interference from the distractor level": "Interferencia del nivel distractor"
    })
} satisfies TaskRuntimeCopyEntry
