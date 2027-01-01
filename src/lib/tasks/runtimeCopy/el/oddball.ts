import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "Τετράγωνο ή ρόμβος;",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "Στο κέντρο εμφανίζεται κάθε φορά ένα σχήμα: ένα τετράγωνο ή ένας ρόμβος (ένα τετράγωνο στηριγμένο στη μία γωνία του). Απάντησε ποιο σχήμα βλέπεις, όσο πιο γρήγορα και σωστά μπορείς: F για το τετράγωνο, J για τον ρόμβο. Κράτα τον έναν δείκτη στο F και τον άλλο στο J και μην απαντάς με το ποντίκι ή την επιφάνεια αφής. Σε κινητό ή τάμπλετ, πάτησε το αριστερό ή το δεξί κουμπί κάτω από την εικόνα και κράτα ένα δάχτυλο πάνω από κάθε κουμπί (στο κινητό, τους δύο αντίχειρες). Το σχήμα μένει στην οθόνη μέχρι να απαντήσεις, το πολύ 1,5 δευτερόλεπτο. Μετρά το πρώτο πάτημα.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Πρώτα κάνεις 8 δοκιμές εξάσκησης με ανατροφοδότηση. Ακολουθούν δύο μέρη με 84 δοκιμές το καθένα και ένα σύντομο διάλειμμα ανάμεσά τους. Όλη η δοκιμασία διαρκεί περίπου 4 λεπτά.",
        "8 practice trials, then 2 parts of 84 trials each": "8 δοκιμές εξάσκησης, μετά 2 μέρη με 84 δοκιμές το καθένα"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "Τετράγωνο: πλήκτρο F ή αριστερό κουμπί",
        "Diamond: key J or right field": "Ρόμβος: πλήκτρο J ή δεξί κουμπί",
        // the answer fields
        "Square": "Τετράγωνο",
        "Diamond": "Ρόμβος",
        // the progress line
        "Get ready …": "Ετοιμάσου…",
        "Practice · trial ": "Εξάσκηση · δοκιμή ",
        " of 8": " από 8",
        "Part ": "Μέρος ",
        " of 2 · trial ": " από 2 · δοκιμή ",
        " of 84": " από 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "Στο κέντρο εμφανίζεται κάθε φορά ένα σχήμα: ένα τετράγωνο ή ένας ρόμβος (ένα τετράγωνο στηριγμένο στη μία γωνία του). Απάντησε ποιο σχήμα βλέπεις, όσο πιο γρήγορα και σωστά μπορείς: F για το τετράγωνο, J για τον ρόμβο. Κράτα τον έναν δείκτη στο F και τον άλλο στο J και μην απαντάς με το ποντίκι ή την επιφάνεια αφής. Σε κινητό ή τάμπλετ, πάτησε το αριστερό ή το δεξί κουμπί κάτω από την εικόνα και κράτα ένα δάχτυλο πάνω από κάθε κουμπί (στο κινητό, τους δύο αντίχειρες). Το σχήμα μένει στην οθόνη μέχρι να απαντήσεις, το πολύ 1,5 δευτερόλεπτο. Μετρά το πρώτο πάτημα.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Πρώτα κάνεις 8 δοκιμές εξάσκησης με ανατροφοδότηση. Ακολουθούν δύο μέρη με 84 δοκιμές το καθένα και ένα σύντομο διάλειμμα ανάμεσά τους. Όλη η δοκιμασία διαρκεί περίπου 4 λεπτά.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "Η εξάσκηση ολοκληρώθηκε. Σωστές απαντήσεις: ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " από 8. Τώρα αρχίζει το μέρος 1 με 84 δοκιμές. Από εδώ και πέρα θα βλέπεις ανατροφοδότηση μόνο όταν απαντάς λάθος, πολύ νωρίς ή πολύ αργά.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "Στο κύριο μέρος μην απαντάς με ποντίκι, επιφάνεια αφής ή γραφίδα. Στο λάπτοπ χρησιμοποίησε τα πλήκτρα F και J (έναν δείκτη στο καθένα). Σε κινητό ή τάμπλετ κράτα ένα δάχτυλο πάνω από κάθε κουμπί.",
        "Start part 1": "Έναρξη του μέρους 1",
        "Repeat practice": "Επανάληψη της εξάσκησης",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "Διάλειμμα. Ολοκληρώθηκε το μέρος 1 από 2. Συνέχισε όταν θέλεις.",
        "Start part 2": "Έναρξη του μέρους 2",
        "Done – thank you!": "Τελείωσες. Ευχαριστούμε!",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "Σωστό",
        "Wrong key – that was the square (F)": "Λάθος απάντηση. Ήταν το τετράγωνο (F)",
        "Wrong key – that was the diamond (J)": "Λάθος απάντηση. Ήταν ο ρόμβος (J)",
        "Wrong key": "Λάθος απάντηση",
        "Too slow": "Πολύ αργά",
        "Too early": "Πολύ νωρίς",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "Η δοκιμασία βρίσκεται σε παύση.",
        "The last trial does not count.": "Η τελευταία δοκιμή δεν μετρά.",
        "Resume": "Συνέχεια",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Βεβαιώσου ότι η γκρίζα περιοχή και τα δύο κουμπιά απάντησης φαίνονται ολόκληρα και μετά συνέχισε.",
        "Continue": "Συνέχεια",
        // "End task" and its dialog, verbatim
        "End task": "Τερματισμός δοκιμασίας",
        "End the task? Your answers so far will then not count towards the class result.": "Τερματισμός της δοκιμασίας; Οι μέχρι τώρα απαντήσεις σου δεν θα μετρήσουν στο αποτέλεσμα της τάξης.",
        "Keep going": "Συνέχεια",
        "End": "Τερματισμός",
        "The question about ending appears after this trial.": "Η ερώτηση για τον τερματισμό θα εμφανιστεί μετά από αυτή τη δοκιμή."
    }),
    summary: section({
        "Oddball task: rare and frequent shapes": "Δοκιμασία oddball: σπάνια και συχνά σχήματα",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "You ended the task early. This round gives no difference value.": "Τερμάτισες τη δοκιμασία πριν ολοκληρωθεί. Από αυτόν τον γύρο δεν προκύπτει τιμή διαφοράς.",
        "It does not count towards the class result.": "Δεν μετρά στο αποτέλεσμα της τάξης.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "Συχνό σχήμα",
        "Rare shape": "Σπάνιο σχήμα",
        "Your difference": "Η διαφορά σου",
        "Right after a change of shape": "Αμέσως μετά από αλλαγή σχήματος",
        "varies a lot: fewer trials": "μεγάλες διακυμάνσεις: λιγότερες δοκιμές",
        "Wrong key: frequent / rare": "Λάθη: συχνό / σπάνιο",
        "Too slow / too early": "Πολύ αργά / πολύ νωρίς",
        "missing": "λείπει",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "Για να υπολογιστεί η διαφορά σου χρειάζονται περισσότερες αξιοποιήσιμες απαντήσεις: σε κάθε μέρος τουλάχιστον 10 σωστές στο σπάνιο και 40 στο συχνό σχήμα, η καθεμία από 150 ms έως 1,5 s.",
        "Averaged over both parts, you answered the same shape ": "Κατά μέσο όρο στα δύο μέρη, στο ίδιο σχήμα απάντησες κατά ",
        " ms more slowly when it was rare than when it was frequent.": " ms πιο αργά όταν ήταν σπάνιο από ό,τι όταν ήταν συχνό.",
        " ms faster when it was rare than when it was frequent.": " ms πιο γρήγορα όταν ήταν σπάνιο από ό,τι όταν ήταν συχνό.",
        "You answered the same shape just as fast whether it was rare or frequent.": "Στο ίδιο σχήμα απάντησες το ίδιο γρήγορα, είτε ήταν σπάνιο είτε συχνό.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "Περισσότερες από μία στις δέκα απαντήσεις σου δόθηκαν με ποντίκι, επιφάνεια αφής ή γραφίδα. Τότε κάθε αλλαγή σχήματος απαιτεί μια κίνηση προς το άλλο κουμπί, και το σπάνιο σχήμα εμφανίζεται σχεδόν πάντα μετά από το άλλο. Γι’ αυτό η διαφορά σου περιέχει και τον χρόνο αυτής της κίνησης.",
        "That is why it does not count towards the class result.": "Γι’ αυτό δεν μετρά στο αποτέλεσμα της τάξης.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "Στο μέρος 1 σπάνιο ήταν το τετράγωνο, στο μέρος 2 ο ρόμβος.",
        "In part 1 the diamond was rare, in part 2 the square.": "Στο μέρος 1 σπάνιος ήταν ο ρόμβος, στο μέρος 2 το τετράγωνο.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Αυτή ήταν επανάληψη στην ίδια συσκευή. Οι τιμές σου εμφανίζονται εδώ, αλλά στο αποτέλεσμα της τάξης μετρά μόνο ο πρώτος γύρος."
    })
} satisfies TaskRuntimeCopyEntry
