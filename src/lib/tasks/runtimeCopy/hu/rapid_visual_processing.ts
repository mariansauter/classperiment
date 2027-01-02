import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "Gyors vizuális feldolgozás",
        "You will see short rapid streams of digits.": "Rövid, gyors számjegysorozatok jelennek meg.",
        "Your job is to decide whether the target sequence ": "Döntsd el, hogy a ",
        " appeared in the stream.": " számsor szerepelt-e a sorozatban."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "A „Van” csak akkor helyes, ha a 2, 4, 6 közvetlenül egymás után, ebben a sorrendben jelent meg."
    })
} satisfies TaskRuntimeCopyEntry
