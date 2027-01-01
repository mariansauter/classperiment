import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "Αρνητική προέγερση",
        "You will see two numbers on the screen at the same time: one ": "Στην οθόνη εμφανίζονται δύο αριθμοί ταυτόχρονα: ένας ",
        " (Target) and one ": " (στόχος) και ένας ",
        "GRAY": "ΓΚΡΙ",
        " (Distractor).": " (διασπαστικό ερέθισμα).",
        "Your task is to identify whether the ": "Απάντησε αν ο ",
        " number is ODD or EVEN.": " αριθμός είναι ΜΟΝΟΣ ή ΖΥΓΟΣ.",
        "ONLY pay attention to the BLUE number.": "Πρόσεχε ΜΟΝΟ τον ΜΠΛΕ αριθμό.",
        "BLUE": "ΜΠΛΕ",
        "ODD Target": "ΜΟΝΟΣ αριθμός",
        "EVEN Target": "ΖΥΓΟΣ αριθμός"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "Κοίτα μόνο τον μπλε αριθμό: είναι μονός ή ζυγός;"
    }),
    summary: section({
        "Negative Priming": "Αρνητική προέγερση",
        "NP RT - Control RT": "ΧΑ αρνητικής προέγερσης − ΧΑ ελέγχου",
        "Control Trial RT": "ΧΑ δοκιμών ελέγχου",
        "Negative Primed RT": "ΧΑ αρνητικής προέγερσης",
        "(Slower)": "(πιο αργά)",
        "Time taken longer to respond to a previously ignored distractor": "Πόσο πιο αργή είναι η απάντηση σε ένα ερέθισμα που είχε αγνοηθεί προηγουμένως"
    })
} satisfies TaskRuntimeCopyEntry
