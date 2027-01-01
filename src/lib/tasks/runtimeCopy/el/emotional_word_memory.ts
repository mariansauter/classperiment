import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "Απομνημόνευση μιας λίστας λέξεων",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "Σε λίγο θα εμφανιστούν λέξεις, μία μία. Προσπάθησε να τις απομνημονεύσεις. Μετά από μια σύντομη ενδιάμεση δοκιμασία, πληκτρολόγησε όλες τις λέξεις που θυμάσαι ακόμη, με όποια σειρά θέλεις.",
        "Please do not take notes.": "Μην κρατάς σημειώσεις.",
        "First you practise with two words and 10 seconds of typing.": "Πρώτα κάνεις εξάσκηση με δύο λέξεις και έχεις 10 δευτερόλεπτα για να τις πληκτρολογήσεις.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "Κράτα αυτή τη σελίδα στο προσκήνιο όσο εμφανίζονται οι λέξεις και τα ψηφία. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 λέξεις εξάσκησης, μετά 36 λέξεις, δέκα ψηφία και 90 δευτερόλεπτα για πληκτρολόγηση"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "Λέξη που θυμάσαι",
        "Add": "Προσθήκη",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "Μερικές λέξεις αναφέρονται σε κίνδυνο ή σε δυσάρεστα συναισθήματα. Μπορείς να παραλείψεις αυτή τη δοκιμασία ή να την τερματίσεις όποτε θέλεις.",
        "First a short practice: two words, then 10 seconds to type them.": "Πρώτα μια σύντομη εξάσκηση: δύο λέξεις και μετά 10 δευτερόλεπτα για να τις πληκτρολογήσεις.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the digits
        "Even or odd?": "Ζυγό ή μονό;",
        "even": "ζυγό",
        "odd": "μονό",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "Υπόλοιπος χρόνος: ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "Γράψε μία λέξη κάθε φορά και επιβεβαίωσέ την με το πλήκτρο Enter ή με το κουμπί «Προσθήκη». Μέχρι να τελειώσει ο χρόνος μπορείς να αφαιρείς ή να διορθώνεις λέξεις.",
        "Remove": "Αφαίρεση",
        "Your entries": "Οι λέξεις που έγραψες",
        "Your entries have been recorded.": "Οι λέξεις που έγραψες αποθηκεύτηκαν.",
        "Added: ": "Προστέθηκε: ",
        "Please enter one word per entry.": "Γράψε μία λέξη σε κάθε καταχώριση.",
        "At most 40 characters per entry.": "Το πολύ 40 χαρακτήρες σε κάθε καταχώριση.",
        "This word is already in your list.": "Αυτή η λέξη υπάρχει ήδη στη λίστα σου.",
        "Input limit reached: 40 entries.": "Συμπληρώθηκε το όριο των 40 καταχωρίσεων.",
        "Finish recall": "Ολοκλήρωση ανάκλησης",
        "Finish the recall now? You cannot enter more words afterwards.": "Ολοκλήρωση της ανάκλησης τώρα; Μετά δεν θα μπορείς να γράψεις άλλες λέξεις.",
        "Keep typing": "Συνέχιση πληκτρολόγησης",
        "Finish": "Ολοκλήρωση",
        "Your recall took": "Η ανάκλησή σου διήρκεσε",
        " seconds": " δευτερόλεπτα",
        " second": " δευτερόλεπτο",
        "Time is up.": "Ο χρόνος τελείωσε.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "Η εξάσκηση σταμάτησε προσωρινά. Οι δύο λέξεις εξάσκησης θα εμφανιστούν ξανά. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        "The practice is over. The word list follows now.": "Η εξάσκηση ολοκληρώθηκε. Τώρα ακολουθεί η λίστα λέξεων.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "Μετά εμφανίζονται δέκα ψηφία, από 3 δευτερόλεπτα το καθένα. Απάντησε για κάθε ψηφίο αν είναι ζυγό ή μονό. Στη συνέχεια έχεις 90 δευτερόλεπτα για να πληκτρολογήσεις τις λέξεις.",
        "Even: left button or F. Odd: right button or J.": "Ζυγό: αριστερό κουμπί ή F. Μονό: δεξί κουμπί ή J.",
        "Even: left button. Odd: right button.": "Ζυγό: αριστερό κουμπί. Μονό: δεξί κουμπί.",
        "Keep this page in front while the words and the digits are shown.": "Κράτα αυτή τη σελίδα στο προσκήνιο όσο εμφανίζονται οι λέξεις και τα ψηφία.",
        "Start the word list": "Έναρξη της λίστας λέξεων",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "Η λίστα λέξεων διακόπηκε. Αυτή η ανάκληση δεν περιλαμβάνεται στη σύγκριση με την τάξη.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "Η δοκιμασία με τα ψηφία διακόπηκε. Αυτή η ανάκληση δεν περιλαμβάνεται στη σύγκριση με την τάξη.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "Η λίστα δεν εμφανίζεται ξανά. Ακολουθούν τα ψηφία και η ανάκληση. Θα δεις το δικό σου αποτέλεσμα.",
        "The remaining digits and the recall follow; you will see your own result.": "Ακολουθούν τα υπόλοιπα ψηφία και η ανάκληση. Θα δεις το δικό σου αποτέλεσμα.",
        "The recall follows; you will see your own result.": "Ακολουθεί η ανάκληση. Θα δεις το δικό σου αποτέλεσμα.",
        // "End task" (the platform's EndTaskControl)
        "End task": "Τερματισμός δοκιμασίας",
        "End the task now? Your answers so far are then not evaluated.": "Τερματισμός της δοκιμασίας τώρα; Οι μέχρι τώρα απαντήσεις σου δεν θα αναλυθούν.",
        "Continue the task": "Συνέχιση δοκιμασίας",
        "End the task": "Τερματισμός δοκιμασίας",
        "The task ends after the current word or digit.": "Η δοκιμασία τελειώνει μετά την τρέχουσα λέξη ή το τρέχον ψηφίο."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "Αρνητικές / απειλή",
        "Neutral / tools": "Ουδέτερες / εργαλεία",
        "Neutral / mixed": "Ουδέτερες / ανάμεικτες",
        "(recalled)": "(τη θυμήθηκες)",
        "Emotional word memory and semantic relatedness": "Μνήμη συναισθηματικών λέξεων και σημασιολογική συνάφεια",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "You ended the task early. No result was computed.": "Τερμάτισες τη δοκιμασία πριν ολοκληρωθεί. Δεν υπολογίστηκε αποτέλεσμα.",
        "The word list was interrupted; this recall is not part of the class comparison.": "Η λίστα λέξεων διακόπηκε. Αυτή η ανάκληση δεν περιλαμβάνεται στη σύγκριση με την τάξη.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "Η δοκιμασία με τα ψηφία διακόπηκε. Αυτή η ανάκληση δεν περιλαμβάνεται στη σύγκριση με την τάξη.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Αυτή η συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "Your difference, negative minus tool words: ": "Η διαφορά σου, αρνητικές λέξεις μείον λέξεις εργαλείων: ",
        " points.": " ποσοστιαίες μονάδες.",
        "Descriptive comparisons: negative minus mixed words": "Περιγραφικές συγκρίσεις: αρνητικές μείον ανάμεικτες λέξεις",
        " points, tool minus mixed words": " ποσοστιαίες μονάδες, λέξεις εργαλείων μείον ανάμεικτες λέξεις",
        "With twelve words per group, each value moves in steps of about 8 points.": "Με δώδεκα λέξεις ανά ομάδα, κάθε τιμή αλλάζει κατά βήματα περίπου 8 ποσοστιαίων μονάδων.",
        " of 12": " από 12",
        "Your recall took": "Η ανάκλησή σου διήρκεσε",
        " seconds": " δευτερόλεπτα",
        " second": " δευτερόλεπτο",
        " (finished early)": " (την ολοκλήρωσες νωρίτερα)",
        "Other entries (counted, not kept):": "Άλλες λέξεις που έγραψες (καταμετρήθηκαν, δεν αποθηκεύτηκαν):",
        "; repeated entries of a word:": ". Επαναλήψεις της ίδιας λέξης:",
        "You did not enter any words. Your recall counts as 0 %.": "Δεν έγραψες καμία λέξη. Η ανάκλησή σου μετρά ως 0%.",
        "The three word groups": "Οι τρεις ομάδες λέξεων",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "Μια διαφορά μπορεί να σχετίζεται με το συναισθηματικό περιεχόμενο, με τη συνάφεια, με την οικειότητα ή με ιδιότητες μεμονωμένων λέξεων. Η ομάδα των εργαλείων προσφέρει μια ουδέτερη σύγκριση με θεματικά συναφείς λέξεις. Οι λέξεις αυτής της διδακτικής έκδοσης δεν έχουν ακόμη σταθμιστεί για αυτόν τον σκοπό.",
        "Ticked and bold: the words you recalled.": "Με σημάδι επιλογής και έντονα γράμματα: οι λέξεις που θυμήθηκες.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "Αυτή η δοκιμασία είναι μια δική μας σύντομη έκδοση με άμεση ανάκληση. Από αυτήν δεν βγαίνουν συμπεράσματα για τη μακρόχρονη μνήμη, τη συναισθηματική εδραίωση της μνήμης ή τα ατομικά ψυχολογικά χαρακτηριστικά.",
        // the projector's panel (rendered with this section)
        "German word list": "Γερμανική λίστα λέξεων",
        "English word list": "Αγγλική λίστα λέξεων"
    })
} satisfies TaskRuntimeCopyEntry
