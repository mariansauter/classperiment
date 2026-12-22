import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "Alternância de tarefas",
        "You will see a letter and a number paired together (e.g., ": "Você vê uma letra e um número juntos (por exemplo, ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "O par aparece sobre um fundo colorido, que indica qual das duas tarefas fazer:",
        "BLUE BACKGROUND:": "FUNDO AZUL:",
        " Ignore the number. Identify the ": " Ignore o número. Classifique a ",
        "Letter": "letra",
        " (Vowel vs Consonant).": " (vogal ou consoante).",
        "ORANGE BACKGROUND:": "FUNDO LARANJA:",
        " Ignore the letter. Identify the ": " Ignore a letra. Classifique o ",
        "Number": "número",
        " (Odd vs Even).": " (ímpar ou par).",
        " or ": " ou ",
        "Vowel ": "Vogal ",
        "Consonant ": "Consoante ",
        "Odd ": "Ímpar ",
        "Even ": "Par ",
        "OR": "OU"
    }),
    runner: section({
        "Vowel": "Vogal",
        "Consonant": "Consoante"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "Tempo a mais para trocar de regra em vez de repetir a mesma regra",
        "Switch RT - Repeat RT": "TR alternância - TR repetição",
        "Repeat Task RT": "TR repetição",
        "Switch Task RT": "TR alternância",
        "(Slower)": "(mais lento)"
    })
} satisfies TaskRuntimeCopyEntry
