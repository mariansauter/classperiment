import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "Μνημονικό εύρος ψηφίων",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "Στην οθόνη εμφανίζονται σύντομες σειρές ψηφίων, ένα ψηφίο κάθε φορά. Απομνημόνευσε τα ψηφία και τη σειρά τους.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "Όταν εμφανιστεί το πεδίο απάντησης, πληκτρολόγησε όλη τη σειρά με τα κουμπιά στην οθόνη. Αν κάνεις λάθος, πάτησε «Διαγραφή τελευταίου ψηφίου». Όταν τελειώσεις, πάτησε «Υποβολή».",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "Όταν εμφανιστεί το πεδίο απάντησης, πληκτρολόγησε όλη τη σειρά με το πληκτρολόγιό σου ή με τα κουμπιά στην οθόνη. Αν κάνεις λάθος, πάτησε «Διαγραφή τελευταίου ψηφίου» ή το πλήκτρο Backspace. Όταν τελειώσεις, πάτησε «Υποβολή» ή το πλήκτρο Enter.",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "Όταν τελειώσει ο χρόνος, μετρά αυτόματα ό,τι έχεις πληκτρολογήσει έως τότε. Μην κρατάς σημειώσεις. Για κάθε μήκος θα δεις δύο διαφορετικές σειρές.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "Στο ένα μέρος πληκτρολογείς τα ψηφία με την ίδια σειρά, στο άλλο με αντίστροφη σειρά. Κάθε μέρος αρχίζει με μια σύντομη σειρά για εξάσκηση.",
        "You enter the digits in the same order. A short practice sequence comes first.": "Πληκτρολογείς τα ψηφία με την ίδια σειρά. Προηγείται μια σύντομη σειρά για εξάσκηση.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "Πληκτρολογείς τα ψηφία με αντίστροφη σειρά. Προηγείται μια σύντομη σειρά για εξάσκηση.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "Στην οθόνη εμφανίζονται σύντομες σειρές ψηφίων, ένα ψηφίο κάθε φορά.",
        "Some trials ask you to repeat them ": "Σε κάποιες δοκιμές επαναλαμβάνεις τα ψηφία ",
        "forward": "με την ίδια σειρά",
        "; others ask you to repeat them ": ", σε άλλες ",
        "backward": "με αντίστροφη σειρά",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "Μετά από κάθε σειρά πληκτρολόγησε τα ψηφία με τα κουμπιά στην οθόνη ή με τα πλήκτρα των αριθμών και μετά πάτησε ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "Μετά από κάθε σειρά πληκτρολόγησε τα ψηφία με τα κουμπιά στην οθόνη και μετά πάτησε ",
        " or press ": " ή ",
        "Enter": "Enter",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "Υποβολή"
    }, {
        "Total sequences: up to ": "Σύνολο σειρών: έως "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "Πληκτρολόγησε τα ψηφία με την ίδια σειρά. Παράδειγμα: το 4–1–8 μένει 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "Πληκτρολόγησε τα ψηφία με αντίστροφη σειρά. Παράδειγμα: το 6–2 γίνεται 2–6.",
        "First a practice sequence. It is not scored.": "Πρώτα μια σειρά για εξάσκηση. Δεν μετρά στο αποτέλεσμα.",
        "Start practice": "Έναρξη εξάσκησης",
        "Practice complete.": "Η εξάσκηση ολοκληρώθηκε.",
        "Start this direction": "Έναρξη αυτού του μέρους",
        "Recall forward": "Επανάλαβε με την ίδια σειρά",
        "Recall backward": "Επανάλαβε με αντίστροφη σειρά",
        "Same order as shown.": "Με τη σειρά που εμφανίστηκαν.",
        "Reverse order: the last digit first.": "Με αντίστροφη σειρά: πρώτα το τελευταίο ψηφίο.",
        "Enter the entire sequence": "Πληκτρολόγησε όλη τη σειρά",
        "Delete last digit": "Διαγραφή τελευταίου ψηφίου",
        "I do not remember": "Δεν θυμάμαι",
        "Enter a sequence or choose I do not remember.": "Πληκτρολόγησε μια σειρά ή πάτησε «Δεν θυμάμαι».",
        "Sequence complete – submit now or correct it.": "Η σειρά συμπληρώθηκε. Πάτησε «Υποβολή» ή διόρθωσέ την.",
        "Time is up; response recorded.": "Ο χρόνος τελείωσε. Η απάντησή σου καταγράφηκε.",
        "Paused.": "Παύση.",
        "The sequence was interrupted. A new sequence of the same length follows.": "Η σειρά διακόπηκε. Ακολουθεί μια νέα σειρά με το ίδιο μήκος.",
        "The sequence was interrupted again. This direction ends here.": "Η σειρά διακόπηκε ξανά. Αυτό το μέρος τελειώνει εδώ."
    }),
    summary: section({
        "Correct Sequences": "Σωστές σειρές",
        "Timeouts and Replacements": "Εκτός χρόνου και αντικαταστάσεις",
        "Correct by Length": "Σωστές ανά μήκος",
        "no sequence correct": "καμία σωστή σειρά",
        "longest length mastered": "σωστή απάντηση και στο μέγιστο μήκος",
        "not administered": "δεν έγινε",
        "incomplete: provisional": "ελλιπές: προσωρινή τιμή",
        "below ": "κάτω από ",
        "at least ": "τουλάχιστον ",
        "Forward: ": "Ευθεία σειρά: ",
        "Backward: ": "Αντίστροφη σειρά: ",
        "Time ran out: ": "Εκτός χρόνου: ",
        "Replaced sequences: ": "Αντικαταστάσεις σειρών: "
    }, {
        " of ": " από "
    })
} satisfies TaskRuntimeCopyEntry
