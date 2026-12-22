import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "Veränderungsentdeckungs-Aufgabe",
        "You will briefly see an array of colored squares.": "Du siehst kurz ein Feld aus farbigen Quadraten.",
        "Then, the screen will go blank for a short moment.": "Danach wird der Bildschirm für einen kurzen Moment leer.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "Dann erscheint ein weiteres Feld aus Quadraten. Deine Aufgabe ist es zu entscheiden, ob dieses zweite Feld genau ",
        " as the first, or if one square has a ": " wie das erste ist oder ob ein Quadrat eine ",
        " color.": " Farbe hat.",
        "← Same": "← Gleich",
        "Different →": "Verschieden →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "Gleich, wenn jedes Quadrat seine Farbe behalten hat, Verschieden, wenn sich eines verändert hat."
    }),
    summary: section({
        "Visual WM Capacity": "Visuelle Arbeitsgedächtniskapazität",
        "Cowan's K Capacity": "Kapazität K nach Cowan",
        "Set Size 2": "Set-Größe 2",
        "Set Size 4": "Set-Größe 4",
        "Set Size 6": "Set-Größe 6",
        "items": "Elemente",
        // established abbreviation, kept as-is in German
        "ACC": "ACC"
    })
} satisfies TaskRuntimeCopyEntry
