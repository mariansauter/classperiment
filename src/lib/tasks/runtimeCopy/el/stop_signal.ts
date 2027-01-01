import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "Δοκιμασία σήματος στοπ",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "Τις περισσότερες φορές απαντάς προς τα πού δείχνει το βέλος, όσο πιο γρήγορα μπορείς.",
        "On some trials a ": "Σε κάποιες δοκιμές ένα σήμα ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": " εμφανίζεται λίγο μετά το βέλος. Τότε προσπάθησε να μην απαντήσεις.",
        " stop trials expected)": " αναμενόμενες δοκιμές στοπ)"
    }),
    summary: section(
        {
            "Approx. SSRT": "SSRT κατά προσέγγιση",
            "Stop Success": "Επιτυχής αναστολή"
        },
        {
            "Mean SSD: ": "Μέσο SSD: "
        }
    )
} satisfies TaskRuntimeCopyEntry
