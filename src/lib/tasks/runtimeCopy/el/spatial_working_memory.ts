import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "Χωρική εργαζόμενη μνήμη",
        "You will see a grid of squares on the screen.": "Στην οθόνη εμφανίζεται ένα πλέγμα από τετράγωνα.",
        "On each trial, a sequence of squares will flash one by one.": "Σε κάθε δοκιμή μερικά τετράγωνα φωτίζονται για λίγο, το ένα μετά το άλλο.",
        "Your task is to memorize the sequence and then ": "Απομνημόνευσε τη σειρά και μετά ",
        "tap the squares in the exact same order": "πάτησε τα τετράγωνα ακριβώς με την ίδια σειρά",
        "Wait until the GO signal before you start clicking.": "Περίμενε το σήμα «GO!» πριν αρχίσεις να πατάς.",
        "Wait until the GO signal before you start tapping.": "Περίμενε το σήμα «GO!» πριν αρχίσεις να πατάς.",
        "The sequences will range from 3 to 7 items long.": "Οι σειρές έχουν μήκος από 3 έως 7 τετράγωνα.",
        "Response Input": "Τρόπος απάντησης",
        "Use your ": "Χρησιμοποίησε ",
        "mouse or touchscreen": "το ποντίκι ή την οθόνη αφής",
        " to tap the squares.": " για να πατήσεις τα τετράγωνα.",
        "Tap the squares directly on the screen.": "Πάτησε τα τετράγωνα απευθείας στην οθόνη.",
        "You can also use the arrow keys and Enter to select squares.": "Μπορείς να επιλέξεις τα τετράγωνα και με τα πλήκτρα βέλους και το πλήκτρο Enter."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "GO!",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "Πάτησε τα τετράγωνα με τη σειρά που φωτίστηκαν."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "Γραμμή ",
        ", column ": ", στήλη "
    }),
    summary: section({
        "Memory Span Threshold": "Όριο μνημονικού εύρους",
        "Average highest sequence length recalled successfully": "Μέσος όρος του μεγαλύτερου μήκους σειράς που ανακλήθηκε σωστά",
        "Items Capacity": "Χωρητικότητα σε στοιχεία"
    })
} satisfies TaskRuntimeCopyEntry
