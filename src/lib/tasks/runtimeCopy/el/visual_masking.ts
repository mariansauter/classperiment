import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "Αναγνώριση σχημάτων σε σύντομη προβολή",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "Κοίτα την κουκκίδα στο κέντρο. Θα εμφανιστεί για λίγο ένα T. Να θυμάσαι προς τα πού δείχνει η εγκάρσια γραμμή του. Αμέσως μετά μπορεί να εμφανιστούν γραμμές. Στη συνέχεια διάλεξε το T που ταιριάζει. Απάντησε ακόμη και όταν δεν ξέρεις με σιγουριά.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "Τέσσερα πεδία απάντησης δείχνουν το T στις τέσσερις κατευθύνσεις του: 1 επάνω, 2 δεξιά, 3 κάτω, 4 αριστερά. Πάτησε το ψηφίο ή το πεδίο. Έχεις έως 2 δευτερόλεπτα και μετρά η πρώτη επιλογή.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Πρώτα κάνεις 8 δοκιμές εξάσκησης με ανατροφοδότηση. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "8 practice trials, then 64 trials in 2 blocks": "8 δοκιμές εξάσκησης και μετά 64 δοκιμές σε 2 μπλοκ"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "Ένα T (εγκάρσια γραμμή επάνω)",
        "Lines that may follow": "Γραμμές που μπορεί να ακολουθήσουν",
        // the answer fields (the specification's labels)
        "up": "επάνω",
        "right": "δεξιά",
        "down": "κάτω",
        "left": "αριστερά",
        "Answer fields": "Πεδία απάντησης",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Ακούμπησε τη συσκευή σου σε σταθερή επιφάνεια. Μην αλλάξεις τη φωτεινότητα και τις ρυθμίσεις της οθόνης κατά τη διάρκεια της δοκιμασίας.",
        "Start 8 practice trials": "Έναρξη 8 δοκιμών εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        "Get ready …": "Ετοιμάσου…",
        "Practice trial ": "Δοκιμή εξάσκησης ",
        " of 8": " από 8",
        "Trial ": "Δοκιμή ",
        " of 64": " από 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "Ταιριάζει",
        "This T was shown": "Εμφανίστηκε αυτό το T",
        "This T was shown:": "Εμφανίστηκε αυτό το T:",
        "No answer recorded": "Δεν καταγράφηκε απάντηση",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "Η εξάσκηση ολοκληρώθηκε. Ακολουθούν 64 δοκιμές, με ένα σύντομο διάλειμμα μετά τις πρώτες 32, τώρα χωρίς ανατροφοδότηση.",
        "Start 64 trials": "Έναρξη 64 δοκιμών",
        "Short break. Continue when you are ready.": "Σύντομο διάλειμμα. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Αυτή τη στιγμή η σύντομη προβολή δεν είναι αξιόπιστη. Κλείσε άλλα ενεργά παράθυρα ή δοκίμασε σε άλλη συσκευή.",
        "Turn off power-saving mode.": "Απενεργοποίησε τη λειτουργία εξοικονόμησης ενέργειας.",
        "Try again": "Δοκίμασε ξανά",
        "Skip today": "Παράλειψη για σήμερα",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Η σύντομη προβολή δεν ήταν σταθερή. Κλείσε άλλα παράθυρα, απενεργοποίησε τη λειτουργία εξοικονόμησης ενέργειας και κράτα αυτή τη σελίδα στο προσκήνιο.",
        "Continue when you are ready.": "Συνέχισε όταν θέλεις.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή στη διάρκεια μιας δοκιμής άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή δεν μετρά. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Συνέχισε όταν θέλεις.",
        "To continue, set the zoom back to how it was when this block began.": "Για να συνεχίσεις, επανάφερε τη μεγέθυνση όπως ήταν στην αρχή αυτού του μπλοκ.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "Οπτική συγκάλυψη: μάσκα μοτίβου μετά το ερέθισμα (backward masking)",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "Correct identifications without a mask:": "Σωστές αναγνωρίσεις χωρίς μάσκα:",
        ", with the mask right after the T (ISI 0):": ", με τη μάσκα αμέσως μετά το T (ISI 0):",
        ". Your difference:": ". Η διαφορά σου:",
        "points. The values describe this run only.": "ποσοστιαίες μονάδες. Οι τιμές αφορούν μόνο αυτή τη συμμετοχή σου.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "Η οθόνη έδειχνε λιγότερα από 50 καρέ το δευτερόλεπτο. Το T δεν μπορούσε να εμφανιστεί αξιόπιστα για τόσο λίγο χρόνο και η δοκιμασία τελείωσε νωρίτερα.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "Για τη σύγκριση χρειάζονται τουλάχιστον 12 έγκυρες απαντήσεις σε κάθε συνθήκη, από τις οποίες τουλάχιστον 2 για κάθε κατεύθυνση.",
        "The task was ended early.": "Η δοκιμασία τερματίστηκε πριν από το τέλος.",
        "Difference": "Διαφορά",
        "points": "ποσ. μονάδες",
        "without a mask minus ISI 0": "χωρίς μάσκα μείον ISI 0",
        "Valid answers": "Έγκυρες απαντήσεις",
        "of": "από",
        "No answer in time": "Εκτός χρόνου",
        "Technical failures": "Τεχνικά σφάλματα",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "Οι απαντήσεις σου ανά συνθήκη: ποσοστό σωστών, έγκυρες απαντήσεις από τις δοκιμές που εμφανίστηκαν, χωρίς απάντηση μέσα σε 2 δευτερόλεπτα, δοκιμές που εξαιρέθηκαν για τεχνικούς λόγους (ISI: το διάστημα από το τέλος του T έως τη μάσκα).",
        "Condition": "Συνθήκη",
        "Correct": "Σωστές",
        "Valid": "Έγκυρες",
        "No answer": "Χωρίς απάντηση",
        "Technical": "Τεχνικοί λόγοι",
        "No mask": "Χωρίς μάσκα",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "Με τέσσερις επιλογές απάντησης, απαντώντας απλώς στην τύχη πετυχαίνει κανείς περίπου 25% σωστές απαντήσεις. Το ποσοστό μιας συνθήκης είναι ο μέσος όρος των τεσσάρων κατευθύνσεών της. Δεν μετρούν οι απαντήσεις μετά τα 2 δευτερόλεπτα και οι δοκιμές που εξαιρέθηκαν για τεχνικούς λόγους."
    })
} satisfies TaskRuntimeCopyEntry
