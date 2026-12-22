import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "Visuelle Suchaufgabe",
        "You will see a grid containing several shapes.": "Du siehst ein Raster mit mehreren Formen.",
        "Your task is to determine whether a ": "Deine Aufgabe ist es zu entscheiden, ob ein ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " VORHANDEN oder NICHT VORHANDEN ist, und zwar so schnell und genau wie möglich.",
        "Blue Circle": "blauer Kreis",
        "← Absent": "← Nicht vorhanden",
        "Present →": "Vorhanden →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "Vorhanden, wenn du einen blauen Kreis siehst, sonst Nicht vorhanden."
    }),
    summary: section(
        {
            "Feature Slope": "Merkmalssteigung",
            "Conjunction Slope": "Konjunktionssteigung",
            "ms / item": "ms / Item",
            "Reaction time increase per additional item": "RT-Anstieg pro zusätzlichem Item"
        },
        {
            "Error Rate: ": "Fehlerquote: ",
            "Conjunction: ": "Konjunktion: ",
            "Feature: ": "Merkmal: "
        }
    )
} satisfies TaskRuntimeCopyEntry
