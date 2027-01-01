import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "Βέλη και μοτίβα",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "Σε κάθε δοκιμή εμφανίζεται ένα μεγάλο βέλος πάνω ή κάτω από το κέντρο. Απάντησε προς τα πού δείχνει, όσο πιο γρήγορα και σωστά μπορείς: F για αριστερά, J για δεξιά. Στο κινητό, πάτησε το αριστερό ή το δεξί κουμπί κάτω από την εικόνα.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "Κράτα το βλέμμα σου στο κέντρο. Λίγο πριν από το μεγάλο βέλος εμφανίζεται εκεί κάθε φορά για μια στιγμή ένα μικρό βέλος και συχνά ακολουθεί ένα μοτίβο με γραμμές. Το μικρό βέλος δεν προδίδει προς τα πού δείχνει το μεγάλο. Απάντησε μόνο για το μεγάλο βέλος.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "Πρώτα κάνεις 12 δοκιμές εξάσκησης με ανατροφοδότηση. Ακολουθούν 168 δοκιμές σε δύο μπλοκ με ένα σύντομο διάλειμμα και στο τέλος ένα σύντομο μέρος με 24 δοκιμές για το μικρό βέλος. Όλη η δοκιμασία διαρκεί περίπου 6 λεπτά.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 δοκιμές εξάσκησης, μετά 168 δοκιμές σε 2 μπλοκ και 24 δοκιμές για το μικρό βέλος",
        // the preview's captions and the fields' words
        "small arrow": "μικρό βέλος",
        "pattern": "μοτίβο",
        "large arrow (above or below)": "μεγάλο βέλος (επάνω ή κάτω)",
        "left": "αριστερά",
        "right": "δεξιά"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "μικρό βέλος",
        "pattern": "μοτίβο",
        "large arrow (above or below)": "μεγάλο βέλος (επάνω ή κάτω)",
        "left": "αριστερά",
        "right": "δεξιά",
        // the fields' accessible names
        "Left (F)": "Αριστερά (F)",
        "Right (J)": "Δεξιά (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "Προς τα πού έδειχνε το μικρό βέλος;",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "Στήριξε τη συσκευή σου σε σταθερή επιφάνεια ή κράτα την ακίνητη. Μη βάλεις πολύ χαμηλή φωτεινότητα και μην την αλλάξεις κατά τη διάρκεια της δοκιμασίας.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Αυτή τη στιγμή η σύντομη προβολή δεν είναι αξιόπιστη. Κλείσε άλλα ενεργά παράθυρα ή δοκίμασε σε άλλη συσκευή.",
        "Turn off power-saving mode.": "Απενεργοποίησε τη λειτουργία εξοικονόμησης ενέργειας.",
        "Try again": "Δοκίμασε ξανά",
        "Skip today": "Παράλειψη για σήμερα",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Η σύντομη προβολή δεν ήταν σταθερή. Κλείσε άλλα παράθυρα, απενεργοποίησε τη λειτουργία εξοικονόμησης ενέργειας και κράτα αυτή τη σελίδα στο προσκήνιο.",
        "Continue when you are ready.": "Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Η εξάσκηση ολοκληρώθηκε. Σωστές απαντήσεις: ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " από 12. Τώρα ακολουθούν 168 δοκιμές σε δύο μπλοκ με ένα σύντομο διάλειμμα. Από εδώ και πέρα θα βλέπεις ανατροφοδότηση μόνο μετά από λάθος.",
        "Start the main part": "Έναρξη του κύριου μέρους",
        "Repeat practice": "Επανάληψη της εξάσκησης",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "Διάλειμμα. Ολοκληρώθηκε το μπλοκ 1 από 2. Συνέχισε να απαντάς μόνο για το μεγάλο βέλος, όσο πιο γρήγορα και σωστά μπορείς.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "Σχεδόν τελείωσες. Μένουν 24 δοκιμές με διαφορετικό ζητούμενο. Το μικρό βέλος υπήρχε σε κάθε δοκιμή, ακόμη και όταν ακολουθούσε το μοτίβο. Τώρα πρόσεχε το μικρό βέλος στο κέντρο: μετά από κάθε δοκιμή θα σε ρωτάμε προς τα πού έδειχνε. Αν δεν το είδες, απάντησε στην τύχη. Έχεις έως 4 δευτερόλεπτα για κάθε απάντηση. Εδώ δεν χρειάζεται ταχύτητα. Για το μεγάλο βέλος δεν χρειάζεται να απαντάς.",
        "Start the identification part": "Έναρξη του μέρους αναγνώρισης",
        "Done – thank you!": "Τελείωσες. Ευχαριστούμε!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Ετοιμάσου…",
        "Practice · trial ": "Εξάσκηση · δοκιμή ",
        " of 12": " από 12",
        "Identification · trial ": "Αναγνώριση · δοκιμή ",
        " of 24": " από 24",
        "Block ": "Μπλοκ ",
        " of 2 · trial ": " από 2 · δοκιμή ",
        " of 84": " από 84",
        // the feedback line
        "Correct": "Σωστό",
        "Wrong direction": "Λάθος κατεύθυνση",
        "Too early": "Πολύ νωρίς",
        "Too slow": "Πολύ αργά",
        "No answer recorded": "Δεν καταγράφηκε απάντηση",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "Η δοκιμασία βρίσκεται σε παύση.",
        "The last trial does not count.": "Η τελευταία δοκιμή δεν μετρά.",
        "To continue, set the zoom back to how it was when this block began.": "Για να συνεχίσεις, επανάφερε τη μεγέθυνση όπως ήταν στην αρχή αυτού του μπλοκ.",
        "Resume": "Συνέχεια",
        // "End task" and its two dialogs, verbatim
        "End task": "Τερματισμός δοκιμασίας",
        "End the task? Your answers so far will then not count towards the class result.": "Τερματισμός της δοκιμασίας; Οι μέχρι τώρα απαντήσεις σου δεν θα μετρήσουν στο αποτέλεσμα της τάξης.",
        "End the identification part? Your answers from the main part stay saved.": "Τερματισμός του μέρους αναγνώρισης; Οι απαντήσεις σου από το κύριο μέρος παραμένουν αποθηκευμένες.",
        "Keep going": "Συνέχεια",
        "End": "Τερματισμός",
        "The question about ending appears after this trial.": "Η ερώτηση για τον τερματισμό θα εμφανιστεί μετά από αυτή τη δοκιμή."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "Προέγερση απόκρισης με βέλη (response priming): ορατά και συγκαλυμμένα πρόδρομα ερεθίσματα",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "Η οθόνη έδειχνε λιγότερα από 50 καρέ το δευτερόλεπτο, γι’ αυτό τα βέλη δεν μπορούσαν να εμφανιστούν με ακρίβεια για τόσο λίγο χρόνο.",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "You ended the task early. This round gives no priming effect.": "Τερμάτισες τη δοκιμασία πριν από το τέλος. Από αυτόν τον γύρο δεν προκύπτει τιμή για την επίδραση της προέγερσης.",
        "It does not count towards the class result.": "Δεν μετρά στο αποτέλεσμα της τάξης.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "Χωρίς μοτίβο",
        "Pattern with the large arrow": "Μοτίβο μαζί με το μεγάλο βέλος",
        "Pattern before the large arrow": "Μοτίβο πριν από το μεγάλο βέλος",
        "opposite minus same direction": "αντίθετη μείον ίδια κατεύθυνση",
        "Small arrow identified – with pattern": "Αναγνώριση μικρού βέλους – με μοτίβο",
        "Small arrow identified – without pattern": "Αναγνώριση μικρού βέλους – χωρίς μοτίβο",
        "Large arrow correct": "Μεγάλο βέλος: σωστές απαντήσεις",
        " of ": " από ",
        // the table
        "Your response times (median, ms)": "Οι χρόνοι αντίδρασής σου (διάμεσος, ms)",
        "Condition": "Συνθήκη",
        "same direction": "ίδια κατεύθυνση",
        "opposite direction": "αντίθετη κατεύθυνση",
        "difference": "διαφορά",
        "no pattern": "χωρίς μοτίβο",
        "pattern with the large arrow": "μοτίβο μαζί με το μεγάλο βέλος",
        "pattern before the large arrow": "μοτίβο πριν από το μεγάλο βέλος",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "Για να υπολογιστούν οι τιμές σου χρειάζονται περισσότερες αξιοποιήσιμες δοκιμές. Σε καθεμία από τις δύο συνθήκες με μοτίβο πρέπει να υπάρχουν τουλάχιστον 22 σωστές απαντήσεις στις 36 μέσα σε 1,5 s, τόσο για την ίδια όσο και για την αντίθετη κατεύθυνση.",
        "When the pattern came together with the large arrow, your median answer was ": "Όταν το μοτίβο εμφανιζόταν μαζί με το μεγάλο βέλος, η διάμεσος των χρόνων σου ήταν κατά ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " ms μεγαλύτερη όταν το μικρό βέλος έδειχνε προς την αντίθετη κατεύθυνση από ό,τι όταν έδειχνε προς την ίδια.",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " ms μικρότερη όταν το μικρό βέλος έδειχνε προς την αντίθετη κατεύθυνση από ό,τι όταν έδειχνε προς την ίδια.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "Όταν το μοτίβο εμφανιζόταν μαζί με το μεγάλο βέλος, η διάμεσος των χρόνων σου ήταν η ίδια, είτε το μικρό βέλος έδειχνε προς την ίδια είτε προς την αντίθετη κατεύθυνση.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "Για την τιμή σου χωρίς μοτίβο χρειάζονται περισσότερες αξιοποιήσιμες δοκιμές (τουλάχιστον 6 από 12 για κάθε κατεύθυνση).",
        "You identified the small arrow with the pattern correctly in ": "Όταν υπήρχε το μοτίβο, αναγνώρισες σωστά το μικρό βέλος σε ",
        " trials (": " δοκιμές (",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "%). Απαντώντας απλώς στην τύχη πετυχαίνει κανείς κατά μέσο όρο τις μισές. Λιγότερες επιτυχίες δεν δείχνουν ότι δεν είδες το μικρό βέλος: οι ",
        " trials are too few for that.": " δοκιμές είναι πολύ λίγες για ένα τέτοιο συμπέρασμα.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Αυτή ήταν επανάληψη στην ίδια συσκευή. Οι τιμές σου εμφανίζονται εδώ, αλλά στο αποτέλεσμα της τάξης μετρά μόνο ο πρώτος γύρος.",
        "You ended the part about the small arrow; there are no values for it.": "Τερμάτισες το μέρος για το μικρό βέλος, οπότε δεν υπάρχουν τιμές για αυτό."
    })
} satisfies TaskRuntimeCopyEntry
