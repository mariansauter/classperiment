import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "Δοκιμασία σειριακού χρόνου αντίδρασης",
        "One of four locations will light up on each trial.": "Σε κάθε δοκιμή φωτίζεται μία από τέσσερις θέσεις.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "Πάτησε κάθε φορά το πλήκτρο ή το κουμπί της θέσης που φωτίζεται, όσο πιο γρήγορα και σωστά μπορείς, μέχρι το τέλος της δοκιμασίας.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "Πάτησε κάθε φορά το κουμπί της θέσης που φωτίζεται, όσο πιο γρήγορα και σωστά μπορείς, μέχρι το τέλος της δοκιμασίας. Τα κουμπιά βρίσκονται κάτω από το ερέθισμα.",
        "Lane 1": "Θέση 1",
        "Lane 2": "Θέση 2",
        "Lane 3": "Θέση 3",
        "Lane 4": "Θέση 4"
    }),
    runner: section({
        "Lane 1": "Θέση 1",
        "Lane 2": "Θέση 2",
        "Lane 3": "Θέση 3",
        "Lane 4": "Θέση 4",
        " of ": " από "
    }),
    summary: section(
        {
            "Disruption Cost": "Κόστος διατάραξης",
            "Sequence RT": "ΧΑ ακολουθίας",
            "Random RT": "ΧΑ τυχαίας σειράς"
        },
        {
            "ACC: ": "Ακρίβεια: "
        }
    )
} satisfies TaskRuntimeCopyEntry
