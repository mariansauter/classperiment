import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "Cambio de tarea",
        "You will see a letter and a number paired together (e.g., ": "Verás una letra y un número juntos (por ejemplo, ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "El color del fondo te indica cuál de las dos tareas tienes que hacer:",
        "BLUE BACKGROUND:": "FONDO AZUL:",
        " Ignore the number. Identify the ": " No hagas caso del número. Clasifica la ",
        "Letter": "letra",
        " (Vowel vs Consonant).": " (vocal o consonante).",
        "ORANGE BACKGROUND:": "FONDO NARANJA:",
        " Ignore the letter. Identify the ": " No hagas caso de la letra. Clasifica el ",
        "Number": "número",
        " (Odd vs Even).": " (impar o par).",
        " or ": " o ",
        "Vowel ": "Vocal ",
        "Consonant ": "Consonante ",
        "Odd ": "Impar ",
        "Even ": "Par ",
        "OR": "O"
    }),
    runner: section({
        "Vowel": "Vocal",
        "Consonant": "Consonante"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "Tiempo extra al cambiar de regla frente a repetirla",
        "Switch RT - Repeat RT": "TR de cambio − TR de repetición",
        "Repeat Task RT": "TR de repetición",
        "Switch Task RT": "TR de cambio",
        "(Slower)": "(más lento)"
    })
} satisfies TaskRuntimeCopyEntry
