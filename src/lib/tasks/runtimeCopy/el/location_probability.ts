import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "Αναζήτηση γράμματος",
        "Each screen shows one T among several Ls. The T lies on its side.": "Κάθε εικόνα δείχνει ένα T ανάμεσα σε αρκετά L. Το T είναι γυρισμένο στο πλάι.",
        "Find the T and decide which way its stem points.": "Βρες το T και απάντησε προς τα πού δείχνει ο κορμός του.",
        "Stem points left": "Ο κορμός δείχνει αριστερά",
        "Press F": "Πάτησε το πλήκτρο F",
        "Tap the left button": "Πάτησε το αριστερό κουμπί",
        "Stem points right": "Ο κορμός δείχνει δεξιά",
        "Press J": "Πάτησε το πλήκτρο J",
        "Tap the right button": "Πάτησε το δεξί κουμπί",
        "Answer as quickly as you can without making mistakes.": "Απάντησε όσο πιο γρήγορα μπορείς, χωρίς λάθη.",
        "A short message appears after a wrong or late answer.": "Αν απαντήσεις λάθος ή αργά, εμφανίζεται για λίγο ένα μήνυμα.",
        "Look at the cross in the middle before each screen.": "Πριν από κάθε εικόνα κοίτα τον σταυρό στο κέντρο.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "Κράτα τους αντίχειρες στο εξωτερικό μισό των δύο κουμπιών και το κινητό σου στην ίδια θέση μέχρι το τέλος.",
        "Keep your fingers on F and J.": "Κράτα τα δάχτυλά σου στα πλήκτρα F και J.",
        "There are no breaks.": "Δεν υπάρχουν διαλείμματα."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "Πολύ αργά",
        "One last question": "Μια τελευταία ερώτηση",
        "In which quarter did the T appear most often?": "Σε ποιο τεταρτημόριο εμφανίστηκε το T τις περισσότερες φορές;",
        "Choose that quarter. If you are not sure, guess.": "Επίλεξε αυτό το τεταρτημόριο. Αν δεν ξέρεις, απάντησε στην τύχη.",
        "How sure are you?": "Με πόση σιγουριά απάντησες;",
        "I guessed": "Απάντησα στην τύχη",
        "I had a feeling": "Είχα μια διαίσθηση",
        "I am fairly sure": "Με αρκετή σιγουριά",
        "Top left quarter": "Επάνω αριστερό τεταρτημόριο",
        "Top right quarter": "Επάνω δεξιό τεταρτημόριο",
        "Bottom left quarter": "Κάτω αριστερό τεταρτημόριο",
        "Bottom right quarter": "Κάτω δεξιό τεταρτημόριο",
        "Stem left": "Κορμός αριστερά",
        "Stem right": "Κορμός δεξιά"
    }),
    summary: section({
        "Your Advantage, Part 1": "Το πλεονέκτημά σου, μέρος 1",
        "Other quarters minus your frequent quarter": "Τα άλλα τεταρτημόρια μείον το συχνό σου τεταρτημόριο",
        "Frequent Quarter": "Συχνό τεταρτημόριο",
        "Other Quarters": "Άλλα τεταρτημόρια",
        "Part 1": "Μέρος 1",
        "Advantage, Part 2": "Πλεονέκτημα, μέρος 2",
        "All quarters equally often": "Όλα τα τεταρτημόρια εξίσου συχνά",
        "Your Frequent Quarter": "Το συχνό σου τεταρτημόριο",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "Η απάντησή σου: ",
        "No answer": "Χωρίς απάντηση",
        "Top left": "Επάνω αριστερά",
        "Top right": "Επάνω δεξιά",
        "Bottom left": "Κάτω αριστερά",
        "Bottom right": "Κάτω δεξιά",
        "Too many errors for a reliable effect": "Πάρα πολλά λάθη για αξιόπιστο αποτέλεσμα"
    })
} satisfies TaskRuntimeCopyEntry
