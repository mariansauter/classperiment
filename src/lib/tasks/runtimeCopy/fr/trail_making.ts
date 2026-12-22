import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "Trail Making",
        "You will complete two short boards by tapping or clicking items in order.": "Vous allez faire deux courtes planches, en appuyant sur les éléments dans l’ordre.",
        "Part A:": "Partie A :",
        " click the numbers in ascending order.": " appuyez sur les nombres dans l’ordre croissant.",
        " tap the numbers in ascending order.": " appuyez sur les nombres dans l’ordre croissant.",
        "Part B:": "Partie B :",
        " alternate between numbers and letters.": " alternez entre les nombres et les lettres.",
        "Each part times out after ": "Chaque partie s’arrête automatiquement au bout de ",
        " seconds.": " secondes."
    }),
    runner: section({
        "Click 1 to 8 in order.": "Appuyez sur 1 à 8, dans l’ordre.",
        "Alternate 1-A-2-B-3-C-4-D.": "Alternez : 1-A-2-B-3-C-4-D.",
        "Board complete": "Planche terminée",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "Appuyez sur 1 à 4, dans l’ordre.",
        "Click 1 to 6 in order.": "Appuyez sur 1 à 6, dans l’ordre.",
        "Alternate 1-A-2-B.": "Alternez : 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "Alternez : 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "Appuyez sur les cercles dans l’ordre ; le suivant est toujours indiqué au-dessus de la planche."
    })
} satisfies TaskRuntimeCopyEntry
