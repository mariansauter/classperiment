import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "Τι αλλάζει;",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Σε λίγο εμφανίζονται εικόνες από καθημερινές σκηνές. Κάθε εικόνα εναλλάσσεται συνεχώς με μια δεύτερη εκδοχή, στην οποία διαφέρει ένα μόνο πράγμα: ένα αντικείμενο τη μια στιγμή υπάρχει και την άλλη όχι. Μερικές φορές, ανάμεσα στις δύο εκδοχές εμφανίζεται για λίγο μια γκρίζα επιφάνεια και η εικόνα τρεμοπαίζει.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Ψάξε την αλλαγή. Μόλις τη δεις καθαρά, πάτησε «Το βρήκα» (το κουμπί κάτω από την εικόνα ή το πλήκτρο διαστήματος). Μετά επίλεξε το πλαίσιο όπου άλλαξε κάτι και επιβεβαίωσε. Για κάθε εικόνα έχεις μία προσπάθεια. Μη μαντεύεις: αν δεν βρεις τίποτα, η επόμενη εικόνα έρχεται αυτόματα μετά από 30 δευτερόλεπτα.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Πρώτα γίνεται εξάσκηση με 2 εικόνες. Ακολουθούν 12 εικόνες. Όλη η δοκιμασία διαρκεί περίπου 3 έως 5 λεπτά.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "Το βρήκα",
        "Space": "Διάστημα",
        "Each picture alternates with a changed version.": "Κάθε εικόνα εναλλάσσεται με μια αλλαγμένη εκδοχή της."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Σε λίγο εμφανίζονται εικόνες από καθημερινές σκηνές. Κάθε εικόνα εναλλάσσεται συνεχώς με μια δεύτερη εκδοχή, στην οποία διαφέρει ένα μόνο πράγμα: ένα αντικείμενο τη μια στιγμή υπάρχει και την άλλη όχι. Μερικές φορές, ανάμεσα στις δύο εκδοχές εμφανίζεται για λίγο μια γκρίζα επιφάνεια και η εικόνα τρεμοπαίζει.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Ψάξε την αλλαγή. Μόλις τη δεις καθαρά, πάτησε «Το βρήκα» (το κουμπί κάτω από την εικόνα ή το πλήκτρο διαστήματος). Μετά επίλεξε το πλαίσιο όπου άλλαξε κάτι και επιβεβαίωσε. Για κάθε εικόνα έχεις μία προσπάθεια. Μη μαντεύεις: αν δεν βρεις τίποτα, η επόμενη εικόνα έρχεται αυτόματα μετά από 30 δευτερόλεπτα.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Πρώτα γίνεται εξάσκηση με 2 εικόνες. Ακολουθούν 12 εικόνες. Όλη η δοκιμασία διαρκεί περίπου 3 έως 5 λεπτά.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "Σε αυτή τη δοκιμασία οι εικόνες εναλλάσσονται με μια γκρίζα επιφάνεια περίπου δυόμισι φορές το δευτερόλεπτο, δηλαδή τρεμοπαίζουν. Αν σε ενοχλούν οι εικόνες που τρεμοπαίζουν ή έχεις ευαισθησία στο φως που τρεμοπαίζει, παράλειψε τη δοκιμασία. Μπορείς να πατήσεις «Τερματισμός δοκιμασίας» οποιαδήποτε στιγμή. Το τρεμόπαιγμα σταματά αμέσως.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "Στη συσκευή σου είναι ενεργή η ρύθμιση για μείωση της κίνησης. Σε αυτή τη δοκιμασία οι εικόνες τρεμοπαίζουν. Μπορείς να την παραλείψεις.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the status row (the numbers in their own text nodes)
        "One moment …": "Μια στιγμή…",
        "Practice · picture ": "Εξάσκηση · εικόνα ",
        " of 2": " από 2",
        "Picture ": "Εικόνα ",
        " of 12": " από 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "Πάτησε «Το βρήκα» μόλις δεις την αλλαγή.",
        "Where did something change? Choose the box.": "Πού άλλαξε κάτι; Επίλεξε το πλαίσιο.",
        "Correct – this is where something changed.": "Σωστό. Εδώ ήταν η αλλαγή.",
        "Not quite – the change was here.": "Όχι ακριβώς. Η αλλαγή ήταν εδώ.",
        "Time is up – the change was here.": "Τέλος χρόνου. Η αλλαγή ήταν εδώ.",
        // the picture, the grid and the action button
        "Picture": "Εικόνα",
        "Box of the change": "Πλαίσιο της αλλαγής",
        "Found it": "Το βρήκα",
        "Space": "Διάστημα",
        "Confirm choice": "Επιβεβαίωση επιλογής",
        "Next picture": "Επόμενη εικόνα",
        "Continue": "Συνέχεια",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "Η εξάσκηση ολοκληρώθηκε. Ακολουθούν 12 εικόνες. Σε καθεμία ψάξε την αλλαγή, πάτησε «Το βρήκα» και μετά επίλεξε το πλαίσιο. Για κάθε εικόνα έχεις μία προσπάθεια και το πολύ 30 δευτερόλεπτα. Μην πεις σε κανέναν τι βρήκες.",
        "Start the pictures": "Έναρξη των εικόνων",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "Η εικόνα δεν χωρά αυτή τη στιγμή στο παράθυρο. Μεγάλωσε το παράθυρο ή περίστρεψε τη συσκευή σου και μετά πάτησε «Συνέχεια».",
        "The task is paused. The last picture does not count.": "Η δοκιμασία σταμάτησε προσωρινά. Η τελευταία εικόνα δεν μετρά.",
        "The task is paused. The picture starts again when you continue.": "Η δοκιμασία σταμάτησε προσωρινά. Όταν συνεχίσεις, η εικόνα ξεκινά από την αρχή.",
        "Resume": "Συνέχεια",
        "Done – thank you!": "Τελείωσες. Ευχαριστούμε!",
        // "End task" and its dialog, verbatim
        "End task": "Τερματισμός δοκιμασίας",
        "End the task? Your answers so far will then not count towards the class result.": "Τερματισμός της δοκιμασίας; Οι μέχρι τώρα απαντήσεις σου δεν θα μετρήσουν στο αποτέλεσμα της τάξης.",
        "Keep going": "Συνέχεια",
        "End": "Τερματισμός"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "Γραμμή ",
        ", column ": ", στήλη "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "Τύφλωση στην αλλαγή: πείραμα flicker με και χωρίς κενό",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "You ended the task early. This round gives no comparison.": "Τερμάτισες τη δοκιμασία πριν από το τέλος. Από αυτόν τον γύρο δεν προκύπτει σύγκριση.",
        "It does not count towards the class result.": "Δεν μετρά στο αποτέλεσμα της τάξης.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "Με το κενό (διάμεσος)",
        "Without the blank (median)": "Χωρίς το κενό (διάμεσος)",
        "Your difference": "Η διαφορά σου",
        "Found with / without the blank": "Βρέθηκαν με / χωρίς το κενό",
        "With the blank: central object / marginal detail": "Με το κενό: κεντρικό αντικείμενο / δευτερεύουσα λεπτομέρεια",
        "30 s (time limit)": "30 s (όριο χρόνου)",
        " of 6": " από 6",
        "missing": "λείπει",
        "Blank = the brief grey field between the two versions.": "Κενό = η γκρίζα επιφάνεια που εμφανίζεται για λίγο ανάμεσα στις δύο εκδοχές.",
        // the personal figure
        "Your 12 searches": "Οι 12 αναζητήσεις σου",
        "with the blank": "με το κενό",
        "without the blank": "χωρίς το κενό",
        "found": "βρέθηκε",
        "wrong box (counts as 30 s)": "λάθος πλαίσιο (μετρά ως 30 s)",
        "not found (30 s)": "δεν βρέθηκε (30 s)",
        "median": "διάμεσος",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "Με το κενό χρειάστηκες (διάμεσος) ",
        " s; without it, ": " s, έναντι ",
        " s, that is ": " s χωρίς το κενό, δηλαδή ",
        " s longer.": " s περισσότερο.",
        " s shorter.": " s λιγότερο.",
        " s, the same.": " s χωρίς το κενό, δηλαδή το ίδιο.",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "Με το κενό δεν βρήκες σωστά τις περισσότερες αλλαγές μέσα σε 30 s (η διάμεσος είναι στο όριο χρόνου). Χωρίς το κενό η διάμεσος ήταν ",
        " s, that is at least ": " s. Με το κενό χρειάστηκες λοιπόν τουλάχιστον ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "Για τη σύγκρισή σου χρειάζονται περισσότερες αξιοποιήσιμες εικόνες: τουλάχιστον 4 με το κενό και άλλες τόσες χωρίς αυτό, και τουλάχιστον 4 αλλαγές που βρέθηκαν σωστά χωρίς το κενό.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "Αυτές οι εικόνες είχαν ήδη εμφανιστεί στην ίδια συσκευή σε προηγούμενο γύρο. Οι τιμές σου εμφανίζονται εδώ, αλλά δεν μετρούν στο αποτέλεσμα της τάξης.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "Κεντρικά αντικείμενα",
        "Marginal details": "Δευτερεύουσες λεπτομέρειες",
        "with the blank: ": "με το κενό: ",
        "without the blank: ": "χωρίς το κενό: ",
        " s · ": " s · ",
        " % found (n = ": "% το βρήκαν (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "Οι σκηνές διαφέρουν πολύ μεταξύ τους. Η σύγκριση ανάμεσα σε κεντρικά αντικείμενα και δευτερεύουσες λεπτομέρειες βασίζεται μόνο σε αυτά τα δώδεκα σχέδια.",
        "Play with the blank": "Αναπαραγωγή με το κενό",
        "Play without the blank": "Αναπαραγωγή χωρίς το κενό",
        "Stop": "Διακοπή",
        "Show the change": "Εμφάνιση της αλλαγής",
        "Back to all scenes": "Πίσω σε όλες τις σκηνές",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "Στην αναπαραγωγή με το κενό η εικόνα τρεμοπαίζει περίπου δυόμισι φορές το δευτερόλεπτο. Ενημέρωσε πρώτα την τάξη, ώστε όποιο άτομο έχει ευαισθησία να κοιτάξει αλλού.",
        // the scenes' names (the material table)
        "Kitchen": "Κουζίνα",
        "Harbour": "Λιμάνι",
        "Street": "Δρόμος",
        "Market": "Αγορά",
        "Living room": "Σαλόνι",
        "Farm": "Αγρόκτημα",
        "Workshop": "Εργαστήρι",
        "Station": "Σταθμός τρένου",
        "Beach": "Παραλία",
        "Playground": "Παιδική χαρά"
    })
} satisfies TaskRuntimeCopyEntry
