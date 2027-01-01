import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "מעבר בין מטלות",
        "You will see a letter and a number paired together (e.g., ": "על המסך יופיעו יחד אות ומספר (למשל ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "צבע הרקע קובע איזו משתי המטלות צריך לבצע:",
        "BLUE BACKGROUND:": "רקע כחול:",
        " Ignore the number. Identify the ": " התעלמו מהמספר. סווגו את ",
        "Letter": "האות",
        " (Vowel vs Consonant).": " (תנועה או עיצור).",
        "ORANGE BACKGROUND:": "רקע כתום:",
        " Ignore the letter. Identify the ": " התעלמו מהאות. סווגו את ",
        "Number": "המספר",
        " (Odd vs Even).": " (אי־זוגי או זוגי).",
        " or ": " או ",
        "Vowel ": "תנועה ",
        "Consonant ": "עיצור ",
        "Odd ": "אי־זוגי ",
        "Even ": "זוגי ",
        "OR": "או"
    }),
    runner: section({
        "Vowel": "תנועה",
        "Consonant": "עיצור"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "הזמן הנוסף שנדרש כשעוברים לכלל אחר, לעומת חזרה על אותו כלל",
        "Switch RT - Repeat RT": "מעבר − חזרה",
        "Repeat Task RT": "זמן תגובה: חזרה",
        "Switch Task RT": "זמן תגובה: מעבר",
        "(Slower)": "(לאט יותר)"
    })
} satisfies TaskRuntimeCopyEntry
