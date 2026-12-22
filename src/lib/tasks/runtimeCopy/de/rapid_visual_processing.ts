import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "Schnelle visuelle Verarbeitung",
        "You will see short rapid streams of digits.": "Du siehst kurze, schnelle Ziffernfolgen.",
        "Your job is to decide whether the target sequence ": "Deine Aufgabe ist es zu entscheiden, ob die Zielsequenz ",
        " appeared in the stream.": " in der Folge vorkam."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "„Vorhanden“ nur, wenn 2, 4, 6 direkt nacheinander kamen, in genau dieser Reihenfolge."
    })
} satisfies TaskRuntimeCopyEntry
