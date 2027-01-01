import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "Διάκριση ραβδώσεων",
        "Decide which way the stripes were tilted.": "Απάντησε προς τα πού έγερναν οι ραβδώσεις.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "Κοίτα την κουκκίδα στο κέντρο. Μετά εμφανίζεται για πολύ λίγο ένα σχέδιο με ραβδώσεις. Απάντησε αν έγερναν αριστερά ή δεξιά. Αν έχεις αμφιβολία, επίλεξε παρ’ όλα αυτά μία κατεύθυνση. Απάντησε μόλις εμφανιστούν τα δύο κουμπιά απάντησης.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "Πάτησε F για κλίση αριστερά και J για κλίση δεξιά, ή ένα από τα δύο κουμπιά κάτω από την γκρίζα περιοχή.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Πρώτα κάνεις 8 δοκιμές εξάσκησης με ανατροφοδότηση. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "8 practice trials, then 60 trials in 2 blocks": "8 δοκιμές εξάσκησης και μετά 60 δοκιμές σε 2 μπλοκ"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Ακούμπησε τη συσκευή σου σε σταθερή επιφάνεια. Μην αλλάξεις τη φωτεινότητα και τις ρυθμίσεις της οθόνης κατά τη διάρκεια της δοκιμασίας.",
        "Start 8 practice trials": "Έναρξη 8 δοκιμών εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        "Get ready …": "Ετοιμάσου…",
        "Practice trial ": "Δοκιμή εξάσκησης ",
        " of 8": " από 8",
        "Trial ": "Δοκιμή ",
        " of 60": " από 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "Κλίση αριστερά",
        "Tilted right": "Κλίση δεξιά",
        "Correct": "Σωστό",
        "Correct answer:": "Σωστή απάντηση:",
        "No answer recorded.": "Δεν καταγράφηκε απάντηση.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "Η εξάσκηση τελείωσε. Ακολουθούν 60 δοκιμές χωρίς να βλέπεις αν απάντησες σωστά, με ένα σύντομο διάλειμμα μετά τις 30.",
        "Start 60 trials": "Έναρξη 60 δοκιμών",
        "Short break. Continue when you are ready.": "Σύντομο διάλειμμα. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή στη διάρκεια μιας δοκιμής άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή δεν μετρά. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Συνέχισε όταν θέλεις.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "Για να συνεχίσεις, επανάφερε τη μεγέθυνση όπως ήταν στην αρχή αυτού του μπλοκ.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "Ερεθίσματα Gabor: αντίθεση και ανιχνευσιμότητα",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "Το ποσοστό των σωστών απαντήσεών σου σε καθένα από τα έξι επίπεδα αντίθεσης. Με δέκα απαντήσεις ανά επίπεδο οι τιμές μπορεί να έχουν μεγάλες διακυμάνσεις. Η δοκιμασία δεν είναι εξέταση όρασης.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "Για την καμπύλη της τάξης χρειάζονται τουλάχιστον 8 έγκυρες απαντήσεις σε κάθε επίπεδο αντίθεσης.",
        "The task was ended early.": "Η δοκιμασία τερματίστηκε πριν από το τέλος.",
        "Correct answers, mean of the six levels": "Σωστές απαντήσεις, μέσος όρος των έξι επιπέδων",
        "chance level: 50 %": "επίπεδο τύχης: 50%",
        "Valid answers": "Έγκυρες απαντήσεις",
        "of 60": "από 60",
        "No answer in time": "Εκτός χρόνου",
        "Technical failures": "Τεχνικά σφάλματα",
        "Your answers per nominal image contrast": "Οι απαντήσεις σου ανά ονομαστική αντίθεση της εικόνας",
        "Contrast": "Αντίθεση",
        "Correct": "Σωστό",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "Τα ποσοστά περιγράφουν το αρχείο της εικόνας (ονομαστική αντίθεση της εικόνας) και όχι αυτό που έφτασε στα μάτια σου: η οθόνη, η φωτεινότητα, η απόσταση από την οθόνη και η διάρκεια προβολής επηρεάζουν το τι είναι ορατό."
    })
} satisfies TaskRuntimeCopyEntry
