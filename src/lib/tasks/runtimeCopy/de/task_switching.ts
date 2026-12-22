import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "Aufgabenwechsel",
        "You will see a letter and a number paired together (e.g., ": "Du siehst einen Buchstaben und eine Zahl zusammen (z. B. ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "Das Paar erscheint auf einem farbigen Hintergrund, der dir sagt, welche der beiden Aufgaben du ausführen sollst:",
        "BLUE BACKGROUND:": "BLAUER HINTERGRUND:",
        " Ignore the number. Identify the ": " Ignoriere die Zahl. Bestimme den ",
        "Letter": "Buchstaben",
        " (Vowel vs Consonant).": " (Vokal vs. Konsonant).",
        "ORANGE BACKGROUND:": "ORANGER HINTERGRUND:",
        " Ignore the letter. Identify the ": " Ignoriere den Buchstaben. Bestimme die ",
        "Number": "Zahl",
        " (Odd vs Even).": " (ungerade vs. gerade).",
        " or ": " oder ",
        "Vowel ": "Vokal ",
        "Consonant ": "Konsonant ",
        "Odd ": "Ungerade ",
        "Even ": "Gerade ",
        "OR": "ODER"
    }),
    runner: section({
        "Vowel": "Vokal",
        "Consonant": "Konsonant"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "Zusätzliche Zeit für einen Regelwechsel gegenüber einer Regelwiederholung",
        "Switch RT - Repeat RT": "Wechsel-RT - Wiederholungs-RT",
        "Repeat Task RT": "RT Aufgabenwiederholung",
        "Switch Task RT": "RT Aufgabenwechsel",
        "(Slower)": "(langsamer)"
    })
} satisfies TaskRuntimeCopyEntry
