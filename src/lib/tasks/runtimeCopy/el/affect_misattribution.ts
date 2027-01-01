import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "Αξιολόγηση συμβόλων",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Θα βλέπεις για λίγο μια φωτογραφία ή ένα γκρίζο τετράγωνο και μετά ένα άγνωστο σύμβολο. Αξιολόγησε μόνο το σύμβολο: σου φαίνεται μάλλον ευχάριστο ή μάλλον δυσάρεστο; Δεν υπάρχει σωστή απάντηση. Απάντησε με την πρώτη σου εντύπωση, μόλις εμφανιστεί το ασπρόμαυρο σχέδιο. Η προηγούμενη εικόνα μπορεί να επηρεάσει την εντύπωσή σου. Προσπάθησε να απαντάς μόνο με βάση το σύμβολο. Πρώτα κάνεις έξι δοκιμές εξάσκησης και μετά δύο μέρη με 30 δοκιμές το καθένα. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "Απάντησε με τα πλήκτρα F και J ή με τα δύο κουμπιά απάντησης κάτω από το πλαίσιο της εικόνας. Πριν από την εξάσκηση βλέπεις ποια πλευρά σημαίνει «μάλλον ευχάριστο».",
        "Two symbols of the kind you will judge:": "Δύο σύμβολα σαν αυτά που θα αξιολογήσεις:",
        "6 practice trials, then 60 trials in 2 sections": "6 δοκιμές εξάσκησης και μετά 60 δοκιμές σε 2 μέρη"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "F / αριστερά: μάλλον ευχάριστο. J / δεξιά: μάλλον δυσάρεστο.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "F / αριστερά: μάλλον δυσάρεστο. J / δεξιά: μάλλον ευχάριστο.",
        "rather pleasant": "μάλλον ευχάριστο",
        "rather unpleasant": "μάλλον δυσάρεστο",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "Η δοκιμασία περιέχει ευχάριστες και δυσάρεστες εικόνες από την καθημερινότητα, τον κόσμο των ζώων και τη φύση.",
        "Loading the pictures …": "Φόρτωση εικόνων…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "Οι εικόνες δεν έχουν φορτωθεί ακόμη πλήρως. Δοκίμασε ξανά.",
        "Try again": "Δοκίμασε ξανά",
        "First six practice trials, then two sections of 30 symbols.": "Πρώτα έξι δοκιμές εξάσκησης και μετά δύο μέρη με 30 σύμβολα το καθένα.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip today": "Παράλειψη για σήμερα",
        "Get ready …": "Ετοιμάσου…",
        "Practice": "Εξάσκηση",
        "Trial ": "Δοκιμή ",
        " of 6": " από 6",
        "Section ": "Μέρος ",
        " of 2": " από 2",
        " of 60 done": " από 60 ολοκληρώθηκαν",
        // the practice interval (the specification's texts)
        "Answer recorded": "Η απάντηση καταγράφηκε",
        "Please answer once the pattern appears": "Απάντησε αφού εμφανιστεί το σχέδιο",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "Δόθηκαν εγκαίρως λιγότερες από τέσσερις απαντήσεις. Απάντησε μόλις εμφανιστεί το ασπρόμαυρο σχέδιο. Η εξάσκηση επαναλαμβάνεται μία φορά με νέα σειρά.",
        "Repeat practice": "Επανάληψη εξάσκησης",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "Και στη δεύτερη εξάσκηση δόθηκαν εγκαίρως λιγότερες από τέσσερις απαντήσεις. Γι’ αυτό η δοκιμασία τελειώνει εδώ, χωρίς το κύριο μέρος.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "Continue": "Συνέχεια",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "Η εξάσκηση τελείωσε. Ακολουθούν δύο μέρη με 30 σύμβολα το καθένα. Από εδώ και πέρα δεν εμφανίζεται μήνυμα μετά τις απαντήσεις σου.",
        "Section 1 of 2 – Start": "Μέρος 1 από 2 – Έναρξη",
        "Short break. Continue when you are ready.": "Σύντομο διάλειμμα. Συνέχισε όταν θέλεις.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "Μέρος 2 από 2 – Συνέχεια",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή στη διάρκεια μιας δοκιμής άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή εξάσκησης θα εμφανιστεί ξανά. Συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή στη διάρκεια μιας δοκιμής άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή δεν ήταν ενεργή. Αυτή η δοκιμή εξάσκησης θα εμφανιστεί ξανά. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή δεν ήταν ενεργή. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή δεν ήταν ενεργή. Συνέχισε όταν θέλεις.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "Απάντησες κυρίως με βάση τα σύμβολα ή τις εικόνες που προηγήθηκαν;",
        "The symbols": "Τα σύμβολα",
        "The preceding pictures": "Τις προηγούμενες εικόνες",
        "Both": "Και τα δύο",
        "Unsure": "Δεν ξέρω",
        "Prefer not to say": "Δεν επιθυμώ να απαντήσω",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "Τελείωσες. Περίμενε τη συζήτηση των αποτελεσμάτων στην τάξη.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "Affect Misattribution Procedure (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Αυτή η συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "You skipped the task today.": "Παρέλειψες τη δοκιμασία για σήμερα.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "Και στους δύο γύρους εξάσκησης δόθηκαν εγκαίρως λιγότερες από τέσσερις απαντήσεις. Γι’ αυτό δεν έγινε το κύριο μέρος.",
        "Your observed difference (positive minus negative photo): ": "Η διαφορά που προέκυψε από τις απαντήσεις σου (θετική μείον αρνητική φωτογραφία): ",
        " points.": " ποσοστιαίες μονάδες.",
        "The value describes this run only.": "Η τιμή αφορά μόνο αυτή τη συμμετοχή σου.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "Δεν ολοκληρώθηκαν και οι 60 δοκιμές, γι’ αυτό δεν υπολογίζεται τιμή σύγκρισης για τη δοκιμασία σου.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "Σε τουλάχιστον μία συνθήκη εικόνας υπάρχουν λιγότερες από δώδεκα έγκυρες κρίσεις. Γι’ αυτό δεν υπολογίζεται τιμή σύγκρισης για τη δοκιμασία σου.",
        "Judged rather pleasant, of your valid judgements": "Κρίσεις «μάλλον ευχάριστο» στο σύνολο των έγκυρων κρίσεών σου",
        "Before the symbol": "Πριν από το σύμβολο",
        "Rather pleasant": "Μάλλον ευχάριστο",
        "Share": "Ποσοστό",
        "Positive photo": "Θετική φωτογραφία",
        "Grey square": "Γκρίζο τετράγωνο",
        "Negative photo": "Αρνητική φωτογραφία",
        " of ": " από ",
        "Difference": "Διαφορά",
        "points": "ποσ. μονάδες",
        "positive minus negative photo": "θετική μείον αρνητική φωτογραφία",
        "Valid judgements": "Έγκυρες κρίσεις",
        "of 60": "από 60",
        "No answer in time": "Εκτός χρόνου",
        "Answers under 100 ms": "Απαντήσεις κάτω από 100 ms",
        "Technically invalid trials (interruptions, display timing):": "Δοκιμές που εξαιρέθηκαν για τεχνικούς λόγους (διακοπές, χρόνος προβολής):",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "Πατήματα πριν από το σχέδιο:",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "Στην ουδέτερη συνθήκη εμφανιζόταν ένα γκρίζο τετράγωνο. Επομένως διέφερε από τις φωτογραφίες και ως προς το περιεχόμενο της εικόνας και ως προς την οπτική πολυπλοκότητα. Για το βασικό συμπέρασμα συγκρίνουμε τις θετικές με τις αρνητικές φωτογραφίες."
    })
} satisfies TaskRuntimeCopyEntry
