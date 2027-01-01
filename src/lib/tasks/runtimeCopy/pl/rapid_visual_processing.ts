import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "Szybkie przetwarzanie wzrokowe",
        "You will see short rapid streams of digits.": "Na ekranie pojawiają się krótkie, szybkie serie cyfr.",
        "Your job is to decide whether the target sequence ": "Zdecyduj, czy ciąg docelowy ",
        " appeared in the stream.": " pojawił się w serii."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "„Jest” tylko wtedy, gdy 2, 4, 6 pojawiły się bezpośrednio po sobie, w tej kolejności."
    })
} satisfies TaskRuntimeCopyEntry
