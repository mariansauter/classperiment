import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "Το μέσο της γραμμής",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Σημείωσε όσο πιο ακριβώς μπορείς το μέσο της γραμμής. Πάτησε εκεί μία φορά. Χρησιμοποίησε για όλες τις γραμμές το ίδιο χέρι και τον ίδιο τρόπο απάντησης. Σημασία έχει η εκτίμησή σου. Δεν χρειάζεται να βιάζεσαι.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "Πριν από κάθε γραμμή, πάτησε «Έναρξη» και άφησε το κουμπί. Λίγο μετά εμφανίζεται η γραμμή και μένει το πολύ 10 δευτερόλεπτα. Μετρά μόνο το πρώτο σου πάτημα στη γραμμή και δεν διορθώνεται. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Σημείωσε όσο πιο ακριβώς μπορείς το μέσο της γραμμής. Πάτησε εκεί και θα εμφανιστεί ένα σημάδι. Μπορείς να το σύρεις ή να πατήσεις ξανά για να το μετακινήσεις. Μετά πάτησε «Επιβεβαίωση». Χρησιμοποίησε για όλες τις γραμμές το ίδιο χέρι και τον ίδιο τρόπο απάντησης. Σημασία έχει η εκτίμησή σου. Δεν χρειάζεται να βιάζεσαι.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "Πριν από κάθε γραμμή, πάτησε «Έναρξη» και άφησε το κουμπί. Λίγο μετά εμφανίζεται η γραμμή και μένει το πολύ 10 δευτερόλεπτα, μέχρι το πρώτο σου πάτημα. Από εκεί και πέρα έχεις έως 20 δευτερόλεπτα για την επιβεβαίωση. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "4 practice lines, then 24 lines": "4 γραμμές εξάσκησης και μετά 24 γραμμές"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Για αυτή τη δοκιμασία χρειάζεσαι ποντίκι, επιφάνεια αφής, γραφίδα ή οθόνη αφής.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "Πριν από κάθε γραμμή, πάτησε «Έναρξη» και άφησε το κουμπί. Λίγο μετά εμφανίζεται η γραμμή. Σημείωσε το μέσο της με ένα πάτημα. Πρώτα 4 γραμμές εξάσκησης και μετά 24 γραμμές.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "Πριν από κάθε γραμμή, πάτησε «Έναρξη» και άφησε το κουμπί. Λίγο μετά εμφανίζεται η γραμμή. Πάτησε στο μέσο της. Εμφανίζεται ένα σημάδι, που μπορείς να το μετακινήσεις. Μετά πάτησε «Επιβεβαίωση». Πρώτα 4 γραμμές εξάσκησης και μετά 24 γραμμές.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the status line
        "Practice ": "Εξάσκηση ",
        " of 4": " από 4",
        "Line ": "Γραμμή ",
        " of 24": " από 24",
        "Marking recorded": "Το σημάδι καταγράφηκε",
        "No marking recorded": "Δεν καταγράφηκε σημάδι",
        "Click or tap directly on the line": "Πάτησε ακριβώς επάνω στη γραμμή",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "Κύλισε τη σελίδα ή μίκρυνε την προβολή μέχρι να φαίνεται ολόκληρο το γκρίζο πεδίο. Μετά πάτησε ξανά «Έναρξη».",
        // the field and its button (also the preview on the instructions page)
        "Task field": "Πεδίο δοκιμασίας",
        "Ready": "Έναρξη",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "Πάτησε στη γραμμή, μετακίνησε το σημάδι αν χρειάζεται και μετά επιβεβαίωσε.",
        "Confirm": "Επιβεβαίωση",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "Τώρα ακολουθούν 24 γραμμές. Δεν υπάρχει ανατροφοδότηση για την ακρίβεια.",
        "Start": "Έναρξη",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός της συσκευής ενώ εμφανιζόταν μια γραμμή. Αυτή η γραμμή δεν μετρά. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ενώ εμφανιζόταν μια γραμμή. Αυτή η γραμμή δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "Διχοτόμηση γραμμών: μέσο και πλευρική απόκλιση",
        "You skipped the task. Your participation is counted.": "Παρέλειψες τη δοκιμασία. Η συμμετοχή σου καταμετράται.",
        "Your mean deviation from the true middle:": "Η μέση απόκλισή σου από το πραγματικό μέσο:",
        "% of the line length": "% του μήκους της γραμμής",
        "(a leftward deviation in this round).": "(απόκλιση προς τα αριστερά σε αυτόν τον γύρο).",
        "(a rightward deviation in this round).": "(απόκλιση προς τα δεξιά σε αυτόν τον γύρο).",
        "(no lateral deviation in this round).": "(καμία πλευρική απόκλιση σε αυτόν τον γύρο).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "Αυτό αφορά μόνο αυτή τη συμμετοχή σου. Δεν δείχνει ούτε αμέλεια της μίας πλευράς του χώρου ούτε κάποιο άλλο νευροψυχολογικό χαρακτηριστικό.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "Το αποτέλεσμα δεν είναι πλήρες: για κάθε συνδυασμό μήκους και θέσης της γραμμής χρειάζονται τουλάχιστον 3 έγκυρα σημάδια από τα 4, και ανάμεσά τους τουλάχιστον ένα με το κουμπί «Έναρξη» αριστερά και ένα με το κουμπί δεξιά.",
        "Signed deviation": "Απόκλιση με πρόσημο",
        "of the line length; minus = left": "του μήκους της γραμμής, μείον = αριστερά",
        "Absolute inaccuracy": "Απόλυτη απόκλιση",
        "of the line length, without direction": "του μήκους της γραμμής, χωρίς κατεύθυνση",
        "120 px lines": "Γραμμές 120 px",
        "180 px lines": "Γραμμές 180 px",
        "240 px lines": "Γραμμές 240 px",
        "signed deviation": "απόκλιση με πρόσημο",
        "Valid markings:": "Έγκυρα σημάδια:",
        "of 24; no marking within 10 s:": "από 24, χωρίς σημάδι μέσα σε 10 s:",
        "; technically interrupted:": ", τεχνικές διακοπές:",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "Τα ποσοστά αναφέρονται στο μήκος που έχει κάθε γραμμή στην οθόνη σου. Τα pixel της οθόνης δεν είναι εκατοστά."
    })
} satisfies TaskRuntimeCopyEntry
