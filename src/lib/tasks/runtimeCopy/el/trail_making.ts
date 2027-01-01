import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "Δοκιμασία ιχνηλάτησης (Trail Making)",
        "You will complete two short boards by tapping or clicking items in order.": "Έχεις δύο σύντομα ταμπλό. Σε καθένα πάτησε τα στοιχεία με τη σωστή σειρά.",
        "Part A:": "Μέρος A:",
        " click the numbers in ascending order.": " πάτησε τους αριθμούς με αύξουσα σειρά.",
        " tap the numbers in ascending order.": " πάτησε τους αριθμούς με αύξουσα σειρά.",
        "Part B:": "Μέρος B:",
        " alternate between numbers and letters.": " πάτησε εναλλάξ αριθμούς και γράμματα.",
        "Each part times out after ": "Κάθε μέρος τελειώνει αυτόματα μετά από ",
        " seconds.": " δευτερόλεπτα."
    }),
    runner: section({
        "Click 1 to 8 in order.": "Πάτησε τους αριθμούς από το 1 έως το 8 με τη σειρά.",
        "Alternate 1-A-2-B-3-C-4-D.": "Πάτησε εναλλάξ: 1-A-2-B-3-C-4-D.",
        "Board complete": "Το ταμπλό ολοκληρώθηκε",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "Πάτησε τους αριθμούς από το 1 έως το 4 με τη σειρά.",
        "Click 1 to 6 in order.": "Πάτησε τους αριθμούς από το 1 έως το 6 με τη σειρά.",
        "Alternate 1-A-2-B.": "Πάτησε εναλλάξ: 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "Πάτησε εναλλάξ: 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "Πάτησε τους κύκλους με τη σειρά. Ο επόμενος φαίνεται πάντα πάνω από το ταμπλό."
    })
} satisfies TaskRuntimeCopyEntry
