import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "Απομνημόνευση λέξεων",
        "You will see words one at a time. Remember as many as you can. You then have ": "Στην οθόνη εμφανίζονται λέξεις, μία κάθε φορά. Απομνημόνευσε όσες περισσότερες μπορείς. Μετά έχεις ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " δευτερόλεπτα για να γράψεις τις λέξεις που θυμάσαι, με οποιαδήποτε σειρά. Πληκτρολόγησε μία λέξη και πάτησε το πλήκτρο Enter ή το κουμπί «Προσθήκη». Οι καταχωρίσεις σου μένουν ορατές. Μέχρι να τελειώσει ο χρόνος, μπορείς να τις αφαιρέσεις και να τις γράψεις ξανά. Γράψε μόνο λέξεις από την τελευταία λίστα. Μην κρατάς σημειώσεις. Πρώτα θα κάνεις εξάσκηση στην πληκτρολόγηση με τρεις λέξεις.",
        "One list of 15 words": "Μία λίστα με 15 λέξεις",
        "Two lists of 15 words": "Δύο λίστες με 15 λέξεις η καθεμία",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "Μετά την τελευταία λέξη κάθε λίστας μετράς πρώτα αντίστροφα ανά τρία για 30 δευτερόλεπτα. Μετά γράφεις τις λέξεις.",
        "Violin": "Violin",
        "Enter one word": "Πληκτρολόγησε μία λέξη",
        "Add": "Προσθήκη"
    }),
    runner: section({
        "First, practise the input with three words.": "Πρώτα θα κάνεις εξάσκηση στην πληκτρολόγηση με τρεις λέξεις.",
        "Practise input": "Εξάσκηση στην πληκτρολόγηση",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "Μετά τις λέξεις μετράς για λίγο αντίστροφα ανά τρία, με έναν αριθμό σε κάθε καταχώριση. Μετά γράφεις τις λέξεις.",
        "Count backwards in threes from this number.": "Μέτρησε αντίστροφα ανά τρία, ξεκινώντας από αυτόν τον αριθμό.",
        "Type one number and press Enter or tap Add.": "Πληκτρολόγησε έναν αριθμό και πάτησε το πλήκτρο Enter ή το κουμπί «Προσθήκη».",
        "Your next number": "Ο επόμενος αριθμός σου",
        "Number": "Αριθμός",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "Μετά από κάθε λίστα μετράς αντίστροφα ανά τρία για 30 δευτερόλεπτα και μετά γράφεις τις λέξεις.",
        // the example word of the preview (in neither pool)
        "Violin": "Violin",
        "Practice": "Εξάσκηση",
        "List ": "Λίστα ",
        " of ": " από ",
        "Which words do you remember?": "Ποιες λέξεις θυμάσαι;",
        "Which words do you remember from this list?": "Ποιες λέξεις θυμάσαι από αυτή τη λίστα;",
        "Enter one word": "Πληκτρολόγησε μία λέξη",
        "Add": "Προσθήκη",
        "Your entries": "Οι καταχωρίσεις σου",
        "Remove entry": "Αφαίρεση καταχώρισης",
        "Added: ": "Προστέθηκε: ",
        "Time is up. Your entries have been recorded.": "Ο χρόνος τελείωσε. Οι καταχωρίσεις σου καταγράφηκαν.",
        "Please enter one word per entry.": "Γράψε μία λέξη σε κάθε καταχώριση.",
        "At most 40 characters per entry.": "Το πολύ 40 χαρακτήρες σε κάθε καταχώριση.",
        "You have already added this entry.": "Αυτή την καταχώριση την έχεις ήδη προσθέσει.",
        "Input limit reached: 40 entries.": "Συμπληρώθηκε το όριο των 40 καταχωρίσεων.",
        "The practice is over. Now the words to remember follow.": "Η εξάσκηση ολοκληρώθηκε. Τώρα ακολουθούν οι λέξεις που θα απομνημονεύσεις.",
        "Start the list": "Έναρξη της λίστας",
        "Start the two lists": "Έναρξη των δύο λιστών",
        "The next list will begin shortly. Remember the new words.": "Σε λίγο αρχίζει η επόμενη λίστα. Απομνημόνευσε τις νέες λέξεις."
    }),
    summary: section({
        "Words recalled": "Ανάκληση λέξεων",
        "of 15": "από 15",
        "of 30": "από 30",
        "run incomplete": "η δοκιμασία δεν ολοκληρώθηκε",
        "List 1": "Λίστα 1",
        "List 2": "Λίστα 2",
        "Position effects": "Επιδράσεις θέσης",
        "Other entries": "Άλλες καταχωρίσεις",
        "From the other list: ": "Από την άλλη λίστα: ",
        "On neither list: ": "Σε καμία λίστα: ",
        "recalled": "ανακλήθηκε",
        "Primacy:": "Πρωτείο:",
        "Recency:": "Προσφατότητα:",
        "pts": "μον.",
        "Show the lists": "Εμφάνιση των λιστών",
        "Recalled words are marked; other entries are counted but not kept.": "Οι λέξεις που ανακλήθηκαν είναι σημειωμένες. Οι άλλες καταχωρίσεις καταμετρώνται, αλλά δεν αποθηκεύονται.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "Πριν από κάθε ανάκληση μετρούσες αντίστροφα ανά τρία για 30 δευτερόλεπτα.",
        "In this run you entered the words right after each list, without counting backwards.": "Αυτή τη φορά έγραψες τις λέξεις αμέσως μετά από κάθε λίστα, χωρίς αντίστροφο μέτρημα."
    })
} satisfies TaskRuntimeCopyEntry
