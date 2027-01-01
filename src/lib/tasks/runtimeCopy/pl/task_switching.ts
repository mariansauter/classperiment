import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "Przełączanie zadań",
        "You will see a letter and a number paired together (e.g., ": "Na ekranie pojawia się para złożona z litery i cyfry (np. ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "Kolor tła mówi, które z dwóch zadań masz wykonać:",
        "BLUE BACKGROUND:": "NIEBIESKIE TŁO:",
        " Ignore the number. Identify the ": " Ignoruj cyfrę. Określ, jaka jest ",
        "Letter": "litera",
        " (Vowel vs Consonant).": " (samogłoska czy spółgłoska).",
        "ORANGE BACKGROUND:": "POMARAŃCZOWE TŁO:",
        " Ignore the letter. Identify the ": " Ignoruj literę. Określ, jaka jest ",
        "Number": "cyfra",
        " (Odd vs Even).": " (nieparzysta czy parzysta).",
        " or ": " lub ",
        "Vowel ": "Samogłoska ",
        "Consonant ": "Spółgłoska ",
        "Odd ": "Nieparzysta ",
        "Even ": "Parzysta ",
        "OR": "LUB"
    }),
    runner: section({
        "Vowel": "Samogłoska",
        "Consonant": "Spółgłoska"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "O ile dłużej trwa reakcja po zmianie reguły niż po jej powtórzeniu",
        "Switch RT - Repeat RT": "RT zmiana − powtórzenie",
        "Repeat Task RT": "RT (powtórzenie)",
        "Switch Task RT": "RT (zmiana)",
        "(Slower)": "(wolniej)"
    })
} satisfies TaskRuntimeCopyEntry
