import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "Δοκιμασία ανίχνευσης αλλαγής",
        "You will briefly see an array of colored squares.": "Για λίγο εμφανίζονται στην οθόνη χρωματιστά τετράγωνα.",
        "Then, the screen will go blank for a short moment.": "Μετά η οθόνη μένει για μια στιγμή κενή.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "Στη συνέχεια εμφανίζεται ένα δεύτερο σύνολο τετραγώνων. Απάντησε αν είναι ακριβώς το ",
        " as the first, or if one square has a ": " με το πρώτο ή αν ένα τετράγωνο έχει ",
        " color.": " χρώμα.",
        "← Same": "← Ίδιο",
        "Different →": "Διαφορετικό →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "«Ίδιο» αν όλα τα τετράγωνα κράτησαν το χρώμα τους, «Διαφορετικό» αν ένα άλλαξε χρώμα."
    }),
    summary: section({
        "Visual WM Capacity": "Χωρητικότητα οπτικής εργαζόμενης μνήμης",
        "Cowan's K Capacity": "Χωρητικότητα K κατά Cowan",
        "Set Size 2": "2 στοιχεία",
        "Set Size 4": "4 στοιχεία",
        "Set Size 6": "6 στοιχεία",
        "items": "στοιχεία",
        // established abbreviation, kept as-is in German
        "ACC": "ακρίβεια"
    })
} satisfies TaskRuntimeCopyEntry
