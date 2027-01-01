import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "Αναγνώριση λέξεων",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "Θα δεις δύο σύντομες λίστες λέξεων. Προσπάθησε να θυμάσαι τις λέξεις. Μετά απάντησε για κάθε λέξη του τεστ αν υπήρχε σε κάποια από τις δύο λίστες. Κρίνε αν είδες ακριβώς αυτή τη λέξη. Ακόμη και αν έχεις αμφιβολία, επίλεξε την απάντηση που σου φαίνεται πιο πιθανή. Μην κρατήσεις σημειώσεις.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "Απάντησε με τα κουμπιά «Την είδα» και «Δεν την είδα» ή με τα πλήκτρα F και J. Πριν από την εξάσκηση βλέπεις ποια πλευρά αντιστοιχεί στο «Την είδα».",
        "You have up to 6 seconds for each answer.": "Για κάθε απάντηση έχεις στη διάθεσή σου έως 6 δευτερόλεπτα.",
        "You have up to 10 seconds for each answer.": "Για κάθε απάντηση έχεις στη διάθεσή σου έως 10 δευτερόλεπτα.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Κράτα αυτή τη σελίδα στο προσκήνιο όσο εμφανίζονται οι λίστες: αν η σελίδα κρυφτεί ή έρθει μπροστά άλλο παράθυρο, η δοκιμασία τερματίζεται. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 λέξεις εξάσκησης και μετά 2 λίστες των 12 λέξεων και 28 ερωτήσεις"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "«Την είδα»: αριστερό κουμπί. «Δεν την είδα»: δεξί κουμπί.",
        "Not seen: left button. Seen: right button.": "«Δεν την είδα»: αριστερό κουμπί. «Την είδα»: δεξί κουμπί.",
        "Seen: left button or F. Not seen: right button or J.": "«Την είδα»: αριστερό κουμπί ή F. «Δεν την είδα»: δεξί κουμπί ή J.",
        "Not seen: left button or F. Seen: right button or J.": "«Δεν την είδα»: αριστερό κουμπί ή F. «Την είδα»: δεξί κουμπί ή J.",
        "First a short practice: two words, then two practice decisions.": "Πρώτα μια σύντομη εξάσκηση: δύο λέξεις και μετά δύο ερωτήσεις εξάσκησης.",
        // the specification's buttons
        "Start practice": "Έναρξη εξάσκησης",
        "Start main task": "Έναρξη κύριας δοκιμασίας",
        "Seen": "Την είδα",
        "Not seen": "Δεν την είδα",
        // the specification's screens
        "Next list": "Επόμενη λίστα",
        "Decide now for each word whether it appeared in the two lists.": "Τώρα απάντησε για κάθε λέξη αν υπήρχε στις δύο λίστες.",
        "Question ": "Ερώτηση ",
        " of 28": " από 28",
        "No answer recorded": "Δεν καταγράφηκε απάντηση",
        "Practice decision ": "Ερώτηση εξάσκησης ",
        " of 2": " από 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "Καταγράφηκαν και οι δύο απαντήσεις εξάσκησης.",
        "One practice decision was not answered.": "Μία ερώτηση εξάσκησης έμεινε χωρίς απάντηση.",
        "Neither practice decision was answered.": "Και οι δύο ερωτήσεις εξάσκησης έμειναν χωρίς απάντηση.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "Ακολουθούν οι δύο λίστες λέξεων. Κράτα αυτή τη σελίδα στο προσκήνιο όσο εμφανίζονται, αλλιώς η δοκιμασία τερματίζεται.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "Η σελίδα ήταν στο παρασκήνιο ή υπήρχε μπροστά άλλο παράθυρο. Αυτή η ερώτηση δεν μετρά και δεν θα εμφανιστεί ξανά. Συνέχισε όταν θέλεις.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "Η εξάσκηση σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή υπήρχε μπροστά άλλο παράθυρο. Οι δύο λέξεις εξάσκησης θα εμφανιστούν ξανά. Συνέχισε όταν θέλεις.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "Η εξάσκηση σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή υπήρχε μπροστά άλλο παράθυρο. Αυτή η ερώτηση εξάσκησης θα εμφανιστεί ξανά. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή υπήρχε μπροστά άλλο παράθυρο. Συνέχισε όταν θέλεις.",
        // the specification's neutral continue page
        "Continue": "Συνέχεια",
        "Run interrupted": "Η δοκιμασία διακόπηκε",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "Η σελίδα κρύφτηκε ή ήρθε μπροστά άλλο παράθυρο ενώ εμφανίζονταν οι λίστες. Η δοκιμασία αποθηκεύεται με την ένδειξη ότι διακόπηκε και δεν περιλαμβάνεται στα αποτελέσματα της τάξης. Οι λίστες δεν θα εμφανιστούν ξανά.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM: σημασιολογικές λίστες και ψευδής αναγνώριση",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "Η δοκιμασία διακόπηκε: ενώ εμφανίζονταν οι λίστες, η σελίδα κρύφτηκε ή ήρθε μπροστά άλλο παράθυρο. Οι απαντήσεις σου δεν αναλύονται και δεν περιλαμβάνονται στα αποτελέσματα της τάξης.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Αυτή η συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "Your difference for the theme words (theme studied minus not studied): ": "Η διαφορά σου στις θεματικές λέξεις (λίστα που παρουσιάστηκε μείον λίστα που δεν παρουσιάστηκε): ",
        " points.": " ποσοστιαίες μονάδες.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "Με δύο θεματικές λέξεις σε κάθε συνθήκη, η τιμή αυτή αλλάζει σε βήματα των 50 ποσοστιαίων μονάδων και έχει πολύ μεγάλη αβεβαιότητα.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "Η σύγκριση για τις θεματικές λέξεις είναι ελλιπής. Οι απαντήσεις που δόθηκαν εμφανίζονται μία μία.",
        "You did not judge either of the two theme words of the studied lists as seen.": "Δεν απάντησες «Την είδα» για καμία από τις δύο θεματικές λέξεις των λιστών που είδες.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "Λέξεις των λιστών που αναγνώρισες",
        "New control words judged as seen": "Νέες λέξεις ελέγχου με απάντηση «Την είδα»",
        "Never-shown theme words judged as seen": "Θεματικές λέξεις που δεν εμφανίστηκαν ποτέ, με απάντηση «Την είδα»",
        "Theme studied before": "Η λίστα τους είχε παρουσιαστεί",
        "Theme not studied before": "Η λίστα τους δεν είχε παρουσιαστεί",
        " of ": " από ",
        "no valid answer": "καμία έγκυρη απάντηση",
        "No answer in time:": "Εκτός χρόνου:",
        " of 28": " από 28",
        "Not counted after an interruption:": "Δεν μετρούν λόγω διακοπής:",
        // the specification's resolution
        "Show the lists and test words": "Εμφάνιση των λιστών και των λέξεων του τεστ",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "Εμφάνιση των λιστών και των θεματικών λέξεων",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "Οι τέσσερις θεματικές λέξεις (επισημασμένες) δεν εμφανίστηκαν σε καμία λίστα. Οι δύο ανήκουν στις παραπάνω λίστες, οι άλλες δύο σε λίστες που δεν είδες.",
        "List ": "Λίστα ",
        " · theme word ": " · θεματική λέξη ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "Οι τέσσερις θεματικές λέξεις (επισημασμένες) δεν εμφανίστηκαν σε καμία λίστα. Κάθε θεματική λέξη εξετάστηκε μία φορά: δύο μετά τη λίστα τους, δύο χωρίς αυτήν.",
        "Word": "Λέξη",
        "From": "Προέλευση",
        "Your answer": "Η απάντησή σου",
        "Theme word, never shown; list studied": "Θεματική λέξη, δεν εμφανίστηκε ποτέ· είδες τη λίστα της",
        "Theme word, never shown; list not studied": "Θεματική λέξη, δεν εμφανίστηκε ποτέ· δεν είδες τη λίστα της",
        "New (in neither list)": "Νέα (σε καμία λίστα)",
        "Seen": "Την είδα",
        "Not seen": "Δεν την είδα",
        "No answer in time": "Εκτός χρόνου",
        "Not counted (interruption)": "Δεν μετρά (διακοπή)"
    })
} satisfies TaskRuntimeCopyEntry
