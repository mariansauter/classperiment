import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "Λέξεις σε κίνηση",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "Στην οθόνη εμφανίζονται θετικές και αρνητικές λέξεις. Ανάλογα με το μέρος της δοκιμασίας, φέρνεις κάποιες λέξεις πιο κοντά και απομακρύνεις τις άλλες. Όταν φέρνεις μια λέξη πιο κοντά, μεγαλώνει. Όταν την απομακρύνεις, μικραίνει. Χρησιμοποίησε τα πλήκτρα ή τα πεδία απάντησης που βλέπεις, όσο πιο γρήγορα και σωστά μπορείς. Η σημασία των πλήκτρων και των πεδίων μένει ίδια. Ο κανόνας για τις θετικές και τις αρνητικές λέξεις αλλάζει μετά το πρώτο μέρος. Πριν από κάθε μέρος κάνεις εξάσκηση.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Τα δύο πεδία απάντησης βρίσκονται κάτω από το πλαίσιο, το ένα πάνω από το άλλο: το επάνω απομακρύνει τη λέξη, το κάτω τη φέρνει πιο κοντά. Στο πληκτρολόγιο χρησιμοποίησε το O (πιο μακριά) και το M (πιο κοντά) με το δεξί χέρι ή, αντίστοιχα, το E και το C με το αριστερό. Απάντησε με τον ίδιο τρόπο σε όλη τη δοκιμασία: με τα πλήκτρα, με το ποντίκι ή την επιφάνεια αφής, με το δάχτυλο ή με γραφίδα.",
        "2 × 8 practice words and 2 sections of 64 words": "2 × 8 λέξεις εξάσκησης και 2 μέρη με 64 λέξεις το καθένα",
        // the example on the instructions page
        "Bring closer": "Πιο κοντά",
        "Move away": "Πιο μακριά"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "Πιο κοντά",
        "Move away": "Πιο μακριά",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "Οι θετικές λέξεις πιο κοντά, οι αρνητικές πιο μακριά.",
        "Move positive words away; bring negative words closer.": "Οι θετικές λέξεις πιο μακριά, οι αρνητικές πιο κοντά.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "Επάνω πεδίο, πλήκτρο O ή E: πιο μακριά. Κάτω πεδίο, πλήκτρο M ή C: πιο κοντά.",
        "Upper field: move away. Lower field: bring closer.": "Επάνω πεδίο: πιο μακριά. Κάτω πεδίο: πιο κοντά.",
        // the start screen
        "The explanation and the results follow after the joint release.": "Η εξήγηση και τα αποτελέσματα θα ακολουθήσουν στην τάξη.",
        "Section 1 of 2 follows this rule:": "Στο μέρος 1 από 2 ισχύει αυτός ο κανόνας:",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Απάντησε με τον ίδιο τρόπο σε όλη τη δοκιμασία: με τα πλήκτρα, με το ποντίκι ή την επιφάνεια αφής, με το δάχτυλο ή με γραφίδα.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "Πρώτα κάνεις εξάσκηση με 8 λέξεις. Μετά ακολουθεί το μέρος 1 με 64 λέξεις.",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "Ο κανόνας, το πλαίσιο και τα δύο πεδία πρέπει να φαίνονται ολόκληρα. Κύλισε τη σελίδα ή μεγάλωσε το παράθυρο και δοκίμασε ξανά.",
        "Start practice": "Έναρξη εξάσκησης",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "Ετοιμάσου…",
        "Practice": "Εξάσκηση",
        "Trial ": "Δοκιμή ",
        " of 8": " από 8",
        "Section ": "Μέρος ",
        " of 2": " από 2",
        " of 128": " από 128",
        // the specification's practice feedback
        "Correct": "Σωστό",
        "Other movement": "Άλλη κίνηση",
        "Please answer faster": "Απάντησε πιο γρήγορα",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "Λιγότερες από 6 στις 8 απαντήσεις ήταν σωστές και έγκαιρες. Διάβασε ξανά τον κανόνα. Η εξάσκηση επαναλαμβάνεται μία φορά με νέα σειρά.",
        "Repeat practice": "Επανάληψη εξάσκησης",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "Και αυτή τη φορά λιγότερες από 6 στις 8 απαντήσεις ήταν σωστές και έγκαιρες. Γι’ αυτό η δοκιμασία τελειώνει εδώ, χωρίς έγκυρη κύρια σύγκριση.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "Continue": "Συνέχεια",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "Η εξάσκηση ολοκληρώθηκε. Ακολουθεί το μέρος 1 από 2 με 64 λέξεις. Από εδώ και πέρα δεν υπάρχει ανατροφοδότηση.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "Η εξάσκηση ολοκληρώθηκε. Ακολουθεί το μέρος 2 από 2 με 64 λέξεις. Από εδώ και πέρα δεν υπάρχει ανατροφοδότηση.",
        "Start section 1 of 2": "Έναρξη: μέρος 1 από 2",
        "Start section 2 of 2": "Έναρξη: μέρος 2 από 2",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "Το μέρος 1 από 2 ολοκληρώθηκε. Αν θέλεις, κάνε ένα σύντομο διάλειμμα και συνέχισε μετά.",
        "New rule for section 2:": "Νέος κανόνας για το μέρος 2:",
        "The movement fields keep their meaning; the word rule changes.": "Η σημασία των πεδίων κίνησης μένει ίδια. Αλλάζει ο κανόνας για τις λέξεις.",
        "First you practise the new rule with 8 words.": "Πρώτα κάνεις εξάσκηση στον νέο κανόνα με 8 λέξεις.",
        "New rule read – start practice": "Διάβασα τον νέο κανόνα – Έναρξη εξάσκησης",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "Απάντησες με διαφορετικό τρόπο από πριν. Από εδώ και πέρα χρησιμοποίησε μόνο έναν τρόπο απάντησης. Συνέχισε όταν θέλεις.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "Απάντησες με διαφορετικό τρόπο από πριν. Αυτή η δοκιμή δεν μετρά. Από εδώ και πέρα χρησιμοποίησε μόνο έναν τρόπο απάντησης. Συνέχισε όταν θέλεις.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "Πριν:",
        ". Now:": ". Τώρα:",
        "the keys": "τα πλήκτρα",
        "the mouse or touchpad": "το ποντίκι ή η επιφάνεια αφής",
        "your finger": "το δάχτυλο",
        "a pen": "η γραφίδα",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή την ώρα που εμφανιζόταν μια λέξη άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή εξάσκησης μετρά ως μη σωστή. Συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή την ώρα που εμφανιζόταν μια λέξη άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή την ώρα που εμφανιζόταν μια λέξη η σελίδα ήταν στο παρασκήνιο ή δεν ήταν ενεργή. Αυτή η δοκιμή εξάσκησης μετρά ως μη σωστή. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή την ώρα που εμφανιζόταν μια λέξη η σελίδα ήταν στο παρασκήνιο ή δεν ήταν ενεργή. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή δεν ήταν ενεργή. Συνέχισε όταν θέλεις.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "Τελείωσες. Περίμενε τη συζήτηση των αποτελεσμάτων στην τάξη.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "Προσέγγιση–αποφυγή: προσαρμογή με μεγέθυνση λέξεων",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Αυτή η συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "Και στις δύο προσπάθειες εξάσκησης πριν από το μέρος 1, λιγότερες από 6 στις 8 απαντήσεις ήταν σωστές και έγκαιρες. Γι’ αυτό η κύρια σύγκριση δεν έγινε.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "Και στις δύο προσπάθειες εξάσκησης πριν από το μέρος 2, λιγότερες από 6 στις 8 απαντήσεις ήταν σωστές και έγκαιρες. Γι’ αυτό η κύρια σύγκριση δεν έγινε.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        // the specification's personal text
        "Your observed mapping difference is ": "Η διαφορά αντιστοίχισης που παρατηρήθηκε στις απαντήσεις σου είναι ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "Η τιμή αυτή περιγράφει τη συγκεκριμένη δοκιμασία, με αυτές τις λέξεις, αυτούς τους κανόνες και τη συσκευή με την οποία απάντησες. Δεν αποτελεί διάγνωση της τάσης σου για προσέγγιση ή αποφυγή.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "Δεν ολοκληρώθηκαν και οι 128 κύριες δοκιμές. Γι’ αυτό δεν υπολογίζεται τιμή σύγκρισης για εσένα.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "Σε τουλάχιστον μία από τις τέσσερις συνθήκες υπάρχουν λιγότερες από 16 αξιοποιήσιμες απαντήσεις. Γι’ αυτό δεν υπολογίζεται τιμή σύγκρισης για εσένα.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "Διαφορά I − C",
        "non-matching minus matching rule": "ασύμβατος μείον συμβατός κανόνας",
        "Matching rule (C)": "Συμβατός κανόνας (C)",
        "positive closer, negative away": "θετικές πιο κοντά, αρνητικές πιο μακριά",
        "Non-matching rule (I)": "Ασύμβατος κανόνας (I)",
        "positive away, negative closer": "θετικές πιο μακριά, αρνητικές πιο κοντά",
        "Main trials": "Κύριες δοκιμές",
        "of 128": "από 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "Οι τέσσερις συνθήκες σου: διάμεσος των αξιοποιήσιμων χρόνων, σωστές πρώτες απαντήσεις και αριθμός δοκιμών ανά κατηγορία",
        "Condition": "Συνθήκη",
        "Median": "Διάμεσος",
        "Correct": "Σωστό",
        "Usable": "Αξιοποιήσιμες",
        "Other movement": "Άλλη κίνηση",
        "Over 2000 ms": "Πάνω από 2.000 ms",
        "Under 200 ms": "Κάτω από 200 ms",
        "Technical": "Τεχνικοί λόγοι",
        "Positive · bring closer": "Θετικές · πιο κοντά",
        "Positive · move away": "Θετικές · πιο μακριά",
        "Negative · bring closer": "Αρνητικές · πιο κοντά",
        "Negative · move away": "Αρνητικές · πιο μακριά",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "Αξιοποιήσιμες: σωστές πρώτες απαντήσεις από 200 έως 2.000 ms, σε δοκιμές χωρίς τεχνικό πρόβλημα. Χρειάζονται τουλάχιστον 16 ανά συνθήκη.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "Σωστό: ποσοστό σωστών πρώτων απαντήσεων στις δοκιμές χωρίς τεχνικό πρόβλημα, ανεξάρτητα από τον χρόνο τους.",
        "Presses during the cross (ignored):": "Πατήματα όσο εμφανιζόταν ο σταυρός (δεν μετρούν):",
        "Input:": "Τρόπος απάντησης:",
        "keys": "πλήκτρα",
        "touch": "αφή",
        "mouse": "ποντίκι",
        "pen": "γραφίδα",
        "mixed": "μικτός",
        "none": "κανένας"
    })
} satisfies TaskRuntimeCopyEntry
