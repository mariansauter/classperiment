import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "Η κρυφή κατάταξη",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "Έξι επινοημένα ονόματα έχουν μία σταθερή κατάταξη. Σε κάθε ζεύγος επίλεξε το όνομα που είναι ψηλότερα στην κατάταξη. Στην αρχή μπορείς να απαντάς στην τύχη. Στη φάση εκμάθησης βλέπεις μετά από κάθε απάντηση ποιο όνομα είναι ψηλότερα. Αργότερα εξετάζονται γνωστά και νέα ζεύγη, χωρίς να βλέπεις αν απάντησες σωστά. Η κατάταξη μένει η ίδια. Μην κρατήσεις σημειώσεις.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "Απάντησε με την αριστερή ή τη δεξιά κάρτα ή με τα πλήκτρα F (αριστερά) και J (δεξιά). Κάθε ζεύγος μένει στην οθόνη το πολύ 4 δευτερόλεπτα. Δεν υπάρχει επιλογή «Δεν ξέρω» και δεν μπορείς να παραλείψεις μεμονωμένα ζεύγη. Μπορείς όμως να σταματήσεις οποιαδήποτε στιγμή με το κουμπί «Τερματισμός δοκιμασίας».",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 συγκρίσεις εξάσκησης, 2 έως 4 μπλοκ εκμάθησης των 20 συγκρίσεων και μετά 48 συγκρίσεις στο τεστ"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "Πρώτα τέσσερις συγκρίσεις εξάσκησης με δύο άλλα ονόματα. Δεν μετρούν στο αποτέλεσμα.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "Επίλεξε το όνομα που είναι ψηλότερα στην κατάταξη: αριστερή κάρτα ή F, δεξιά κάρτα ή J.",
        "Choose the name that ranks higher: tap its card.": "Επίλεξε το όνομα που είναι ψηλότερα στην κατάταξη: πάτησε την κάρτα του.",
        // the specification's buttons
        "Start practice": "Έναρξη εξάσκησης",
        "Start learning": "Έναρξη εκμάθησης",
        "Start test": "Έναρξη τεστ",
        // the specification's counters
        "Practice comparison ": "Σύγκριση εξάσκησης ",
        " of 4": " από 4",
        "Learning block ": "Μπλοκ εκμάθησης ",
        " of at most 4": " από 4 το πολύ",
        "Comparison ": "Σύγκριση ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · Σύγκριση ",
        " of 20": " από 20",
        " of 48": " από 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "Σωστό: ",
        " ranks higher.": " είναι ψηλότερα.",
        "No answer. ": "Χωρίς απάντηση. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "Σύντομο διάλειμμα. Σε λίγο ακολουθεί το μπλοκ εκμάθησης ",
        " of at most 4 follows in a moment.": " από 4 το πολύ.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "Η εξάσκηση τελείωσε. Τώρα αρχίζει η φάση εκμάθησης με τα έξι ονόματα της κατάταξης.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "Μετά από κάθε απάντηση βλέπεις ποιο όνομα είναι ψηλότερα. Τα μπλοκ εκμάθησης είναι 2 έως 4, με 20 συγκρίσεις το καθένα.",
        // the end of learning, called neutrally
        "The learning phase is over.": "Η φάση εκμάθησης τελείωσε.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "Ακολουθούν 48 συγκρίσεις χωρίς να βλέπεις αν απάντησες σωστά. Κάποια ζεύγη είναι γνωστά από τη φάση εκμάθησης, άλλα είναι νέα. Όπως και πριν, επίλεξε το όνομα που είναι ψηλότερα. Η κατάταξη είναι η ίδια. Αν έχεις αμφιβολία, επίλεξε ό,τι σου φαίνεται πιο πιθανό.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "Η εξάσκηση σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή υπήρχε μπροστά άλλο παράθυρο. Αυτή η σύγκριση εξάσκησης θα εμφανιστεί ξανά. Συνέχισε όταν θέλεις.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "Η εξάσκηση σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή υπήρχε μπροστά άλλο παράθυρο. Ακολουθεί η επόμενη σύγκριση εξάσκησης. Συνέχισε όταν θέλεις.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "Η εξάσκηση σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή υπήρχε μπροστά άλλο παράθυρο. Η εξάσκηση ολοκληρώθηκε. Συνέχισε όταν θέλεις.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "Η σελίδα ήταν στο παρασκήνιο ή υπήρχε μπροστά άλλο παράθυρο. Γι’ αυτό οι απαντήσεις σου δεν περιλαμβάνονται στα αποτελέσματα της τάξης. Το δικό σου αποτέλεσμα θα το δεις κανονικά. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "Η δοκιμασία θα μείνει ανολοκλήρωτη. Τερματισμός δοκιμασίας;",
        "End task": "Τερματισμός δοκιμασίας",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "Μεταβατικός συλλογισμός: εκμάθηση μιας κρυφής κατάταξης",
        "You ended the task early. This run gives no transfer value.": "Τερμάτισες τη δοκιμασία πριν από το τέλος. Έτσι δεν προκύπτει τιμή μεταφοράς της μάθησης.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "Η δοκιμασία διακόπηκε: στη διάρκεια μιας σύγκρισης η σελίδα ήταν στο παρασκήνιο, υπήρχε μπροστά άλλο παράθυρο ή άνοιξε το παράθυρο τερματισμού. Οι απαντήσεις σου δεν περιλαμβάνονται στα αποτελέσματα της τάξης. Οι τιμές σου αφορούν μόνο αυτή τη συμμετοχή.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή (προηγούμενη έκθεση). Αυτή η συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "Έφτασες στο κριτήριο μάθησης.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "Στα διαθέσιμα μπλοκ δεν έφτασες στο κριτήριο μάθησης. Επομένως η τιμή του τεστ αφορά μια κατάταξη που ίσως δεν είχες μάθει ακόμη με σιγουριά.",
        "Learning blocks completed:": "Μπλοκ εκμάθησης που ολοκληρώθηκαν:",
        "Block ": "Μπλοκ ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": ": ",
        " of 20 correct": " από 20 σωστές",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "Πάρα πολλές συγκρίσεις χωρίς απάντηση:",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " από 48 στο τεστ. Τις τιμές του τεστ τις βλέπεις μόνο εσύ και έχουν περιγραφικό χαρακτήρα.",
        "Untrained inner pairs": "Νέα εσωτερικά ζεύγη",
        "correct: ": "σωστές: ",
        " of 24": " από 24",
        "Trained neighbouring pairs": "Γνωστά γειτονικά ζεύγη",
        " of 10": " από 10",
        "Untrained pairs with an endpoint": "Νέα ζεύγη με ένα άκρο της κατάταξης",
        " of 14": " από 14",
        "First encounter with each inner pair": "Πρώτη εμφάνιση κάθε εσωτερικού ζεύγους",
        "correct out of 3 – very few comparisons, very uncertain": "σωστές από 3 – πολύ λίγες συγκρίσεις, πολύ μεγάλη αβεβαιότητα",
        "Rank distance": "Απόσταση στην κατάταξη",
        "Distance 2: ": "Απόσταση 2: ",
        "Distance 3: ": "Απόσταση 3: ",
        "Accuracy at distance 3 minus distance 2:": "Ακρίβεια στην απόσταση 3 μείον απόσταση 2:",
        " points": " ποσοστιαίες μονάδες",
        "Time of correct answers (median): distance 2 ": "Χρόνος σωστών απαντήσεων (διάμεσος): απόσταση 2 ",
        " ms, distance 3 ": " ms, απόσταση 3 ",
        " ms; distance 2 minus distance 3: ": " ms· απόσταση 2 μείον απόσταση 3: ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "Για τη σύγκριση των χρόνων δεν υπάρχουν αρκετές σωστές απαντήσεις και στα τρία εσωτερικά ζεύγη.",
        "No answer within 4 s:": "Χωρίς απάντηση μέσα σε 4 s:",
        " of 48": " από 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "Οι τιμές αυτές αφορούν μόνο αυτή τη συμμετοχή σου. Δεν αποτελούν ούτε διάγνωση ούτε βαθμό. Ο τρόπος με τον οποίο έμαθες την κατάταξη δεν μπορεί να κριθεί μόνο από αυτή τη δοκιμασία.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "Εμφάνιση της κατάταξης",
        "highest rank": "ψηλότερη θέση",
        "lowest rank": "χαμηλότερη θέση"
    })
} satisfies TaskRuntimeCopyEntry
