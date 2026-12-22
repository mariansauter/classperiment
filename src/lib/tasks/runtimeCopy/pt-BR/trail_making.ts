import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "Teste de Trilhas",
        "You will complete two short boards by tapping or clicking items in order.": "Você vai fazer duas folhas curtas, tocando ou clicando nos itens em ordem.",
        "Part A:": "Parte A:",
        " click the numbers in ascending order.": " clique nos números em ordem crescente.",
        " tap the numbers in ascending order.": " toque nos números em ordem crescente.",
        "Part B:": "Parte B:",
        " alternate between numbers and letters.": " alterne entre números e letras.",
        "Each part times out after ": "Cada parte termina sozinha depois de ",
        " seconds.": " segundos."
    }),
    runner: section({
        "Click 1 to 8 in order.": "Ligue de 1 a 8, em ordem.",
        "Alternate 1-A-2-B-3-C-4-D.": "Alterne: 1-A-2-B-3-C-4-D.",
        "Board complete": "Folha concluída",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "Ligue de 1 a 4, em ordem.",
        "Click 1 to 6 in order.": "Ligue de 1 a 6, em ordem.",
        "Alternate 1-A-2-B.": "Alterne: 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "Alterne: 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "Toque nos círculos em ordem; o próximo sempre aparece acima da folha."
    })
} satisfies TaskRuntimeCopyEntry
