import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "Procesamiento visual rápido",
        "You will see short rapid streams of digits.": "Verás series cortas de dígitos que pasan muy deprisa.",
        "Your job is to decide whether the target sequence ": "Tienes que decidir si la secuencia objetivo ",
        " appeared in the stream.": " aparece en la serie."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "“Presente” solo si 2, 4, 6 aparecieron seguidos y en ese orden."
    })
} satisfies TaskRuntimeCopyEntry
