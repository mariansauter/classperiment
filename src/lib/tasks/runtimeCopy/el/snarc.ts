import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "Μονός ή ζυγός;",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "Σε κάθε δοκιμή εμφανίζεται στο κέντρο ένα ψηφίο. Απάντησε αν ο αριθμός είναι μονός ή ζυγός, όσο πιο γρήγορα και σωστά μπορείς.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "Η μία απάντηση αντιστοιχεί στην αριστερή πλευρά και η άλλη στη δεξιά. Η δοκιμασία έχει δύο μέρη. Μετά το πρώτο μέρος η αντιστοίχιση αντιστρέφεται. Πριν από κάθε μέρος βλέπεις την αντιστοίχιση και κάνεις 8 δοκιμές εξάσκησης με ανατροφοδότηση.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "Στο λάπτοπ: αριστερός δείκτης στο F, δεξιός δείκτης στο J. Μη χρησιμοποιήσεις το ποντίκι. Στο κινητό: κράτα το όρθιο με τα δύο χέρια και πάτησε το αριστερό κουμπί με τον αριστερό αντίχειρα και το δεξί κουμπί με τον δεξιό.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "Οι δοκιμές είναι συνολικά 160. Όλη η δοκιμασία διαρκεί περίπου 5 λεπτά."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "αριστερά (F)",
        "right (J)": "δεξιά (J)",
        "Which side is even and which is odd is shown before each part.": "Πριν από κάθε μέρος βλέπεις ποια πλευρά είναι για τους ζυγούς και ποια για τους μονούς αριθμούς.",
        // the progress line
        "Get ready …": "Ετοιμάσου…",
        "Practice · trial ": "Εξάσκηση · δοκιμή ",
        " of 8": " από 8",
        "Part ": "Μέρος ",
        " of 2 · trial ": " από 2 · δοκιμή ",
        " of 80": " από 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "ζυγός",
        "odd": "μονός",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "Αριστερή πλευρά – πλήκτρο F: ζυγός · Δεξιά πλευρά – πλήκτρο J: μονός",
        "Left side – key F: odd · Right side – key J: even": "Αριστερή πλευρά – πλήκτρο F: μονός · Δεξιά πλευρά – πλήκτρο J: ζυγός",
        "Left field – left thumb: even · Right field – right thumb: odd": "Αριστερό κουμπί – αριστερός αντίχειρας: ζυγός · Δεξί κουμπί – δεξιός αντίχειρας: μονός",
        "Left field – left thumb: odd · Right field – right thumb: even": "Αριστερό κουμπί – αριστερός αντίχειρας: μονός · Δεξί κουμπί – δεξιός αντίχειρας: ζυγός",
        // the screens, verbatim
        "Part 1 of 2": "Μέρος 1 από 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "Απάντησε όσο πιο γρήγορα και σωστά μπορείς. Πρώτα κάνεις 8 δοκιμές εξάσκησης με ανατροφοδότηση.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        "Practice is over: ": "Η εξάσκηση ολοκληρώθηκε. Σωστές απαντήσεις: ",
        " of 8 correct. Part ": " από 8. Τώρα αρχίζει το μέρος ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " από 2: 80 δοκιμές με αυτή την αντιστοίχιση. Από εδώ και πέρα θα βλέπεις ανατροφοδότηση μόνο μετά από λάθος.",
        "Please answer with the keys F and J, not with the mouse.": "Απάντησε με τα πλήκτρα F και J, όχι με το ποντίκι.",
        "Start part 1": "Έναρξη του μέρους 1",
        "Start part 2": "Έναρξη του μέρους 2",
        "Repeat practice": "Επανάληψη της εξάσκησης",
        "Part 1 is done – take a short break. Now the assignment switches:": "Το μέρος 1 ολοκληρώθηκε. Κάνε ένα σύντομο διάλειμμα. Τώρα η αντιστοίχιση αντιστρέφεται:",
        "You first practise 8 trials with feedback again.": "Πρώτα κάνεις πάλι 8 δοκιμές εξάσκησης με ανατροφοδότηση.",
        "Done – thank you!": "Τελείωσες. Ευχαριστούμε!",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "Σωστό",
        "Wrong": "Λάθος",
        "Too slow": "Πολύ αργά",
        "Too early": "Πολύ νωρίς",
        "Left: even · Right: odd": "Αριστερά: ζυγός · Δεξιά: μονός",
        "Left: odd · Right: even": "Αριστερά: μονός · Δεξιά: ζυγός",
        "Too early – wait until the digit appears.": "Πολύ νωρίς. Περίμενε μέχρι να εμφανιστεί το ψηφίο.",
        // the pause page, verbatim
        "The task is paused.": "Η δοκιμασία βρίσκεται σε παύση.",
        "The last trial does not count.": "Η τελευταία δοκιμή δεν μετρά.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "Βεβαιώσου ότι η ανοιχτόγκριζη περιοχή με το ψηφίο και τα δύο κουμπιά απάντησης φαίνονται ολόκληρα και μετά πάτησε «Συνέχεια».",
        "Resume": "Συνέχεια",
        // "End task" and its dialog, verbatim
        "End task": "Τερματισμός δοκιμασίας",
        "End the task? Your answers so far will then not count towards the class result.": "Τερματισμός της δοκιμασίας; Οι μέχρι τώρα απαντήσεις σου δεν θα μετρήσουν στο αποτέλεσμα της τάξης.",
        "Keep going": "Συνέχεια",
        "End": "Τερματισμός",
        "The question about ending appears after this trial.": "Η ερώτηση για τον τερματισμό θα εμφανιστεί μετά από αυτή τη δοκιμή."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "Φαινόμενο SNARC: αριθμοί και χώρος σε κρίσεις μονού ή ζυγού",
            "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
            "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
            "You ended the task early. This round gives no slope.": "Τερμάτισες τη δοκιμασία πριν από το τέλος. Από αυτόν τον γύρο δεν προκύπτει κλίση.",
            "It does not count towards the class result.": "Δεν μετρά στο αποτέλεσμα της τάξης.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "Η κλίση σου",
            "per number step": "ανά αριθμητικό βήμα",
            "Large minus small digits": "Μεγάλα μείον μικρά ψηφία",
            "Correct": "Σωστό",
            "Response time (median)": "Διάμεσος ΧΑ",
            "missing": "λείπει",
            // the personal figure
            "right minus left (ms)": "δεξιά μείον αριστερά (ms)",
            "Digit": "Ψηφίο",
            "Above 0: faster on the left · below 0: faster on the right": "Πάνω από 0: πιο γρήγορα αριστερά · κάτω από 0: πιο γρήγορα δεξιά",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "Για κάθε αύξηση του αριθμού κατά ένα, η δεξιά πλευρά κέρδιζε κατά μέσο όρο ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " ms σε σχέση με την αριστερή. Στους μικρούς αριθμούς ήταν συγκριτικά πιο γρήγορη η αριστερή πλευρά, στους μεγάλους η δεξιά.",
            "With every number one step larger, the left side gained ": "Για κάθε αύξηση του αριθμού κατά ένα, η αριστερή πλευρά κέρδιζε κατά μέσο όρο ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " ms σε σχέση με τη δεξιά. Αυτό είναι το αντίστροφο από το μοτίβο που συναντάμε συνήθως σε άτομα που διαβάζουν από τα αριστερά προς τα δεξιά.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "Στις απαντήσεις σου η διαφορά ανάμεσα στη δεξιά και την αριστερή πλευρά δεν εξαρτιόταν από το μέγεθος του αριθμού (κλίση 0,0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "Μία μόνο τιμή από 160 δοκιμές είναι πολύ αβέβαιη. Σε έναν δεύτερο γύρο θα προέκυπτε πιθανότατα αισθητά διαφορετική τιμή. Ακόμη και όταν υπάρχει πραγματική επίδραση, σε πολλά άτομα εμφανίζεται τυχαία η αντίστροφη κατεύθυνση.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "Για να υπολογιστεί η κλίση σου χρειάζονται περισσότερες αξιοποιήσιμες απαντήσεις: για κάθε ψηφίο τουλάχιστον 5 σωστές σε κάθε πλευρά, από 200 έως 1.500 ms.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Αυτή ήταν επανάληψη στην ίδια συσκευή. Οι τιμές σου εμφανίζονται εδώ, αλλά στο αποτέλεσμα της τάξης μετρά μόνο ο πρώτος γύρος.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "Απάντησες κυρίως με ποντίκι ή γραφίδα. Όταν το ποντίκι ή η γραφίδα πρέπει να μετακινείται από το ένα κουμπί στο άλλο, αλλάζουν οι χρόνοι αντίδρασης για κάθε πλευρά.",
            "That is why this round does not count towards the class result.": "Γι’ αυτό ο συγκεκριμένος γύρος δεν μετρά στο αποτέλεσμα της τάξης."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "Διαφορά δεξιά μείον αριστερά ανά ψηφίο με ευθεία προσαρμογής, κλίση ",
            " ms per number step": " ms ανά αριθμητικό βήμα"
        }
    )
} satisfies TaskRuntimeCopyEntry
