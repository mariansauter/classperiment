import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "Γράμματα με μια ματιά",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "Κοίτα στο κέντρο. Σε λίγο θα εμφανιστεί για μια στιγμή ένα πλέγμα με τρεις γραμμές. Προσπάθησε να θυμάσαι όσο περισσότερα γράμματα μπορείς από ολόκληρο το πλέγμα. Μόνο μετά ένα βέλος δείχνει ποια γραμμή πρέπει να αναφέρεις. Πληκτρολόγησε τα",
        "four letters": "τέσσερα γράμματα",
        "three letters": "τρία γράμματα",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "αυτής της γραμμής από αριστερά προς τα δεξιά. Αν δεν ξέρεις κάποιο, επίλεξε «Δεν ξέρω». Επιβεβαίωσε τη γραμμή σου. Έχεις στη διάθεσή σου έως",
        "seconds for this.": "δευτερόλεπτα.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "Πάτησε τα γράμματα στον πίνακα γραμμάτων ή πληκτρολόγησέ τα: το ? σημαίνει «Δεν ξέρω», το πλήκτρο Backspace διαγράφει, το πλήκτρο Enter επιβεβαιώνει. Για διόρθωση πάτησε πάνω στη θέση.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Πρώτα βλέπεις τρία παραδείγματα όπου το πλέγμα μένει ορατό και μετά κάνεις 6 δοκιμές εξάσκησης. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 παραδείγματα, 6 δοκιμές εξάσκησης και μετά 36 δοκιμές σε 3 μπλοκ"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "Ακούμπησε τη συσκευή σου κάπου ώστε να μένει ακίνητη. Μην αλλάξεις τη φωτεινότητα και τις ρυθμίσεις της οθόνης στη διάρκεια της δοκιμασίας.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "Πρώτα τρία παραδείγματα όπου το πλέγμα μένει ορατό, μετά 6 δοκιμές εξάσκησης και 36 δοκιμές σε 3 μπλοκ.",
        "Start the examples": "Έναρξη παραδειγμάτων",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the status line
        "Get ready …": "Ετοιμάσου…",
        "Example ": "Παράδειγμα ",
        " of 3": " από 3",
        "Practice ": "Εξάσκηση ",
        " of 6": " από 6",
        "Block ": "Μπλοκ ",
        "Trial ": "Δοκιμή ",
        " of 36": " από 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "Το βέλος δείχνει την επάνω γραμμή. Πληκτρολόγησε τα τέσσερα γράμματά της από αριστερά προς τα δεξιά και μετά επιβεβαίωσε.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "Το βέλος δείχνει τη μεσαία γραμμή. Πληκτρολόγησε τα τέσσερα γράμματά της από αριστερά προς τα δεξιά και μετά επιβεβαίωσε.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "Το βέλος δείχνει την κάτω γραμμή. Πληκτρολόγησε τα τέσσερα γράμματά της από αριστερά προς τα δεξιά και μετά επιβεβαίωσε.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "Το βέλος δείχνει την επάνω γραμμή. Πληκτρολόγησε τα τρία γράμματά της από αριστερά προς τα δεξιά και μετά επιβεβαίωσε.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "Το βέλος δείχνει τη μεσαία γραμμή. Πληκτρολόγησε τα τρία γράμματά της από αριστερά προς τα δεξιά και μετά επιβεβαίωσε.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "Το βέλος δείχνει την κάτω γραμμή. Πληκτρολόγησε τα τρία γράμματά της από αριστερά προς τα δεξιά και μετά επιβεβαίωσε.",
        " of 3 letters in the right position.": " από 3 γράμματα στη σωστή θέση.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "Στα παραδείγματα το πλέγμα μένει ορατό και δεν υπάρχει όριο χρόνου. Αργότερα το πλέγμα θα εμφανίζεται για πολύ λίγο και το βέλος θα ακολουθεί μετά.",
        " of 4 letters in the right position.": " από 4 γράμματα στη σωστή θέση.",
        "Next": "Συνέχεια",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "Επάνω γραμμή",
        "Middle row": "Μεσαία γραμμή",
        "Bottom row": "Κάτω γραμμή",
        "Answer positions": "Θέσεις απάντησης",
        "Position ": "Θέση ",
        "empty": "κενή",
        "right position": "σωστή θέση",
        "not right": "λάθος",
        // the letter pad
        "Letter pad": "Πίνακας γραμμάτων",
        "Don’t know": "Δεν ξέρω",
        "Confirm row": "Επιβεβαίωση γραμμής",
        // the practice feedback
        "Correct row": "Σωστή γραμμή",
        "Your answer": "Η απάντησή σου",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "Ακολουθούν 6 δοκιμές εξάσκησης με τον πραγματικό ρυθμό: το πλέγμα εμφανίζεται για πολύ λίγο και μετά το βέλος. Μετά από κάθε δοκιμή βλέπεις για λίγο τη σωστή γραμμή και την απάντησή σου.",
        "Start practice": "Έναρξη εξάσκησης",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "Ακολουθούν 36 δοκιμές. Μετά από κάθε δοκιμή πληκτρολογείς μόνο την επισημασμένη γραμμή. Σε αυτόν τον γύρο δεν εμφανίζονται οι σωστές απαντήσεις.",
        "Start": "Έναρξη",
        "Short break. Continue when you are ready.": "Σύντομο διάλειμμα. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Η σύντομη προβολή δεν λειτούργησε αξιόπιστα. Κλείσε άλλα ενεργά παράθυρα ή δοκίμασε σε άλλη συσκευή.",
        "Turn off power-saving mode.": "Απενεργοποίησε τη λειτουργία εξοικονόμησης ενέργειας.",
        "Try again": "Δοκίμασε ξανά",
        "Skip today": "Παράλειψη για σήμερα",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Συνέχισε όταν θέλεις.",
        "To continue, set the zoom back to how it was when this block began.": "Για να συνεχίσεις, επανάφερε τη μεγέθυνση όπως ήταν στην αρχή αυτού του μπλοκ.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "Τελείωσες. Τα αποτελέσματα μπορούν τώρα να συζητηθούν στην τάξη."
    }),
    summary: section({
        "Sperling partial report: cue delay": "Μερική αναφορά Sperling: καθυστέρηση της ένδειξης",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "Letters in the right position: with the immediate cue": "Γράμματα στη σωστή θέση: με άμεση ένδειξη",
        ", with the cue after 1 second": ", με ένδειξη μετά από 1 δευτερόλεπτο",
        ". Your difference:": ". Η διαφορά σου:",
        "points. The values describe this run only.": "ποσοστιαίες μονάδες. Οι τιμές αφορούν μόνο αυτή τη συμμετοχή σου.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "Η οθόνη έδειχνε λιγότερα από 50 καρέ ανά δευτερόλεπτο. Γι’ αυτό η σύντομη προβολή του πλέγματος δεν ήταν αξιόπιστη και η δοκιμασία τελείωσε νωρίτερα.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "Για τη σύγκριση χρειάζονται τουλάχιστον 12 τεχνικά έγκυρες δοκιμές για κάθε χρόνο ένδειξης, από τις οποίες τουλάχιστον 3 για κάθε γραμμή.",
        "The task was ended early.": "Η δοκιμασία τερματίστηκε πριν από το τέλος.",
        "Advantage of the immediate cue": "Πλεονέκτημα της άμεσης ένδειξης",
        "points": "ποσ. μονάδες",
        "immediately minus after 1 second": "αμέσως μείον μετά από 1 δευτερόλεπτο",
        "Cue immediately": "Άμεση ένδειξη",
        "Cue after 1 second": "Ένδειξη μετά από 1 δευτερόλεπτο",
        "letters in the right position; valid trials": "γράμματα στη σωστή θέση· έγκυρες δοκιμές:",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " από ",
        "of": "από",
        "Technical failures": "Τεχνικά σφάλματα",
        "Letters in the right position per row (valid trials in brackets)": "Γράμματα στη σωστή θέση ανά γραμμή (έγκυρες δοκιμές σε παρένθεση)",
        "Row": "Γραμμή",
        "Top row": "Επάνω γραμμή",
        "Middle row": "Μεσαία γραμμή",
        "Bottom row": "Κάτω γραμμή",
        "Of your valid trials – deadline passed:": "Από τις έγκυρες δοκιμές σου – έληξε ο χρόνος:",
        "; all positions empty:": "· όλες οι θέσεις κενές:",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "Ρυθμίσεις αυτής της δοκιμασίας: εμφάνιση γραμμάτων για",
        "ms;": "ms,",
        "letters per row;": "γράμματα ανά γραμμή,",
        "seconds to answer.": "δευτερόλεπτα για την απάντηση.",
        "; empty positions:": "· κενές θέσεις:",
        "%; “Don’t know”:": "%· «Δεν ξέρω»:",
        "A letter counts only at its original position.": "Ένα γράμμα μετρά μόνο στην αρχική του θέση."
    })
} satisfies TaskRuntimeCopyEntry
