import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "Processamento visual rápido",
        "You will see short rapid streams of digits.": "Você vai ver séries curtas e rápidas de dígitos.",
        "Your job is to decide whether the target sequence ": "Decida se a sequência-alvo ",
        " appeared in the stream.": " apareceu na série."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "“Presente” só se 2, 4, 6 apareceram em sequência, nessa ordem."
    })
} satisfies TaskRuntimeCopyEntry
