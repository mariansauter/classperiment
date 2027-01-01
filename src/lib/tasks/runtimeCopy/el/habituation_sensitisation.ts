import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "Προς τα πού δείχνει το βέλος;",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Στο κέντρο εμφανίζεται για λίγο ένα μικρό βέλος. Απάντησε όσο πιο γρήγορα και σωστά μπορείς προς τα πού δείχνει: πάτησε F για αριστερά και J για δεξιά. Σε κινητό ή τάμπλετ, πάτησε το αριστερό ή το δεξί κουμπί κάτω από την εικόνα. Μερικές φορές εμφανίζονται για λίγο σχήματα στα άκρα. Δεν έχουν σημασία για τη δοκιμασία, πρόσεχε μόνο το βέλος. Η δοκιμασία έχει μια σύντομη εξάσκηση και τρία μέρη με διαλείμματα και διαρκεί περίπου έξι λεπτά.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "8 practice trials, then 3 parts with 180 trials in all": "8 δοκιμές εξάσκησης, μετά 3 μέρη με 180 δοκιμές συνολικά",
        // the example on the instructions page
        "A cross in the middle": "Ένας σταυρός στο κέντρο",
        "Then the arrow: here to the left (F)": "Μετά το βέλος: εδώ προς τα αριστερά (F)",
        "left": "αριστερά",
        "right": "δεξιά"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "Ένας σταυρός στο κέντρο",
        "Then the arrow: here to the left (F)": "Μετά το βέλος: εδώ προς τα αριστερά (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Στο κέντρο εμφανίζεται για λίγο ένα μικρό βέλος. Απάντησε όσο πιο γρήγορα και σωστά μπορείς προς τα πού δείχνει: πάτησε F για αριστερά και J για δεξιά. Σε κινητό ή τάμπλετ, πάτησε το αριστερό ή το δεξί κουμπί κάτω από την εικόνα. Μερικές φορές εμφανίζονται για λίγο σχήματα στα άκρα. Δεν έχουν σημασία για τη δοκιμασία, πρόσεχε μόνο το βέλος. Η δοκιμασία έχει μια σύντομη εξάσκηση και τρία μέρη με διαλείμματα και διαρκεί περίπου έξι λεπτά.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "Στο τελευταίο μέρος εμφανίζεται μερικές φορές για λίγο μια μεγάλη σκούρα επιφάνεια (μία μόνο αλλαγή, χωρίς τρεμόπαιγμα). Μπορείς να παραλείψεις τη δοκιμασία.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the answer fields
        "left": "αριστερά",
        "right": "δεξιά",
        // the status line (updated between two trials only)
        "Practice": "Εξάσκηση",
        " of 8": " από 8",
        "Part 1 of 3": "Μέρος 1 από 3",
        " of 96": " από 96",
        "Part 2 of 3": "Μέρος 2 από 3",
        " of 36": " από 36",
        "Part 3 of 3": "Μέρος 3 από 3",
        " of 48": " από 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "Σωστό",
        "Wrong side": "Λάθος πλευρά",
        "Too slow": "Πολύ αργά",
        "Too early": "Πολύ νωρίς",
        "No answer recorded": "Δεν καταγράφηκε απάντηση",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "Τώρα αρχίζει το μέρος 1 από 3 (96 δοκιμές, χωρίς ανατροφοδότηση). Πρόσεχε μόνο το βέλος.",
        "Start part 1": "Έναρξη του μέρους 1",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "Στην εξάσκηση μερικές απαντήσεις ήταν λάθος. Υπενθύμιση: βέλος προς τα αριστερά = F (αριστερό κουμπί), βέλος προς τα δεξιά = J (δεξί κουμπί).",
        "Practise again": "Επανάληψη της εξάσκησης",
        "Continue to part 1": "Συνέχεια στο μέρος 1",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "Το μέρος 1 ολοκληρώθηκε. Σύντομο διάλειμμα. Το μέρος 2 από 3 (36 δοκιμές) συνεχίζεται με τον ίδιο τρόπο: πρόσεχε μόνο το βέλος.",
        "Start part 2": "Έναρξη του μέρους 2",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "Το μέρος 2 ολοκληρώθηκε. Το μέρος 3 από 3 (48 δοκιμές) συνεχίζεται με τον ίδιο τρόπο. Πού και πού, ανάμεσα σε δύο βέλη, εμφανίζεται για λίγο μια επιφάνεια στο κέντρο. Δεν χρειάζεται να απαντήσεις σε αυτήν.",
        "Start part 3": "Έναρξη του μέρους 3",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "Η εικόνα και τα κουμπιά απάντησης δεν φαίνονται ολόκληρα. Μετακίνησε τη σελίδα ώστε να φαίνονται ολόκληρα και τα δύο, ή περίστρεψε τη συσκευή σε κατακόρυφη θέση, ή μεγάλωσε το παράθυρο. Μετά συνέχισε.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "Η δοκιμασία διακόπηκε για λίγο (η σελίδα πέρασε στο παρασκήνιο ή άλλαξε το παράθυρο). Αυτή η δοκιμή δεν μετρά. Ακολουθεί η επόμενη δοκιμή.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "Η δοκιμασία διακόπηκε για λίγο (η σελίδα πέρασε στο παρασκήνιο ή άλλαξε το παράθυρο). Ακολουθεί η επόμενη δοκιμή.",
        "Continue": "Συνέχεια",
        // the end dialog (the specification's)
        "End task": "Τερματισμός δοκιμασίας",
        "End the task? Your answers so far are saved but only partly evaluated.": "Τερματισμός της δοκιμασίας; Οι μέχρι τώρα απαντήσεις σου αποθηκεύονται, αλλά αναλύονται μόνο εν μέρει.",
        "Continue the task": "Συνέχεια της δοκιμασίας",
        "The dialog opens after this trial.": "Η ερώτηση για τον τερματισμό εμφανίζεται μετά από αυτή τη δοκιμή.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "Μια τελευταία ερώτηση: είχες κάνει αυτή τη δοκιμασία (βέλη με σχήματα στα άκρα) και πριν από τώρα, έστω και σήμερα ή απλώς για να τη δεις;",
        "Yes": "Ναι",
        "No": "Όχι",
        "Not sure": "Δεν ξέρω",
        "Done": "Τέλος",
        "Skip question": "Παράλειψη ερώτησης",
        "Thank you! Your answers are saved.": "Ευχαριστούμε! Οι απαντήσεις σου αποθηκεύτηκαν."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "Εξοικείωση και ευαισθητοποίηση: διάσπαση της προσοχής από ένα επαναλαμβανόμενο σχήμα",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "You ended the task early.": "Τερμάτισες τη δοκιμασία πριν από το τέλος.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "Η δοκιμασία είχε ήδη εμφανιστεί σε αυτή τη συσκευή. Τέτοιες συμμετοχές καταμετρώνται χωριστά και δεν περιλαμβάνονται στο αποτέλεσμα της τάξης.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "Επιβράδυνση από το σχήμα στην αρχή (τμήμα 1)",
        "Slowing at the end of part 1 (section 4)": "Επιβράδυνση στο τέλος του μέρους 1 (τμήμα 4)",
        "Decrease in slowing (section 1 minus 4)": "Μείωση της επιβράδυνσης (τμήμα 1 μείον 4)",
        "New minus familiar shape (part 2)": "Νέο μείον γνωστό σχήμα (μέρος 2)",
        "After the large minus after the small patch (part 3)": "Μετά τη μεγάλη μείον μετά τη μικρή επιφάνεια (μέρος 3)",
        "Correct answers": "Σωστές απαντήσεις",
        "Typical response time without a shape (median)": "Τυπικός χρόνος αντίδρασης χωρίς σχήμα (διάμεσος)",
        "not reached (task ended earlier)": "δεν έφτασες ως εδώ (η δοκιμασία τερματίστηκε νωρίτερα)",
        "not available (too few valid answers)": "δεν υπολογίζεται (πολύ λίγες αξιοποιήσιμες απαντήσεις)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "Η επιβράδυνσή σου από το σχήμα (χρόνος αντίδρασης με σχήμα μείον χωρίς σχήμα, σε ms): μέρος 1 ανά τμήμα, μέρος 2 με το γνωστό και με το νέο σχήμα, μέρος 3 μετά τη μικρή και μετά τη μεγάλη επιφάνεια. Η διακεκομμένη γραμμή είναι το μηδέν.",
        "Your slowing by the shape per part (ms)": "Η επιβράδυνσή σου από το σχήμα ανά μέρος (ms)",
        "familiar": "γνωστό",
        "new": "νέο",
        "after small": "μετά τη μικρή",
        "after large": "μετά τη μεγάλη",
        "Part 1": "Μέρος 1",
        "Part 2": "Μέρος 2",
        "Part 3": "Μέρος 3",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "Μέρος 1, τμήμα 1",
        "Part 1, section 2": "Μέρος 1, τμήμα 2",
        "Part 1, section 3": "Μέρος 1, τμήμα 3",
        "Part 1, section 4": "Μέρος 1, τμήμα 4",
        "Part 2, familiar shape": "Μέρος 2, γνωστό σχήμα",
        "Part 2, new shape": "Μέρος 2, νέο σχήμα",
        "Part 3, after the small patch": "Μέρος 3, μετά τη μικρή επιφάνεια",
        "Part 3, after the large patch": "Μέρος 3, μετά τη μεγάλη επιφάνεια",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "Οι ατομικές σου τιμές βασίζονται σε λίγες δοκιμές και έχουν μεγάλες διακυμάνσεις. Μια αρνητική τιμή δεν είναι λάθος."
    })
} satisfies TaskRuntimeCopyEntry
