import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "הטרמה שלילית",
        "You will see two numbers on the screen at the same time: one ": "על המסך יופיעו יחד שני מספרים: אחד ",
        " (Target) and one ": " (המטרה) ואחד ",
        "GRAY": "אפור",
        " (Distractor).": " (המסיח).",
        "Your task is to identify whether the ": "החליטו אם המספר בצבע ",
        " number is ODD or EVEN.": " הוא זוגי או אי־זוגי.",
        "ONLY pay attention to the BLUE number.": "שימו לב רק למספר הכחול.",
        "BLUE": "כחול",
        "ODD Target": "המספר אי־זוגי",
        "EVEN Target": "המספר זוגי"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "ענו רק על המספר הכחול: זוגי או אי־זוגי?"
    }),
    summary: section({
        "Negative Priming": "הטרמה שלילית",
        "NP RT - Control RT": "הטרמה שלילית − ביקורת",
        "Control Trial RT": "זמן תגובה: ביקורת",
        "Negative Primed RT": "זמן תגובה: הטרמה שלילית",
        "(Slower)": "(לאט יותר)",
        "Time taken longer to respond to a previously ignored distractor": "הזמן הנוסף שנדרש כשהמטרה היא מסיח שהתעלמו ממנו קודם"
    })
} satisfies TaskRuntimeCopyEntry
