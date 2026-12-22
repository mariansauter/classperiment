import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "Trail Making",
        "You will complete two short boards by tapping or clicking items in order.": "Completerai due brevi tavole: tocca gli elementi nell’ordine giusto (o fai clic su di essi).",
        "Part A:": "Parte A:",
        " click the numbers in ascending order.": " fai clic sui numeri in ordine crescente.",
        " tap the numbers in ascending order.": " tocca i numeri in ordine crescente.",
        "Part B:": "Parte B:",
        " alternate between numbers and letters.": " alterna numeri e lettere.",
        "Each part times out after ": "Ogni parte termina da sola dopo ",
        " seconds.": " secondi."
    }),
    runner: section({
        "Click 1 to 8 in order.": "Seleziona da 1 a 8 in ordine.",
        "Alternate 1-A-2-B-3-C-4-D.": "Alterna: 1-A-2-B-3-C-4-D.",
        "Board complete": "Tavola completata",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "Seleziona da 1 a 4 in ordine.",
        "Click 1 to 6 in order.": "Seleziona da 1 a 6 in ordine.",
        "Alternate 1-A-2-B.": "Alterna: 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "Alterna: 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "Tocca i cerchi in ordine: il prossimo è sempre indicato sopra la tavola."
    })
} satisfies TaskRuntimeCopyEntry
