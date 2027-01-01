import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "Δύο λέξεις και μια κουκκίδα",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Κοίταξε το σημάδι στο κέντρο. Μετά εμφανίζονται δύο λέξεις. Μόλις εμφανιστεί η κουκκίδα, απάντησε αν είναι αριστερά ή δεξιά, όσο πιο γρήγορα και σωστά μπορείς. Δεν χρειάζεται να αξιολογήσεις τις λέξεις.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "Πάτησε F ή το αριστερό πεδίο όταν η κουκκίδα είναι αριστερά, και J ή το δεξί πεδίο όταν είναι δεξιά. Έχεις έως 1,5 δευτερόλεπτα. Μετρά το πρώτο πάτημα.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Πρώτα κάνεις 8 δοκιμές εξάσκησης με ανατροφοδότηση. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "8 practice trials, then 96 trials in 2 blocks": "8 δοκιμές εξάσκησης, μετά 96 δοκιμές σε 2 μπλοκ",
        // the example on the instructions page
        "Two words": "Δύο λέξεις",
        "Then a dot: here on the left": "Μετά μια κουκκίδα: εδώ αριστερά",
        "left": "αριστερά",
        "right": "δεξιά"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "Δύο λέξεις",
        "Then a dot: here on the left": "Μετά μια κουκκίδα: εδώ αριστερά",
        // the answer areas (the specification's sides)
        "left": "αριστερά",
        "right": "δεξιά",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Κοίταξε το σημάδι στο κέντρο. Μετά εμφανίζονται δύο λέξεις. Μόλις εμφανιστεί η κουκκίδα, απάντησε αν είναι αριστερά ή δεξιά, όσο πιο γρήγορα και σωστά μπορείς. Δεν χρειάζεται να αξιολογήσεις τις λέξεις.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "Πάτησε F ή το αριστερό πεδίο όταν η κουκκίδα είναι αριστερά, και J ή το δεξί πεδίο όταν είναι δεξιά.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "Μερικές λέξεις αφορούν τον φόβο, τις συγκρούσεις και τον πόνο. Μπορείς να παραλείψεις τη δοκιμασία.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the status line
        "Get ready …": "Ετοιμάσου…",
        "Practice trial ": "Δοκιμή εξάσκησης ",
        " of 8": " από 8",
        "Trial ": "Δοκιμή ",
        " of 96": " από 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "Σωστό",
        "The dot was on the left.": "Η κουκκίδα ήταν αριστερά.",
        "The dot was on the right.": "Η κουκκίδα ήταν δεξιά.",
        "No answer recorded": "Δεν καταγράφηκε απάντηση",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "Η εξάσκηση ολοκληρώθηκε. Ακολουθούν 96 δοκιμές σε δύο μπλοκ, με σύντομο διάλειμμα μετά από 48. Από εδώ και πέρα δεν υπάρχει ανατροφοδότηση.",
        "Start 96 trials": "Έναρξη των 96 δοκιμών",
        "Short break. Continue when you are ready.": "Σύντομο διάλειμμα. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "Τερματισμός δοκιμασίας εδώ",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "Τερματισμός της δοκιμασίας εδώ; Οι μέχρι τώρα απαντήσεις σου αποθηκεύονται, αλλά από αυτόν τον γύρο δεν θα προκύψει τιμή διαφοράς.",
        "Continue the task": "Συνέχιση δοκιμασίας",
        "End the task": "Τερματισμός δοκιμασίας",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "Έλεγξε ότι το γκρίζο πεδίο και τα δύο πεδία απάντησης φαίνονται ολόκληρα και μετά συνέχισε.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή στη διάρκεια μιας δοκιμής άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή δεν μετρά. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Συνέχισε όταν θέλεις.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "Ανίχνευση κουκκίδας με συναισθηματικές λέξεις (dot probe): επίδειξη της μεθόδου",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "You ended the task early. This round gives no difference value.": "Τερμάτισες τη δοκιμασία πριν ολοκληρωθεί. Από αυτόν τον γύρο δεν προκύπτει τιμή διαφοράς.",
        "Your difference in this round:": "Η διαφορά σου σε αυτόν τον γύρο:",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(κουκκίδα στη θέση της ουδέτερης λέξης μείον κουκκίδα στη θέση της συναισθηματικής λέξης). Περιγράφει μόνο αυτόν τον γύρο και δεν λέει τίποτα για το πόσο άγχος έχει ένα άτομο.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "Για τη σύγκριση χρειάζονται τουλάχιστον 16 έγκυρες σωστές απαντήσεις σε καθέναν από τους τέσσερις συνδυασμούς. Σε έναν από αυτούς δεν συμπληρώθηκαν.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "Για τις τιμές των δύο μπλοκ χρειάζονται τουλάχιστον 8 έγκυρες σωστές απαντήσεις ανά συνδυασμό και μπλοκ.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "Σε κάθε ζεύγος η μία λέξη ήταν συναισθηματική (αρνητική) και η άλλη ουδέτερη. Συμβατή δοκιμή: η κουκκίδα εμφανιζόταν εκεί όπου ήταν πριν η συναισθηματική λέξη. Ασύμβατη δοκιμή: εμφανιζόταν εκεί όπου ήταν πριν η ουδέτερη λέξη. Και τα δύο είδη ήταν εξίσου συχνά. Θετική διαφορά σημαίνει ότι σε αυτόν τον γύρο οι απαντήσεις ήταν πιο γρήγορες όταν η κουκκίδα εμφανιζόταν στη θέση της συναισθηματικής λέξης. Το μηδέν και οι αρνητικές τιμές είναι εξίσου έγκυρα αποτελέσματα.",
        "Difference": "Διαφορά",
        "incongruent minus congruent": "ασύμβατη μείον συμβατή",
        "Block 1": "Μπλοκ 1",
        "Block 2": "Μπλοκ 2",
        "Block 1 (ms)": "Μπλοκ 1 (ms)",
        "Block 2 (ms)": "Μπλοκ 2 (ms)",
        "difference in block 1": "διαφορά στο μπλοκ 1",
        "difference in block 2": "διαφορά στο μπλοκ 2",
        "Correct answers": "Σωστές απαντήσεις",
        "of": "από",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "Η διάμεσος των χρόνων αντίδρασής σου ανά συνδυασμό (σωστές απαντήσεις από 150 έως 1.500 ms), με τις έγκυρες απαντήσεις από όσες δοκιμές εμφανίστηκαν και τις διαμέσους των δύο μπλοκ. Η συμβατή συνθήκη είναι ο μέσος όρος των δύο πρώτων γραμμών, η ασύμβατη ο μέσος όρος των δύο τελευταίων.",
        "Combination": "Συνδυασμός",
        "Median": "Διάμεσος",
        "Valid": "Έγκυρες",
        "Emotional left, dot left": "Συναισθηματική αριστερά, κουκκίδα αριστερά",
        "Emotional right, dot right": "Συναισθηματική δεξιά, κουκκίδα δεξιά",
        "Emotional left, dot right": "Συναισθηματική αριστερά, κουκκίδα δεξιά",
        "Emotional right, dot left": "Συναισθηματική δεξιά, κουκκίδα αριστερά",
        "congruent": "συμβατή",
        "incongruent": "ασύμβατη",
        "Correct answers when the dot was at the emotional word:": "Σωστές απαντήσεις όταν η κουκκίδα ήταν στη θέση της συναισθηματικής λέξης:",
        ", at the neutral word:": ", στη θέση της ουδέτερης λέξης:",
        ". Errors:": ". Λάθη:",
        ", no answer within 1.5 seconds:": ", χωρίς απάντηση μέσα σε 1,5 δευτερόλεπτα:",
        ", too early (under 150 ms):": ", πολύ νωρίς (κάτω από 150 ms):",
        ", technically disturbed:": ", με τεχνικό πρόβλημα:"
    })
} satisfies TaskRuntimeCopyEntry
