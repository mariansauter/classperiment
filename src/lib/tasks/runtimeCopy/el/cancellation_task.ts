import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "Διαγραφή κύκλων",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Βρες όλους τους κύκλους με άνοιγμα επάνω και πάτησέ τους. Οι κύκλοι που έχεις επισημάνει μένουν διαγραμμένοι. Ψάξε όσο πιο προσεκτικά μπορείς, ώστε να μη σου ξεφύγει κανένας. Όταν τελειώσεις, πάτησε «Τέλος». Το πεδίο κλείνει το αργότερο μετά από ένα λεπτό.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Κάθε νέο πάτημα επισημαίνει έναν κύκλο. Αν τον πατήσεις ξανά, η επισήμανση δεν αναιρείται. Στα δύο πεδία αναζήτησης δεν υπάρχει ανατροφοδότηση. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "1 πεδίο εξάσκησης (έως 30 s), μετά 2 πεδία αναζήτησης (έως 60 s το καθένα)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Βρες όλους τους κλειστούς κύκλους (κύκλους χωρίς κενό) και πάτησέ τους. Οι κύκλοι που έχεις επισημάνει μένουν διαγραμμένοι. Ψάξε όσο πιο προσεκτικά μπορείς, ώστε να μη σου ξεφύγει κανένας. Όταν τελειώσεις, πάτησε «Τέλος». Το πεδίο κλείνει το αργότερο μετά από ένα λεπτό.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "Τα πεδία αναζήτησης είναι πλατιά. Αν χρησιμοποιείς κινητό, περίστρεψέ το σε οριζόντια θέση."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "Στόχος: άνοιγμα επάνω",
        "Target: closed": "Στόχος: κλειστός κύκλος",
        "Not a target": "Δεν είναι στόχος",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Για αυτή τη δοκιμασία χρειάζεσαι ποντίκι, επιφάνεια αφής, γραφίδα ή οθόνη αφής.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "Πρώτα ένα πεδίο εξάσκησης με 12 κύκλους (έως 30 s), μετά δύο πεδία αναζήτησης με 60 κύκλους το καθένα (έως 60 s το καθένα). Κάθε κύκλος που πατάς μένει διαγραμμένος.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "Πρέπει να φαίνεται ολόκληρο το πεδίο αναζήτησης. Μεγάλωσε το παράθυρο ή περίστρεψε τη συσκευή σου.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "Οι στόχοι είναι οι κλειστοί κύκλοι, δηλαδή οι κύκλοι χωρίς κενό.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "Το πλατύ πεδίο αναζήτησης χρειάζεται περισσότερο πλάτος. Φάρδυνε το παράθυρο ή περίστρεψε τη συσκευή σου σε οριζόντια θέση.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the field
        "Practice": "Εξάσκηση",
        "Field ": "Πεδίο ",
        " of 2": " από 2",
        "Done": "Τέλος",
        "Search field": "Πεδίο αναζήτησης",
        "The time for this field is up.": "Ο χρόνος για αυτό το πεδίο τελείωσε.",
        // the practice resolution
        "Resolution of the practice field": "Η λύση του πεδίου εξάσκησης",
        " of 4 targets found": " από 4 (στόχοι που βρέθηκαν)",
        "target found": "στόχος που βρέθηκε",
        "target left out": "στόχος που παραλείφθηκε",
        "circle marked without a target": "λανθασμένη επισήμανση (όχι στόχος)",
        "Continue": "Συνέχεια",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "Ακολουθούν δύο πεδία αναζήτησης χωρίς ανατροφοδότηση. Όταν τελειώσεις, πάτησε «Τέλος». Μετά από 60 δευτερόλεπτα το πεδίο κλείνει μόνο του.",
        "Start": "Έναρξη",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "Σύντομο διάλειμμα. Προτείνονται περίπου 5 δευτερόλεπτα. Συνέχισε όταν θέλεις.",
        "Recommended pause: ": "Προτεινόμενο διάλειμμα: ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "Το πεδίο εξάσκησης διακόπηκε για τεχνικούς λόγους (η σελίδα ήταν στο παρασκήνιο ή άλλαξε το παράθυρο, η μεγέθυνση ή ο προσανατολισμός). Η δοκιμασία συνεχίζεται χωρίς τη λύση.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "Αυτό το πεδίο διακόπηκε για τεχνικούς λόγους (η σελίδα ήταν στο παρασκήνιο ή άλλαξε το παράθυρο, η μεγέθυνση ή ο προσανατολισμός). Δεν αντικαθίσταται με άλλο.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        "Cancellation task: visualizing search paths": "Δοκιμασία διαγραφής: πώς φαίνονται οι διαδρομές αναζήτησης",
        "You skipped the task. Your participation is counted.": "Παρέλειψες τη δοκιμασία. Η συμμετοχή σου καταμετράται.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Η νέα συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "Your hit share over both fields:": "Στα δύο πεδία μαζί βρήκες το",
        "% of the targets (both fields with equal weight).": "% των στόχων (τα δύο πεδία έχουν το ίδιο βάρος).",
        "Only one field ended regularly. Its hit share:": "Μόνο ένα πεδίο ολοκληρώθηκε κανονικά. Σε αυτό βρήκες το",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "% των 20 στόχων. Για μια συνολική τιμή χρειάζονται δύο πεδία που ολοκληρώθηκαν κανονικά.",
        "No field ended regularly, so there is no result for this run.": "Κανένα πεδίο δεν ολοκληρώθηκε κανονικά, γι’ αυτό δεν υπάρχει αποτέλεσμα.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "Δεν παρέλειψες κανέναν στόχο σε κανένα από τα δύο πεδία. Αυτό είναι συνηθισμένο σε αυτή τη δοκιμασία (φαινόμενο οροφής). Ενδιαφέρον έχει πάντως η σειρά των επιλογών σου.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "Κύκλοι που επισήμανες χωρίς να είναι στόχοι:",
        "open on the left,": "με άνοιγμα αριστερά,",
        "open on the right.": "με άνοιγμα δεξιά.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "Η διαδρομή επιλογών δείχνει τη σειρά των επιλογών σου, όχι τις κινήσεις των ματιών σου. Τα πεδία φτιάχτηκαν για το μάθημα και δεν είναι κλινική εξέταση.",
        "Show larger": "Μεγαλύτερη προβολή",
        "Show smaller": "Μικρότερη προβολή",
        // the legend of the path
        "first selection of a target": "πρώτη επιλογή στόχου",
        "circle marked without a target": "λανθασμένη επισήμανση (όχι στόχος)",
        "revisit": "επανεπιλογή",
        "target left out": "στόχος που παραλείφθηκε",
        // one field
        "Field ": "Πεδίο ",
        "This field was not reached.": "Η δοκιμασία δεν έφτασε σε αυτό το πεδίο.",
        "This field was interrupted for technical reasons and is not evaluated.": "Αυτό το πεδίο διακόπηκε για τεχνικούς λόγους και δεν αναλύεται.",
        "Targets found": "Στόχοι που βρέθηκαν",
        "of 20": "από 20",
        "Targets left out": "Παραλείψεις στόχων",
        "left ": "αριστερά ",
        " · right ": " · δεξιά ",
        "Side measure": "Διαφορά πλευρών",
        "left out on the left − on the right": "παραλείψεις αριστερά − δεξιά",
        "Marked without a target": "Λανθασμένες επισημάνσεις",
        "of 40": "από 40",
        "Revisits": "Επανεπιλογές",
        "immediately ": "αμέσως ",
        " · later ": " · αργότερα ",
        "Presses beside the circles": "Πατήματα εκτός κύκλων",
        "Time": "Χρόνος",
        "ended with “Done”": "τερματισμός με «Τέλος»",
        "ended after 60 s (no time to completion)": "έληξε μετά από 60 s (δεν υπάρχει χρόνος ολοκλήρωσης)",
        "First search side": "Πρώτη πλευρά αναζήτησης",
        "left": "αριστερά",
        "right": "δεξιά",
        "not determinable": "δεν προσδιορίζεται",
        // the playback of the path
        "Step back": "Ένα βήμα πίσω",
        "Step forward": "Ένα βήμα εμπρός",
        "Play": "Αναπαραγωγή",
        "Pause": "Παύση",
        "Show all": "Εμφάνιση όλων",
        "Step ": "Βήμα ",
        " of ": " από ",
        "Further presses not in the record:": "Επιπλέον πατήματα που δεν καταγράφηκαν:",
        "All steps as a list": "Όλα τα βήματα σε λίστα",
        "Row ": "Γραμμή ",
        ", column ": ", στήλη ",
        "target, first selection": "στόχος, πρώτη επιλογή",
        "no target, marked": "όχι στόχος, επισημάνθηκε",
        "revisit (immediately)": "επανεπιλογή (αμέσως)",
        "revisit (later)": "επανεπιλογή (αργότερα)",
        "beside the circles": "εκτός κύκλων",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "Δεν υπάρχουν ακόμη ολοκληρωμένα πεδία αναζήτησης.",
        "Cell map": "Χάρτης θέσεων",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "Στήλη ",
        "no target": "χωρίς στόχο",
        "For this summary, two regularly ended fields per person are needed.": "Για αυτή τη σύνοψη χρειάζονται δύο πεδία ανά άτομο που ολοκληρώθηκαν κανονικά.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "Ποσοστό των στόχων που βρέθηκαν σε κάθε θέση του πλέγματος (%), και στα δύο πεδία, για τα άτομα με δύο πεδία που ολοκληρώθηκαν κανονικά. n = οι στόχοι που υπήρχαν σε αυτή τη θέση. Στις κενές θέσεις δεν υπήρχε στόχος.",
        "Search paths (anonymous)": "Διαδρομές αναζήτησης (ανώνυμα)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "Μεμονωμένες διαδρομές αναζήτησης είναι διαθέσιμες από 3 άτομα και πάνω με πεδίο που ολοκληρώθηκε κανονικά.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "Διαδρομή αναζήτησης",
        "Choose": "Επιλογή",
        "Choose a search path to show it. Nothing is shown before.": "Επίλεξε μια διαδρομή αναζήτησης για να εμφανιστεί. Μέχρι τότε δεν εμφανίζεται τίποτα.",
        "This field did not end regularly.": "Αυτό το πεδίο δεν ολοκληρώθηκε κανονικά.",
        "The selection path shows the order of the selections, not eye movements.": "Η διαδρομή επιλογών δείχνει τη σειρά των επιλογών, όχι κινήσεις των ματιών.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "Δεν εμφανίζονται στη λίστα (έχει όριο): "
    })
} satisfies TaskRuntimeCopyEntry
