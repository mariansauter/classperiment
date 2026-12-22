import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "Trail Making",
        "You will complete two short boards by tapping or clicking items in order.": "Harás dos tableros cortos: toca o haz clic en los elementos en orden.",
        "Part A:": "Parte A:",
        " click the numbers in ascending order.": " haz clic en los números en orden ascendente.",
        " tap the numbers in ascending order.": " toca los números en orden ascendente.",
        "Part B:": "Parte B:",
        " alternate between numbers and letters.": " alterna entre números y letras.",
        "Each part times out after ": "Cada parte termina automáticamente a los ",
        " seconds.": " segundos."
    }),
    runner: section({
        "Click 1 to 8 in order.": "Marca del 1 al 8 en orden.",
        "Alternate 1-A-2-B-3-C-4-D.": "Alterna: 1-A-2-B-3-C-4-D.",
        "Board complete": "Tablero completado",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "Marca del 1 al 4 en orden.",
        "Click 1 to 6 in order.": "Marca del 1 al 6 en orden.",
        "Alternate 1-A-2-B.": "Alterna: 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "Alterna: 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "Toca los círculos en orden; el siguiente siempre aparece encima del tablero."
    })
} satisfies TaskRuntimeCopyEntry
