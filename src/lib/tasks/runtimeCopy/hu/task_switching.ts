import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "Feladatváltás",
        "You will see a letter and a number paired together (e.g., ": "Egy betűt és egy számot látsz egymás mellett (pl. ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "A párok színes háttéren jelennek meg. A háttér színe mutatja, melyik feladat következik:",
        "BLUE BACKGROUND:": "KÉK HÁTTÉR:",
        " Ignore the number. Identify the ": " A számot hagyd figyelmen kívül. Döntsd el, milyen a ",
        "Letter": "betű",
        " (Vowel vs Consonant).": " (magánhangzó vagy mássalhangzó).",
        "ORANGE BACKGROUND:": "NARANCSSÁRGA HÁTTÉR:",
        " Ignore the letter. Identify the ": " A betűt hagyd figyelmen kívül. Döntsd el, milyen a ",
        "Number": "szám",
        " (Odd vs Even).": " (páratlan vagy páros).",
        " or ": " vagy ",
        "Vowel ": "Magánhangzó ",
        "Consonant ": "Mássalhangzó ",
        "Odd ": "Páratlan ",
        "Even ": "Páros ",
        "OR": "VAGY"
    }),
    runner: section({
        "Vowel": "Magánhangzó",
        "Consonant": "Mássalhangzó"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "Ennyivel több idő kell szabályváltáskor, mint a szabály ismétlésekor",
        "Switch RT - Repeat RT": "RI: váltás − ismétlés",
        "Repeat Task RT": "RI (ismétlés)",
        "Switch Task RT": "RI (váltás)",
        "(Slower)": "(lassabb)"
    })
} satisfies TaskRuntimeCopyEntry
