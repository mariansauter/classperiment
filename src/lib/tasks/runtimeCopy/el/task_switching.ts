import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "Εναλλαγή έργου",
        "You will see a letter and a number paired together (e.g., ": "Στην οθόνη εμφανίζονται μαζί ένα γράμμα και ένας αριθμός (π.χ. ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "Το χρώμα του φόντου σού δείχνει τι πρέπει να κάνεις κάθε φορά:",
        "BLUE BACKGROUND:": "ΜΠΛΕ ΦΟΝΤΟ:",
        " Ignore the number. Identify the ": " Αγνόησε τον αριθμό. Απάντησε τι είναι το ",
        "Letter": "γράμμα",
        " (Vowel vs Consonant).": " (φωνήεν ή σύμφωνο).",
        "ORANGE BACKGROUND:": "ΠΟΡΤΟΚΑΛΙ ΦΟΝΤΟ:",
        " Ignore the letter. Identify the ": " Αγνόησε το γράμμα. Απάντησε τι είναι ο ",
        "Number": "αριθμός",
        " (Odd vs Even).": " (μονός ή ζυγός).",
        " or ": " ή ",
        "Vowel ": "Φωνήεν ",
        "Consonant ": "Σύμφωνο ",
        "Odd ": "Μονός ",
        "Even ": "Ζυγός ",
        "OR": "Ή"
    }),
    runner: section({
        "Vowel": "Φωνήεν",
        "Consonant": "Σύμφωνο"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "Πόσο πιο αργή είναι η απάντηση όταν ο κανόνας αλλάζει από ό,τι όταν επαναλαμβάνεται",
        "Switch RT - Repeat RT": "ΧΑ εναλλαγής − ΧΑ επανάληψης",
        "Repeat Task RT": "ΧΑ επανάληψης",
        "Switch Task RT": "ΧΑ εναλλαγής",
        "(Slower)": "(πιο αργά)"
    })
} satisfies TaskRuntimeCopyEntry
