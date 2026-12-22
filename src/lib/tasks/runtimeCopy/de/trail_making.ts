import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "Trail Making",
        "You will complete two short boards by tapping or clicking items in order.": "Du bearbeitest zwei kurze Bretter, indem du die Elemente in der richtigen Reihenfolge antippst oder anklickst.",
        "Part A:": "Teil A:",
        " click the numbers in ascending order.": " tippe die Zahlen in aufsteigender Reihenfolge an.",
        " tap the numbers in ascending order.": " tippe die Zahlen in aufsteigender Reihenfolge an.",
        "Part B:": "Teil B:",
        " alternate between numbers and letters.": " wechsle zwischen Zahlen und Buchstaben ab.",
        "Each part times out after ": "Jeder Teil endet nach ",
        " seconds.": " Sekunden automatisch."
    }),
    runner: section({
        "Click 1 to 8 in order.": "Tippe 1 bis 8 der Reihe nach an.",
        "Alternate 1-A-2-B-3-C-4-D.": "Wechsle ab: 1-A-2-B-3-C-4-D.",
        "Board complete": "Brett geschafft",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "Tippe 1 bis 4 der Reihe nach an.",
        "Click 1 to 6 in order.": "Tippe 1 bis 6 der Reihe nach an.",
        "Alternate 1-A-2-B.": "Wechsle ab: 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "Wechsle ab: 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "Tippe die Kreise der Reihe nach an; der nächste steht immer über dem Brett."
    })
} satisfies TaskRuntimeCopyEntry
