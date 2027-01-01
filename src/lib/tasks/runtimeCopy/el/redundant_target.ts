import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "Δοκιμασία αντίδρασης σε κουκκίδες",
        "Keep your eyes on the cross in the center of the screen.": "Κράτα το βλέμμα σου στον σταυρό στο κέντρο της οθόνης.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "Μετά από μια σύντομη αναμονή με μεταβλητή διάρκεια εμφανίζεται για λίγο μία κουκκίδα αριστερά ή δεξιά, ή δύο κουκκίδες ταυτόχρονα, μία σε κάθε πλευρά.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Μόλις δεις κουκκίδα, πάτησε ένα πλαϊνό κουμπί όσο πιο γρήγορα μπορείς. Δεν έχει σημασία πού βρίσκεται ούτε πόσες είναι.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Μόλις δεις κουκκίδα, πάτησε το πλήκτρο όσο πιο γρήγορα μπορείς. Δεν έχει σημασία πού βρίσκεται ούτε πόσες είναι.",
        "Use your dominant hand: always the same thumb on the same side button.": "Χρησιμοποίησε το κυρίαρχο χέρι σου: πάντα τον ίδιο αντίχειρα στο ίδιο πλαϊνό κουμπί.",
        "Use your dominant hand, always with the same finger.": "Χρησιμοποίησε το κυρίαρχο χέρι σου, πάντα με το ίδιο δάχτυλο.",
        "Sometimes no dot appears. Then do not respond.": "Μερικές φορές δεν εμφανίζεται κουκκίδα. Τότε μην πατήσεις τίποτα.",
        "Response Key": "Πλήκτρο απάντησης",
        "[J] or space bar": "[J] ή πλήκτρο διαστήματος",
        "Tap one side button": "Πάτησε ένα πλαϊνό κουμπί"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "Πάτησε μόνο όταν εμφανίζονται μία ή δύο κουκκίδες.",
        "Respond as soon as a dot appears": "Πάτησε μόλις εμφανιστεί κουκκίδα"
    }),
    summary: section({
        "Redundancy Gain": "Όφελος πλεονασμού",
        "One dot minus two dots": "Μία κουκκίδα μείον δύο κουκκίδες",
        "One Dot": "Μία κουκκίδα",
        "Two Dots": "Δύο κουκκίδες",
        "Both sides at once": "Και στις δύο πλευρές ταυτόχρονα",
        "Left:": "Αριστερά:",
        "Right:": "Δεξιά:",
        "mean": "μέσος όρος",
        "Too many responses without a dot or too many missed dots for a reliable result": "Πάρα πολλές απαντήσεις χωρίς κουκκίδα ή πάρα πολλές κουκκίδες χωρίς απάντηση για αξιόπιστο αποτέλεσμα"
    }, {
        "Missed: ": "Παραλείψεις: ",
        "False alarms: ": "Ψευδείς συναγερμοί: ",
        "Too early: ": "Πολύ νωρίς: "
    })
} satisfies TaskRuntimeCopyEntry
