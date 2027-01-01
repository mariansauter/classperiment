import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "Σχήμα και βέλος",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "Σε κάθε δοκιμή εμφανίζονται δύο σύμβολα γρήγορα το ένα μετά το άλλο: πρώτα ένα σχήμα αριστερά και μετά ένα βέλος δεξιά. Απάντησε και στα δύο, πάντα πρώτα στο σχήμα και μετά στο βέλος.",
        "Shape with your left hand: D for a circle, F for a square.": "Σχήμα με το αριστερό χέρι: D για κύκλο, F για τετράγωνο.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "Βέλος με το δεξί χέρι: J για βέλος προς τα αριστερά, K για βέλος προς τα δεξιά.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "Σε κινητό, κράτα τη συσκευή σε κατακόρυφη θέση και πάτησε το κουμπί για το σχήμα με τον αριστερό αντίχειρα και το κουμπί για το βέλος με τον δεξιό. Σε λάπτοπ, χρησιμοποίησε τα πλήκτρα και όχι το ποντίκι.",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "Απάντησε στο σχήμα μόλις εμφανιστεί, χωρίς να περιμένεις το βέλος. Μετά απάντησε στο βέλος όσο πιο γρήγορα και σωστά μπορείς.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "Πρώτα γίνονται 8 δοκιμές εξάσκησης με ανατροφοδότηση. Ακολουθούν 80 δοκιμές σε δύο μπλοκ με ένα σύντομο διάλειμμα. Όλη η δοκιμασία διαρκεί περίπου 4 λεπτά."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "Εξάσκηση · δοκιμή ",
        " of 8": " από 8",
        "Block ": "Μπλοκ ",
        " of 2 · trial ": " από 2 · δοκιμή ",
        " of 40": " από 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "Κύκλος (D)",
        "Square (F)": "Τετράγωνο (F)",
        "Arrow pointing left (J)": "Βέλος προς τα αριστερά (J)",
        "Arrow pointing right (K)": "Βέλος προς τα δεξιά (K)",
        // the feedback lines, verbatim
        "Correct": "Σωστό",
        "Shape: wrong key": "Σχήμα: λάθος πλήκτρο",
        "Arrow: wrong key": "Βέλος: λάθος πλήκτρο",
        "Shape first, then the arrow": "Πρώτα το σχήμα, μετά το βέλος",
        "Too slow": "Πολύ αργά",
        "Too early": "Πολύ νωρίς",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "Σχεδόν ταυτόχρονα. Απάντησε στο σχήμα αμέσως, χωρίς να περιμένεις το βέλος",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "Όταν δίνεις και τις δύο απαντήσεις με ποντίκι ή γραφίδα, η δοκιμή δεν μετρά. Χρησιμοποίησε τα πλήκτρα D, F, J, K ή δύο δάχτυλα",
        // the screens, verbatim
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        "Practice is over: ": "Η εξάσκηση ολοκληρώθηκε. Εντελώς σωστές δοκιμές: ",
        " of 8 trials were fully correct.": " από 8.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "Τώρα αρχίζει το κύριο μέρος: 80 δοκιμές σε δύο μπλοκ. Από εδώ και πέρα, ανατροφοδότηση εμφανίζεται μόνο μετά από λάθος ή όταν οι δύο απαντήσεις δοθούν σχεδόν ταυτόχρονα.",
        "Start the main part": "Έναρξη του κύριου μέρους",
        "Repeat practice": "Επανάληψη της εξάσκησης",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "Διάλειμμα. Το μπλοκ 1 από 2 ολοκληρώθηκε. Θυμήσου: απάντησε στο σχήμα μόλις εμφανιστεί και μετά στο βέλος.",
        "Continue": "Συνέχεια",
        "The task is paused. The last trial does not count.": "Η δοκιμασία σταμάτησε προσωρινά. Η τελευταία δοκιμή δεν μετρά.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "Η δοκιμασία βρίσκεται σε παύση.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "Η δοκιμασία σταμάτησε προσωρινά. Έλεγξε ότι το γκρίζο πεδίο και τα τέσσερα κουμπιά απάντησης φαίνονται ολόκληρα.",
        "Resume": "Συνέχεια",
        "Done – thank you!": "Τελείωσες. Ευχαριστούμε!",
        // "End task" and its dialog, verbatim
        "End task": "Τερματισμός δοκιμασίας",
        "End the task? Your answers so far will then not count towards the class result.": "Τερματισμός της δοκιμασίας; Οι μέχρι τώρα απαντήσεις σου δεν θα μετρήσουν στο αποτέλεσμα της τάξης.",
        "Keep going": "Συνέχεια",
        "End": "Τερματισμός",
        "The question about ending appears after this trial.": "Η ερώτηση για τον τερματισμό θα εμφανιστεί μετά από αυτή τη δοκιμή."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "Ψυχολογική ανερέθιστη περίοδος (PRP): δύο έργα το ένα αμέσως μετά το άλλο",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "You ended the task early. This round gives no PRP effect.": "Τερμάτισες τη δοκιμασία πριν από το τέλος. Από αυτόν τον γύρο δεν μπορεί να υπολογιστεί το φαινόμενο PRP.",
        "It does not count towards the class result.": "Δεν μετρά στο αποτέλεσμα της τάξης.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "Βέλος σε διάστημα 50 ms",
        "Arrow at a 950 ms interval": "Βέλος σε διάστημα 950 ms",
        "Your PRP effect": "Το δικό σου φαινόμενο PRP",
        "Shape at 50 / 950 ms": "Σχήμα στα 50 / 950 ms",
        "Correct: shape / arrow": "Σωστά: σχήμα / βέλος",
        "Answered almost at the same time": "Σχεδόν ταυτόχρονες απαντήσεις",
        "missing": "λείπει",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "Οι διάμεσοι των χρόνων αντίδρασής σου στα τέσσερα διαστήματα, με αφετηρία την εμφάνιση του αντίστοιχου συμβόλου",
        "Shape (first)": "Σχήμα (πρώτο)",
        "Arrow (second)": "Βέλος (δεύτερο)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "Για το φαινόμενο PRP χρειάζονται περισσότερες αξιοποιήσιμες δοκιμές: σε κάθε διάστημα τουλάχιστον 8 δοκιμές όπου και οι δύο απαντήσεις είναι σωστές, η πρώτη αφορά το σχήμα, δεν δίνονται ταυτόχρονα και δεν δίνονται και οι δύο με ποντίκι ή γραφίδα.",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "Σε διάστημα 50 ms χρειάστηκες ακριβώς τόσο χρόνο όσο και σε διάστημα 950 ms (διάμεσος, από την εμφάνιση του βέλους).",
        "At a 50 ms interval you needed ": "Σε διάστημα 50 ms χρειάστηκες ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " ms περισσότερο (διάμεσος, από την εμφάνιση του βέλους) από ό,τι σε διάστημα 950 ms.",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " ms λιγότερο (διάμεσος, από την εμφάνιση του βέλους) από ό,τι σε διάστημα 950 ms.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Αυτή ήταν επανάληψη στην ίδια συσκευή. Οι τιμές σου εμφανίζονται εδώ, αλλά στο αποτέλεσμα της τάξης μετρά μόνο ο πρώτος γύρος.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "Απάντησες κυρίως με ποντίκι ή γραφίδα. Όταν χρησιμοποιείς το ίδιο μέσο και για τα δύο έργα, η δεύτερη απάντηση καθυστερεί ακόμη περισσότερο.",
        "That is why this round does not count towards the class result.": "Γι’ αυτό ο συγκεκριμένος γύρος δεν μετρά στο αποτέλεσμα της τάξης."
    })
} satisfies TaskRuntimeCopyEntry
