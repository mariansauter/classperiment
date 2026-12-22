import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "Alternance de tâches",
        "You will see a letter and a number paired together (e.g., ": "Vous allez voir une lettre et un chiffre côte à côte (par ex. ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "La couleur du fond vous indique laquelle des deux tâches effectuer :",
        "BLUE BACKGROUND:": "FOND BLEU :",
        " Ignore the number. Identify the ": " Ne tenez pas compte du chiffre. Classez la ",
        "Letter": "lettre",
        " (Vowel vs Consonant).": " : voyelle ou consonne ?",
        "ORANGE BACKGROUND:": "FOND ORANGE :",
        " Ignore the letter. Identify the ": " Ne tenez pas compte de la lettre. Classez le ",
        "Number": "chiffre",
        " (Odd vs Even).": " : impair ou pair ?",
        " or ": " ou ",
        "Vowel ": "Voyelle ",
        "Consonant ": "Consonne ",
        "Odd ": "Impair ",
        "Even ": "Pair ",
        "OR": "OU"
    }),
    runner: section({
        "Vowel": "Voyelle",
        "Consonant": "Consonne"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "Temps supplémentaire pour changer de règle plutôt que de la répéter",
        "Switch RT - Repeat RT": "TR alternance − TR répétition",
        "Repeat Task RT": "TR répétition",
        "Switch Task RT": "TR alternance",
        "(Slower)": "(plus lent)"
    })
} satisfies TaskRuntimeCopyEntry
