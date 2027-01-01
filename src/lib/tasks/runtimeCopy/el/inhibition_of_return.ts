import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "Αναστολή της επιστροφής (Inhibition of Return)",
        "▲ Up": "▲ Επάνω",
        "▼ Down": "▼ Κάτω",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "Στην οθόνη εμφανίζονται τρία πλαίσια. Κράτα το βλέμμα σου στο μεσαίο πλαίσιο.",
        "One of the outer boxes will briefly flash (the cue). ": "Ένα από τα δύο ακριανά πλαίσια φωτίζεται για λίγο (η ένδειξη). ",
        "Ignore the flash": "Αγνόησε την αναλαμπή",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "Λίγο μετά την αναλαμπή εμφανίζεται στο αριστερό ή στο δεξί πλαίσιο ένα τρίγωνο (ο στόχος) που δείχνει προς τα επάνω ή προς τα κάτω.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "Απάντησε όσο πιο γρήγορα μπορείς προς τα πού δείχνει το τρίγωνο. Δεν έχει σημασία σε ποιο πλαίσιο εμφανίζεται."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "Απάντησε προς τα πού δείχνει το τρίγωνο. Αγνόησε την αναλαμπή και το πλαίσιο."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "Αναστολή της επιστροφής (Inhibition of Return, IOR)",
        "Time relative difference (Cued vs Uncued)": "Διαφορά ΧΑ: στόχος στη θέση της ένδειξης ή στην απέναντι θέση",
        "Cued RT - Uncued RT": "Θέση ένδειξης − απέναντι θέση",
        "Uncued RT": "ΧΑ στην απέναντι θέση",
        "Cued RT": "ΧΑ στη θέση ένδειξης",
        "(Slower)": "(πιο αργά)"
    })
} satisfies TaskRuntimeCopyEntry
