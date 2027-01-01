import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "Κατηγορίες και παραδείγματα",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Στην οθόνη εμφανίζονται ζεύγη από μια κατηγορία και ένα παράδειγμα, όπως ΚΑΙΡΟΣ – Χαλάζι. Απομνημόνευσε καλά τα ζεύγη. Μετά ακολουθούν ερωτήσεις για μερικά από τα παραδείγματα: βλέπεις την κατηγορία και την αρχή της λέξης και πληκτρολογείς ολόκληρη τη λέξη. Ύστερα από μια σύντομη δοκιμασία με ψηφία υπάρχουν και άλλες ερωτήσεις για τα ζεύγη. Μην κρατάς σημειώσεις και κράτα αυτή τη σελίδα στο προσκήνιο.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "Επόμενο",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "Κατηγορίες και παραδείγματα",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Στην οθόνη εμφανίζονται ζεύγη από μια κατηγορία και ένα παράδειγμα, όπως ΚΑΙΡΟΣ – Χαλάζι. Απομνημόνευσε καλά τα ζεύγη. Μετά ακολουθούν ερωτήσεις για μερικά από τα παραδείγματα: βλέπεις την κατηγορία και την αρχή της λέξης και πληκτρολογείς ολόκληρη τη λέξη. Ύστερα από μια σύντομη δοκιμασία με ψηφία υπάρχουν και άλλες ερωτήσεις για τα ζεύγη. Μην κρατάς σημειώσεις και κράτα αυτή τη σελίδα στο προσκήνιο.",
        "Try the procedure": "Δοκίμασε τη διαδικασία",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "Η εξάσκηση σταμάτησε προσωρινά. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "Τώρα δύο ερωτήσεις εξάσκησης. Πληκτρολόγησε ολόκληρη τη λέξη και πάτησε Enter ή «Επόμενο».",
        "Start the sample questions": "Έναρξη ερωτήσεων εξάσκησης",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "Τώρα θα εμφανιστούν 24 ζεύγη από μια κατηγορία και ένα παράδειγμα, από 3 δευτερόλεπτα το καθένα. Απομνημόνευσε όσο περισσότερα ζεύγη μπορείς. Μην κρατάς σημειώσεις.",
        "Start the pairs": "Έναρξη της παρουσίασης",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "Η σελίδα ήταν στο παρασκήνιο και η παρουσίαση των ζευγών διακόπηκε. Οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση με την τάξη, αλλά μπορείς να ολοκληρώσεις τη δοκιμασία.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "Τώρα μερικές ερωτήσεις για τα ζεύγη. Βλέπεις την κατηγορία και τα δύο πρώτα γράμματα μιας λέξης από τα ζεύγη. Πληκτρολόγησε ολόκληρη τη λέξη και πάτησε Enter ή «Επόμενο». Αν δεν θυμάσαι τη λέξη, πάτησε απλώς «Επόμενο». Έχεις έως 7 δευτερόλεπτα για κάθε ερώτηση.",
        "Start the questions": "Έναρξη των ερωτήσεων",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "Η σελίδα ήταν στο παρασκήνιο και οι ερωτήσεις διακόπηκαν. Οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση με την τάξη, αλλά μπορείς να ολοκληρώσεις τη δοκιμασία.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "Μια σύντομη δοκιμασία με ψηφία: απάντησε για κάθε ψηφίο αν είναι ζυγό ή μονό. Πλήκτρο F ή «ζυγό», πλήκτρο J ή «μονό». Κάθε ψηφίο μένει στην οθόνη 3 δευτερόλεπτα.",
        "Start the digits": "Έναρξη: ψηφία",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "Τέλος, βλέπεις μια κατηγορία και το πρώτο γράμμα μιας λέξης από τα ζεύγη. Πληκτρολόγησε ολόκληρη τη λέξη. Δεν υπάρχει ανατροφοδότηση. Έχεις έως 8 δευτερόλεπτα για κάθε ερώτηση.",
        "Start the final questions": "Έναρξη των τελικών ερωτήσεων",
        "The page was in the background. This question does not count. The next question follows.": "Η σελίδα ήταν στο παρασκήνιο. Αυτή η ερώτηση δεν μετρά. Ακολουθεί η επόμενη ερώτηση.",
        "Done. Your answers are saved.": "Τελείωσες. Οι απαντήσεις σου αποθηκεύτηκαν.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "Εξάσκηση · Ζεύγος ",
        " of 2": " από 2",
        "Pair ": "Ζεύγος ",
        " of 24": " από 24",
        "Practice · Question ": "Εξάσκηση · Ερώτηση ",
        "Question ": "Ερώτηση ",
        " of 18": " από 18",
        "Digit ": "Ψηφίο ",
        " of 10": " από 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "Σωστό.",
        "The word was: ": "Η λέξη ήταν: ",
        "word begins with": "η λέξη αρχίζει από",
        "Please type one word only.": "Γράψε μόνο μία λέξη.",
        "At most 40 characters.": "Έως 40 χαρακτήρες.",
        "Nothing comes to mind? Just press “Next”.": "Δεν θυμάσαι τη λέξη; Πάτησε απλώς «Επόμενο».",
        // the digits
        "Even or odd?": "Ζυγό ή μονό;",
        "even": "ζυγό",
        "odd": "μονό",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "Τερματισμός δοκιμασίας",
        "End the task now? Your answers so far will then not be analysed.": "Τερματισμός της δοκιμασίας τώρα; Οι μέχρι τώρα απαντήσεις σου δεν θα αναλυθούν.",
        "Continue task": "Συνέχιση δοκιμασίας",
        "The task stops after the current pair, question or digit.": "Η δοκιμασία σταματά μετά το τρέχον ζεύγος, την τρέχουσα ερώτηση ή το τρέχον ψηφίο."
    }),
    summary: section({
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "You ended the task early. No result was computed.": "Τερμάτισες τη δοκιμασία πριν ολοκληρωθεί. Δεν υπολογίστηκε αποτέλεσμα.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "Λέξεις με εξάσκηση (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "Λέξεις σύγκρισης για Rp+ (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "Λέξεις χωρίς εξάσκηση από κατηγορίες με εξάσκηση (Rp−)",
        "Comparison words for Rp− (Nrp−)": "Λέξεις σύγκρισης για Rp− (Nrp−)",
        " of ": " από ",
        "Your difference Nrp− minus Rp−: ": "Η διαφορά σου, Nrp− μείον Rp−: ",
        "Your practice benefit Rp+ minus Nrp+: ": "Το όφελός σου από την εξάσκηση, Rp+ μείον Nrp+: ",
        "cannot be determined": "δεν μπορεί να προσδιοριστεί",
        " points": " ποσοστιαίες μονάδες",
        "In the first questions you practised words from: ": "Στις πρώτες ερωτήσεις έκανες εξάσκηση σε λέξεις από τις κατηγορίες: ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "Με έξι λέξεις σε κάθε ομάδα, μία μόνο λέξη μετατοπίζει την τιμή σου κατά περίπου 17 ποσοστιαίες μονάδες. Γι’ αυτό η δική σου τιμή είναι πολύ αβέβαιη. Συμπεράσματα βγαίνουν μόνο από τον μέσο όρο της τάξης.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "Οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση με την τάξη, επειδή η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή.",
        "Your run is not in the class comparison because the first questions were interrupted.": "Οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση με την τάξη, επειδή οι πρώτες ερωτήσεις διακόπηκαν.",
        "Your run is not in the class comparison because the pairs were interrupted.": "Οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση με την τάξη, επειδή η παρουσίαση των ζευγών διακόπηκε.",
        "Your run is not in the class comparison because the first questions have no answer.": "Οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση με την τάξη, επειδή στις πρώτες ερωτήσεις δεν δόθηκε καμία απάντηση.",
        "Your run is not in the class comparison because the final questions have no answer.": "Οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση με την τάξη, επειδή στις τελικές ερωτήσεις δεν δόθηκε καμία απάντηση.",
        "Your run is not in the class comparison because too few questions were valid.": "Οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση με την τάξη, επειδή οι έγκυρες ερωτήσεις ήταν πολύ λίγες.",
        "Your run is not in the class comparison because it used an earlier word list.": "Οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση με την τάξη, επειδή χρησιμοποιήθηκε παλαιότερη λίστα λέξεων.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "Οι κατηγορίες στις οποίες έκανες εξάσκηση ορίστηκαν τυχαία. Ο διακομιστής μοίραζε εναλλάξ τέσσερις παραλλαγές, ώστε στο σύνολο της τάξης να γίνει εξάσκηση σε κάθε κατηγορία και σε κάθε λέξη περίπου εξίσου συχνά. Το ερώτημα ήταν πώς η εξάσκηση σε μερικές λέξεις επηρεάζει τις υπόλοιπες λέξεις της ίδιας κατηγορίας.",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "Οι κατηγορίες στις οποίες έκανες εξάσκηση ορίστηκαν τυχαία. Στο σύνολο πολλών ατόμων, η εξάσκηση γίνεται εξίσου συχνά σε κάθε κατηγορία και σε κάθε λέξη. Το ερώτημα ήταν πώς η εξάσκηση σε μερικές λέξεις επηρεάζει τις υπόλοιπες λέξεις της ίδιας κατηγορίας.",
        // the projector's panel (rendered with this section)
        "German word material": "Γερμανικό λεκτικό υλικό",
        "English word material": "Αγγλικό λεκτικό υλικό",
        "Half": "Μισό",
        "Category": "Κατηγορία",
        "Set 1": "Σετ 1",
        "Set 2": "Σετ 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "Ο διακομιστής όρισε για κάθε άτομο σε ποιο μισό και σε ποιο σετ θα γινόταν εξάσκηση (παραλλαγές A1, A2, B1, B2)."
    })
} satisfies TaskRuntimeCopyEntry
