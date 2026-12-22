import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "Donders-Reaktionstypen",
        "You will complete three short blocks:": "Du bearbeitest drei kurze Blöcke:",
        "Simple RT:": "Einfache RT:",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " drücke J (oder die Leertaste), sobald der blaue Kreis erscheint. Andere Tasten haben keine Funktion.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " tippe auf die rechte (Go-)Taste, sobald der blaue Kreis erscheint. Die linke Taste hat keine Funktion.",
        "Go / No-Go:": "Go / No-Go:",
        " press J for the blue circle. Do not press anything for the orange circle.": " drücke J beim blauen Kreis. Beim orangen Kreis drückst du nichts.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " tippe beim blauen Kreis auf die rechte (Go-)Taste. Beim orangen Kreis tippst du nichts.",
        "Choice RT:": "Wahl-RT:",
        " press F for a left arrow (<) and J for a right arrow (>).": " drücke F bei einem Pfeil nach links (<) und J bei einem Pfeil nach rechts (>).",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " tippe bei einem Pfeil nach links (<) auf die linke Taste und bei einem Pfeil nach rechts (>) auf die rechte Taste.",
        "Each block starts with a short practice round that is not scored.": "Jeder Block beginnt mit einer kurzen Übungsrunde, die nicht gewertet wird."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "Blauer Kreis → Go. Oranger Kreis → nichts drücken.",
        "< → left, > → right.": "< → links, > → rechts."
    }),
    summary: section(
        {
            "Choice: ": "Wahl: ",
            "No-Go: ": "No-Go: "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "Kosten: "
        }
    )
} satisfies TaskRuntimeCopyEntry
