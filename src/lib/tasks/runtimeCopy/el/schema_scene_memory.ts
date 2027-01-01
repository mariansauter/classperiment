import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "Ένα δωμάτιο και τα αντικείμενά του",
        "Look at the room carefully. A few short tasks follow.": "Παρατήρησε το δωμάτιο με προσοχή. Ακολουθούν μερικές σύντομες δοκιμασίες.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "Πρώτα ένας σύντομος έλεγχος δείχνει πόσο μεγάλο θα εμφανιστεί το δωμάτιο. Απάντησε με τα κουμπιά στην οθόνη.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "Αργότερα απαντάς με δύο κουμπιά στην οθόνη ή με τα πλήκτρα F και J.",
        "Later you answer with two buttons on the screen.": "Αργότερα απαντάς με δύο κουμπιά στην οθόνη.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Όσο εμφανίζεται το δωμάτιο, κράτα αυτή τη σελίδα στο προσκήνιο. Αν η σελίδα κρυφτεί, έρθει στο προσκήνιο άλλο παράθυρο ή αλλάξει η προβολή, η δοκιμασία τελειώνει. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "A size check, a room for 30 seconds, then a few short tasks": "Ένας έλεγχος μεγέθους, ένα δωμάτιο για 30 δευτερόλεπτα και μετά μερικές σύντομες δοκιμασίες"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "«Το είδα»: αριστερό κουμπί. «Δεν το είδα»: δεξί κουμπί.",
        "Not seen: left button. Seen: right button.": "«Δεν το είδα»: αριστερό κουμπί. «Το είδα»: δεξί κουμπί.",
        "Seen: left button or F. Not seen: right button or J.": "«Το είδα»: αριστερό κουμπί ή F. «Δεν το είδα»: δεξί κουμπί ή J.",
        "Not seen: left button or F. Seen: right button or J.": "«Δεν το είδα»: αριστερό κουμπί ή F. «Το είδα»: δεξί κουμπί ή J.",
        // the size check
        "Before the start: a short size check.": "Πριν από την έναρξη: ένας σύντομος έλεγχος μεγέθους.",
        "The room will be shown at this size. Can you clearly make out both objects?": "Το δωμάτιο θα εμφανιστεί σε αυτό το μέγεθος. Διακρίνεις καθαρά και τα δύο αντικείμενα;",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "Μεγάλωσε την προβολή ή περίστρεψε τη συσκευή σου.",
        "Please zoom the page back to its normal size before you start.": "Πριν ξεκινήσεις, επανάφερε τη σελίδα στο κανονικό της μέγεθος.",
        "I can clearly make out both": "Διακρίνω καθαρά και τα δύο",
        "Not clearly": "Όχι καθαρά",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "Το δωμάτιο θα εμφανιστεί τώρα για 30 δευτερόλεπτα. Παρατήρησέ το με προσοχή.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "Μετά ακολουθούν δέκα ψηφία, ένα κάθε 3 δευτερόλεπτα. Για κάθε ψηφίο απάντησε αν ο αριθμός είναι ζυγός ή μονός.",
        "Even: left button or F. Odd: right button or J.": "Ζυγός: αριστερό κουμπί ή F. Μονός: δεξί κουμπί ή J.",
        "Even: left button. Odd: right button.": "Ζυγός: αριστερό κουμπί. Μονός: δεξί κουμπί.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "Όσο εμφανίζεται το δωμάτιο, κράτα αυτή τη σελίδα στο προσκήνιο. Διαφορετικά η δοκιμασία τελειώνει.",
        "Show the room": "Εμφάνιση του δωματίου",
        // the picture's neutral accessible name
        "Picture of a room": "Εικόνα ενός δωματίου",
        // the digits
        "Even or odd?": "Ζυγός ή μονός;",
        "even": "ζυγός",
        "odd": "μονός",
        // the test
        "Object ": "Αντικείμενο ",
        " of 16": " από 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "Υπήρχε αυτό το αντικείμενο στην εικόνα;",
        "Seen": "Το είδα",
        "Not seen": "Δεν το είδα",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "Για κάθε αντικείμενο απάντησε αν υπήρχε στην εικόνα. Απάντησε από μνήμης. Δεν μπορείς πλέον να ξαναδείς την εικόνα.",
        "You have up to 6 seconds for each object.": "Έχεις έως 6 δευτερόλεπτα για κάθε αντικείμενο.",
        "Start": "Έναρξη",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "Η σελίδα ήταν στο παρασκήνιο ή ένα άλλο παράθυρο ήταν στο προσκήνιο. Αυτό το αντικείμενο δεν μετρά και δεν θα εμφανιστεί ξανά. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        "Run interrupted": "Η δοκιμασία διακόπηκε",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "Ενώ εμφανιζόταν το δωμάτιο, η σελίδα κρύφτηκε, ήρθε στο προσκήνιο άλλο παράθυρο ή άλλαξε η προβολή. Καταγράφεται ότι η δοκιμασία διακόπηκε, και οι απαντήσεις σου δεν περιλαμβάνονται στα αποτελέσματα της τάξης. Το δωμάτιο δεν θα εμφανιστεί ξανά.",
        "OK": "OK",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "Γνωστικά σχήματα και μνήμη σκηνών: τι υπήρχε στο γραφείο;",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "Η δοκιμασία διακόπηκε: ενώ εμφανιζόταν το δωμάτιο, η σελίδα κρύφτηκε, ήρθε στο προσκήνιο άλλο παράθυρο ή άλλαξε η προβολή. Τα δεδομένα της δεν αναλύονται και δεν περιλαμβάνονται στα αποτελέσματα της τάξης.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Αυτή η συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "Η διαφορά σου στις ψευδείς αναγνωρίσεις (τυπικά αντικείμενα γραφείου που έλειπαν μείον ασυνήθιστα αντικείμενα που έλειπαν): ",
        " points.": " ποσοστιαίες μονάδες.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "Με τέσσερα αντικείμενα ανά είδος, η τιμή αυτή αλλάζει με μεγάλα βήματα και είναι πολύ αβέβαιη.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "Για τη σύγκριση λείπουν απαντήσεις σε αρκετά αντικείμενα.",
        // the four cells
        "In the picture: judged as seen": "Στην εικόνα: απάντηση «Το είδα»",
        "Not in the picture: judged as seen": "Όχι στην εικόνα: απάντηση «Το είδα»",
        "Office-typical objects": "Τυπικά αντικείμενα γραφείου",
        "Unusual objects": "Ασυνήθιστα αντικείμενα",
        " of ": " από ",
        "no valid answer": "καμία έγκυρη απάντηση",
        "No answer in time:": "Εκτός χρόνου:",
        " of 16": " από 16",
        "Not counted after an interruption:": "Δεν μετρούν λόγω διακοπής:",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "Οι δύο εικόνες περιείχαν διαφορετικά αντικείμενα. Έτσι μπορεί να συγκριθεί, για κάθε αντικείμενο, πόσο συχνά το θυμήθηκαν όταν υπήρχε πραγματικά στην εικόνα και πόσο συχνά όταν έλειπε.",
        "Picture A": "Εικόνα A",
        "Picture B": "Εικόνα B",
        "your picture": "η εικόνα σου",
        "Office-typical: ": "Τυπικά γραφείου: ",
        "Unusual: ": "Ασυνήθιστα: ",
        "Object": "Αντικείμενο",
        "In picture": "Στην εικόνα",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "Σκιασμένες γραμμές: αντικείμενα που υπήρχαν στην εικόνα σου. Απαντήσεις με έντονα γράμματα: «Το είδα», ενώ το αντικείμενο έλειπε από την εικόνα σου.",
        "Your answer": "Η απάντησή σου",
        "office-typical": "τυπικό γραφείου",
        "unusual": "ασυνήθιστο",
        "Seen": "Το είδα",
        "Not seen": "Δεν το είδα",
        "No answer in time": "Εκτός χρόνου",
        "Not counted (interruption)": "Δεν μετρά (διακοπή)",
        "not asked": "χωρίς ερώτηση"
    })
} satisfies TaskRuntimeCopyEntry
