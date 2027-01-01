import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "Τύποι αντίδρασης (δοκιμασία Donders)",
        "You will complete three short blocks:": "Η δοκιμασία έχει τρία σύντομα μπλοκ:",
        "Simple RT:": "Απλός χρόνος αντίδρασης:",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " πάτησε J (ή το πλήκτρο διαστήματος) μόλις εμφανιστεί ο μπλε κύκλος. Τα άλλα πλήκτρα δεν κάνουν τίποτα.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " πάτησε το δεξί κουμπί (Go) μόλις εμφανιστεί ο μπλε κύκλος. Το αριστερό κουμπί δεν κάνει τίποτα.",
        "Go / No-Go:": "Go / No-Go:",
        " press J for the blue circle. Do not press anything for the orange circle.": " πάτησε J όταν εμφανίζεται ο μπλε κύκλος. Όταν εμφανίζεται ο πορτοκαλί κύκλος, μην πατήσεις τίποτα.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " πάτησε το δεξί κουμπί (Go) όταν εμφανίζεται ο μπλε κύκλος. Όταν εμφανίζεται ο πορτοκαλί κύκλος, μην πατήσεις τίποτα.",
        "Choice RT:": "Χρόνος αντίδρασης επιλογής:",
        " press F for a left arrow (<) and J for a right arrow (>).": " πάτησε F για το βέλος προς τα αριστερά (<) και J για το βέλος προς τα δεξιά (>).",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " πάτησε το αριστερό κουμπί για το βέλος προς τα αριστερά (<) και το δεξί κουμπί για το βέλος προς τα δεξιά (>).",
        "Each block starts with a short practice round that is not scored.": "Κάθε μπλοκ ξεκινά με μια σύντομη εξάσκηση που δεν μετρά στο αποτέλεσμα."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "Μπλε κύκλος → Go. Πορτοκαλί κύκλος → μην πατήσεις τίποτα.",
        "< → left, > → right.": "< → αριστερά, > → δεξιά."
    }),
    summary: section(
        {
            "Choice: ": "Επιλογή: ",
            "No-Go: ": "No-Go: "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "Κόστος: "
        }
    )
} satisfies TaskRuntimeCopyEntry
