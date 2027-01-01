import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "Παρατήρηση σχημάτων",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "Πρώτα θα δεις μια σύντομη σειρά αφηρημένων σχημάτων. Παρατήρησέ τα με προσοχή. Δεν χρειάζεται να πατήσεις ή να απομνημονεύσεις κάτι. Μετά θα αξιολογήσεις μερικά σχήματα με βάση την προσωπική σου εντύπωση. Δεν υπάρχουν σωστές ή λάθος αξιολογήσεις. Η εξήγηση και τα αποτελέσματα της τάξης εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "About one minute of looking, then 12 ratings": "Περίπου ένα λεπτό παρατήρησης και μετά 12 αξιολογήσεις"
    }),
    runner: section({
        "Abstract shape": "Αφηρημένο σχήμα",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "Η φάση παρατήρησης διαρκεί περίπου ένα λεπτό. Κράτα σε όλη τη διάρκεια αυτή τη σελίδα στο προσκήνιο. Δεν χρειάζεται να πατήσεις κάτι.",
        "Start looking at the shapes": "Έναρξη παρατήρησης",
        "Viewing phase": "Φάση παρατήρησης",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "Η φάση παρατήρησης διακόπηκε, επειδή ένα σχήμα δεν εμφανίστηκε για όσο χρόνο έπρεπε.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "Η φάση παρατήρησης διακόπηκε, επειδή η σελίδα ήταν στο παρασκήνιο ή ένα άλλο παράθυρο ήταν στο προσκήνιο.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "Η φάση παρατήρησης διακόπηκε, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός της συσκευής.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "Μπορείς να ολοκληρώσεις τη δοκιμασία, αλλά οι απαντήσεις σου δεν θα περιλαμβάνονται στη σύγκριση με την τάξη. Η φάση παρατήρησης συνεχίζεται με τα επόμενα σχήματα. Συνέχισε όταν θέλεις.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "Μπορείς να ολοκληρώσεις τη δοκιμασία, αλλά οι απαντήσεις σου δεν θα περιλαμβάνονται στη σύγκριση με την τάξη. Η φάση παρατήρησης τελείωσε και ακολουθούν οι αξιολογήσεις. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        "The viewing phase is over.": "Η φάση παρατήρησης τελείωσε.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "Τώρα θα αξιολογήσεις σχήματα με βάση την προσωπική σου εντύπωση: 1 σημαίνει ότι το σχήμα δεν σου αρέσει καθόλου, 4 ότι σου αρέσει μέτρια και 7 ότι σου αρέσει πάρα πολύ. Δεν υπάρχουν σωστές ή λάθος αξιολογήσεις.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "Ένα παράδειγμα που δεν ανήκει στη δοκιμασία: αν αυτό το τρίγωνο σου άρεσε πάρα πολύ, θα διάλεγες 7. Αν δεν σου άρεσε καθόλου, 1. Αν ήταν κάπου ανάμεσα, μια τιμή στη μέση.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "Μπορείς να αλλάξεις μια τιμή μέχρι να την αποθηκεύσεις. Οι αποθηκευμένες αξιολογήσεις δεν αλλάζουν.",
        "Start rating": "Έναρξη αξιολόγησης",
        "Rating ": "Αξιολόγηση ",
        " of 12": " από 12",
        "How much do you like this shape?": "Πόσο σου αρέσει αυτό το σχήμα;",
        "I do not like it at all": "δεν μου αρέσει καθόλου",
        "medium": "μέτρια",
        "I like it very much": "μου αρέσει πάρα πολύ",
        "Save rating": "Αποθήκευση αξιολόγησης",
        "Skip this shape": "Παράλειψη σχήματος",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "Φαινόμενο της απλής έκθεσης: επανάληψη και αρέσκεια",
        "Your ratings": "Οι αξιολογήσεις σου",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "Σε αυτή τη συσκευή η δοκιμασία είχε ήδη ξεκινήσει μία φορά στην ίδια συνεδρία. Μια τέτοια συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "Λείπουν αξιολογήσεις ή διακόπηκε η φάση παρατήρησης. Βλέπεις τις επιμέρους αξιολογήσεις σου, αλλά δεν υπολογίζεται αξιόπιστη σύγκριση ανάλογα με τον αριθμό των επαναλήψεων.",
        "Difference: 8 − 0 previous presentations": "Διαφορά: 8 − 0 προηγούμενες παρουσιάσεις",
        "scale points": "βαθμοί της κλίμακας",
        "mean liking, scale 1 to 7": "μέση αρέσκεια, κλίμακα 1 έως 7",
        "Shown 0 times before": "Είχαν εμφανιστεί 0 φορές",
        "Shown 2 times before": "Είχαν εμφανιστεί 2 φορές",
        "Shown 8 times before": "Είχαν εμφανιστεί 8 φορές",
        "mean of 4 ratings": "μέσος όρος 4 αξιολογήσεων",
        "Ratings given: ": "Αξιολογήσεις που δόθηκαν: ",
        " of 12": " από 12",
        " · skipped: ": " · παραλείφθηκαν: ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "Θετική διαφορά σημαίνει ότι τα σχήματα που είχες δει ήδη οκτώ φορές σου άρεσαν περισσότερο από όσα έβλεπες πρώτη φορά στην αξιολόγηση. Με τέσσερα σχήματα ανά επίπεδο, το αποτέλεσμα ενός ατόμου μπορεί να έχει μεγάλες διακυμάνσεις. Περισσότερα δείχνει η σύγκριση με την τάξη. Από αυτή τη σύντομη δοκιμασία δεν προκύπτει πόσο εύκολα επηρεάζεται ένα άτομο.",
        "Show the twelve shapes with your ratings": "Εμφάνιση των δώδεκα σχημάτων με τις αξιολογήσεις σου",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "Οι αριθμοί των παρουσιάσεων είναι οι προγραμματισμένοι. Η φάση παρατήρησης διακόπηκε.",
        "Not shown before (new when rated)": "Δεν είχαν εμφανιστεί πριν (νέα στην αξιολόγηση)",
        "your rating: ": "η αξιολόγησή σου: ",
        "skipped": "παραλείφθηκε",
        "not reached": "δεν ήρθε η σειρά του",
        "Group ": "Ομάδα ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "Πόσες φορές εμφανίστηκε κάθε ομάδα σχημάτων πριν από την αξιολόγηση, ανά διάταξη του υλικού (κάθε άτομο είδε μία διάταξη)",
        "Rotation": "Διάταξη"
    })
} satisfies TaskRuntimeCopyEntry
