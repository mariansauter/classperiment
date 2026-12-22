import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "Elaborazione visiva rapida (RVP)",
        "You will see short rapid streams of digits.": "Vedrai brevi serie rapide di cifre.",
        "Your job is to decide whether the target sequence ": "Decidi se la sequenza bersaglio ",
        " appeared in the stream.": " è comparsa nella serie."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "«Presente» solo se 2, 4, 6 sono comparsi di fila, in quest’ordine."
    })
} satisfies TaskRuntimeCopyEntry
