import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Absent": "Absente",
        "Present": "Présente",
        "Rapid Visual Processing": "Traitement visuel rapide",
        "You will see short rapid streams of digits.": "Vous allez voir de courtes séries de chiffres qui défilent rapidement.",
        "Your job is to decide whether the target sequence ": "Indiquez si la séquence cible ",
        " appeared in the stream.": " est apparue dans la série."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "« Présent » seulement si 2, 4, 6 se sont suivis, dans cet ordre."
    })
} satisfies TaskRuntimeCopyEntry
