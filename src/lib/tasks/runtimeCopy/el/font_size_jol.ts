import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "Εκμάθηση λέξεων με εκτιμήσεις",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "Στην οθόνη εμφανίζονται 24 λέξεις, μία κάθε φορά. Απομνημόνευσε όσες περισσότερες μπορείς. Μετά από κάθε λέξη εκτίμησε πόσο πιθανό είναι να τη θυμηθείς στο τέλος, από 0% έως 100%.",
        "You will then have one minute to type the words you remember in any order.": "Μετά έχεις ένα λεπτό για να πληκτρολογήσεις τις λέξεις που θυμάσαι, με οποιαδήποτε σειρά.",
        "You will then have 45 seconds to type the words you remember in any order.": "Μετά έχεις 45 δευτερόλεπτα για να πληκτρολογήσεις τις λέξεις που θυμάσαι, με οποιαδήποτε σειρά.",
        "Please do not take notes.": "Μην κρατάς σημειώσεις.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "Πρώτα γίνεται εξάσκηση με δύο λέξεις και 10 δευτερόλεπτα για την πληκτρολόγηση. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "2 practice words, then 24 words and one recall": "2 λέξεις εξάσκησης, μετά 24 λέξεις και μία ανάκληση"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "Πρώτα μια σύντομη εξάσκηση: δύο λέξεις, με μια εκτίμησή σου μετά από καθεμία, και μετά 10 δευτερόλεπτα για να τις πληκτρολογήσεις.",
        "Start practice": "Έναρξη εξάσκησης",
        "Practice word ": "Λέξη εξάσκησης ",
        " of 2": " από 2",
        "Word ": "Λέξη ",
        " of 24": " από 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "Πόσο πιθανό είναι να θυμηθείς αυτή τη λέξη στο τέλος;",
        "0% – certainly not": "0% – σίγουρα όχι",
        "100% – certainly": "100% – σίγουρα ναι",
        "Choose a value within 5 seconds. The bar shows the time left.": "Επίλεξε μια τιμή μέσα σε 5 δευτερόλεπτα. Η μπάρα δείχνει τον χρόνο που απομένει.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "Πληκτρολόγησε όλες τις λέξεις που θυμάσαι, με οποιαδήποτε σειρά. Μετά από κάθε λέξη πάτησε το πλήκτρο Enter ή το κουμπί «Προσθήκη». Οι μέχρι τώρα καταχωρίσεις σου μένουν ορατές.",
        "Remaining: ": "Απομένουν: ",
        "Remembered word": "Λέξη που θυμάσαι",
        "Add": "Προσθήκη",
        "Remove": "Αφαίρεση",
        "Your entries": "Οι καταχωρίσεις σου",
        "Time is up. Your entries have been recorded.": "Ο χρόνος τελείωσε. Οι καταχωρίσεις σου καταγράφηκαν.",
        "Added: ": "Προστέθηκε: ",
        "Please enter one word per entry.": "Γράψε μία λέξη σε κάθε καταχώριση.",
        "At most 40 characters per entry.": "Το πολύ 40 χαρακτήρες σε κάθε καταχώριση.",
        "This word is already in your list.": "Αυτή η λέξη υπάρχει ήδη στη λίστα σου.",
        "Input limit reached: 40 entries.": "Συμπληρώθηκε το όριο των 40 καταχωρίσεων.",
        "The practice is over. Next come the 24 words, then the recall.": "Η εξάσκηση ολοκληρώθηκε. Τώρα ακολουθούν οι 24 λέξεις και μετά η ανάκληση.",
        "Start main task": "Έναρξη της κανονικής δοκιμασίας",
        "Run interrupted": "Η δοκιμασία διακόπηκε",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "Στη διάρκεια της δοκιμασίας η σελίδα δεν ήταν ορατή ή άλλαξε το μέγεθος του παραθύρου ή η μεγέθυνση. Η δοκιμασία αποθηκεύεται με τη σήμανση ότι διακόπηκε και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "Continue": "Συνέχεια"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "Μεταμνήμη: μέγεθος γραμμάτων και κρίσεις μάθησης",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "Η δοκιμασία διακόπηκε: οι απαντήσεις σου δεν αναλύονται και δεν περιλαμβάνονται στα αποτελέσματα της τάξης.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "Η δοκιμασία είχε ξεκινήσει και νωρίτερα σε αυτή τη συσκευή. Αυτή η επανάληψη καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "There are too few ratings in one or both font sizes to compare expectations.": "Για το ένα ή και για τα δύο μεγέθη γραμμάτων οι εκτιμήσεις είναι πολύ λίγες για να συγκριθούν οι προσδοκίες.",
        "You did not enter any words. The recall rate is 0 %.": "Δεν έγραψες καμία λέξη. Το ποσοστό ανάκλησης είναι 0%.",
        "Expectation: large − small": "Προσδοκία: μεγάλο − μικρό",
        "Recall: large − small": "Ανάκληση: μεγάλο − μικρό",
        "pts": "μον.",
        "mean rating, large minus small print": "μέση εκτίμηση, μεγάλο μείον μικρό μέγεθος",
        "recalled share, large minus small print": "ποσοστό ανάκλησης, μεγάλο μείον μικρό μέγεθος",
        "Small print": "Μικρό μέγεθος",
        "Large print": "Μεγάλο μέγεθος",
        "mean rating; recalled": "μέση εκτίμηση· ανάκληση",
        "of 12": "από 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "Εκτίμηση μείον ανάκληση για τις λέξεις στις οποίες έδωσες εκτίμηση (υπερεκτίμηση ή υποεκτίμηση): μικρό μέγεθος",
        ", large print": ", μεγάλο μέγεθος",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "Τα αποτελέσματα αυτά περιγράφουν τη δική σου δοκιμασία. Σε μια σύντομη δοκιμασία με 24 λέξεις οι τιμές έχουν μεγάλες διακυμάνσεις. Η σύγκριση με την τάξη λέει περισσότερα.",
        "Show the words": "Εμφάνιση των λέξεων",
        "Word": "Λέξη",
        "Print": "Μέγεθος",
        "Your rating": "Η εκτίμησή σου",
        "Recalled": "Ανάκληση",
        "large": "μεγάλο",
        "small": "μικρό",
        "none": "καμία",
        "yes": "ναι",
        "with a typo": "με τυπογραφικό λάθος",
        "no": "όχι",
        "Other entries are counted but not kept.": "Οι άλλες καταχωρίσεις καταμετρώνται, αλλά δεν αποθηκεύονται."
    })
} satisfies TaskRuntimeCopyEntry
