import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "Ονόματα και εντυπώσεις",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Πρώτα θα αξιολογήσεις μερικά επινοημένα ονόματα. Μετά εμφανίζονται ονόματα μαζί με λέξεις. Παρακολούθησε τα ζεύγη με προσοχή. Στη συνέχεια θα αξιολογήσεις ξανά τα ονόματα με βάση την προσωπική σου εντύπωση. Σε αυτές τις αξιολογήσεις δεν υπάρχει σωστή ή λάθος απάντηση.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "Απαντάς με ένα από επτά κουμπιά, από −3 (πολύ δυσάρεστο) έως +3 (πολύ ευχάριστο). Στο πληκτρολόγιο χρησιμοποίησε τα πλήκτρα βέλους και το Enter. Για κάθε όνομα έχεις το πολύ 6 δευτερόλεπτα.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Όσο εμφανίζονται τα ονόματα και οι λέξεις, κράτα αυτή τη σελίδα στο προσκήνιο. Αν η σελίδα κρυφτεί ή έρθει στο προσκήνιο άλλο παράθυρο, ο γύρος τελειώνει. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "1 αξιολόγηση για εξάσκηση, 6 ονόματα, 48 συζεύξεις σε δύο μέρη, ξανά τα 6 ονόματα, 12 λέξεις, 6 σύντομες ερωτήσεις"
    }),
    runner: section({
        "Names and Impressions": "Ονόματα και εντυπώσεις",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Πρώτα θα αξιολογήσεις μερικά επινοημένα ονόματα. Μετά εμφανίζονται ονόματα μαζί με λέξεις. Παρακολούθησε τα ζεύγη με προσοχή. Στη συνέχεια θα αξιολογήσεις ξανά τα ονόματα με βάση την προσωπική σου εντύπωση. Σε αυτές τις αξιολογήσεις δεν υπάρχει σωστή ή λάθος απάντηση.",
        // the specification's buttons
        "Start rating": "Έναρξη αξιολόγησης",
        "Start pairings": "Έναρξη συζεύξεων",
        "Continue": "Συνέχεια",
        "Skip task": "Παράλειψη δοκιμασίας",
        "Pairings: part ": "Συζεύξεις: μέρος ",
        " of 2": " από 2",
        "Name ": "Όνομα ",
        " of 6": " από 6",
        "Word ": "Λέξη ",
        " of 12": " από 12",
        "Question ": "Ερώτηση ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "Πόσο ευχάριστο σου φαίνεται αυτό το όνομα;",
        "very unpleasant": "πολύ δυσάρεστο",
        "neutral": "ουδέτερο",
        "very pleasant": "πολύ ευχάριστο",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "Πόσο ευχάριστη σου φαίνεται αυτή η λέξη;",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "Ποιες λέξεις εμφανίζονταν τις περισσότερες φορές με αυτό το όνομα;",
        "pleasant words": "ευχάριστες λέξεις",
        "unpleasant words": "δυσάρεστες λέξεις",
        "neutral words": "ουδέτερες λέξεις",
        "don't know": "δεν ξέρω",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "Δεν καταγράφηκε αξιολόγηση",
        "No answer recorded": "Δεν καταγράφηκε απάντηση",
        // the practice rating
        "Practice rating: this name does not appear again.": "Αξιολόγηση για εξάσκηση: αυτό το όνομα δεν θα εμφανιστεί ξανά.",
        "With the keyboard: arrow keys, then Enter.": "Με το πληκτρολόγιο: πλήκτρα βέλους και μετά Enter.",
        "Recorded: ": "Καταγράφηκε: ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "Και στις επόμενες αξιολογήσεις μετρά η πρώτη σου επιλογή, όπως εδώ. Για κάθε όνομα έχεις το πολύ 6 δευτερόλεπτα.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "Σε λίγο εμφανίζονται ονόματα μαζί με λέξεις. Παρακολούθησε τα ζεύγη με προσοχή.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "Όσο εμφανίζονται τα ζεύγη (περίπου ένα λεπτό σε κάθε μέρος), κράτα αυτή τη σελίδα στο προσκήνιο. Διαφορετικά ο γύρος τελειώνει.",
        "Short break. When you are ready, press “Continue”.": "Σύντομο διάλειμμα. Όταν θέλεις, πάτησε «Συνέχεια».",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "Πόσο ευχάριστα σου φαίνονται τώρα τα ονόματα; Αξιολόγησε κάθε όνομα με βάση την τωρινή σου εντύπωση.",
        "To finish, you rate single words on the same scale.": "Στο τέλος αξιολογείς μεμονωμένες λέξεις στην ίδια κλίμακα.",
        "Last, a few short questions about the pairings.": "Τέλος, μερικές σύντομες ερωτήσεις για τα ζεύγη.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή ένα άλλο παράθυρο ήταν στο προσκήνιο.",
        "This rating will be shown again.": "Αυτή η αξιολόγηση θα εμφανιστεί ξανά.",
        "This question will be shown again.": "Αυτή η ερώτηση θα εμφανιστεί ξανά.",
        "This rating is not counted.": "Αυτή η αξιολόγηση δεν μετρά.",
        "This question is not counted.": "Αυτή η ερώτηση δεν μετρά.",
        "Continue when you are ready.": "Συνέχισε όταν θέλεις.",
        // an interrupted pairing phase
        "Round interrupted": "Ο γύρος διακόπηκε",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "Κατά τη διάρκεια των συζεύξεων η σελίδα κρύφτηκε, ήρθε στο προσκήνιο άλλο παράθυρο ή άλλαξε η προβολή. Καταγράφεται ότι ο γύρος διακόπηκε, και οι απαντήσεις σου δεν περιλαμβάνονται στα αποτελέσματα της τάξης. Τα ζεύγη δεν εμφανίζονται ξανά.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "Αξιολογική εξαρτημένη μάθηση: συζεύξεις ονομάτων και λέξεων",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "Ο γύρος διακόπηκε: κατά τη διάρκεια των συζεύξεων η σελίδα κρύφτηκε, ήρθε στο προσκήνιο άλλο παράθυρο ή άλλαξε η προβολή. Ο γύρος αυτός δεν αναλύεται και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Αυτή η συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "Your difference: pleasantly − unpleasantly paired names": "Η διαφορά σου: ονόματα με ευχάριστες − με δυσάρεστες λέξεις",
        "scale points": "βαθμοί της κλίμακας",
        "change after minus before, mean of the two names in each group": "μεταβολή (μετά μείον πριν), μέσος όρος των δύο ονομάτων κάθε ομάδας",
        "Names paired with pleasant words": "Ονόματα με ευχάριστες λέξεις",
        "Names paired with unpleasant words": "Ονόματα με δυσάρεστες λέξεις",
        "Names paired with neutral words": "Ονόματα με ουδέτερες λέξεις",
        "mean change": "μέση μεταβολή",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "Για τη σύγκριση πριν και μετά λείπουν αξιολογήσεις των ίδιων ονομάτων.",
        "Your names": "Τα ονόματά σου",
        "Name": "Όνομα",
        "Paired with": "Εμφανιζόταν με",
        "Before": "Πριν",
        "After": "Μετά",
        "Change": "Μεταβολή",
        "pleasant words": "ευχάριστες λέξεις",
        "unpleasant words": "δυσάρεστες λέξεις",
        "neutral words": "ουδέτερες λέξεις",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "Αξιολογήσεις από −3 (πολύ δυσάρεστο) έως +3 (πολύ ευχάριστο). Η παύλα — σημαίνει ότι δεν υπάρχει έγκυρη αξιολόγηση.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "Οι αξιολογήσεις σου για τα ονόματα",
        "The pairings did not run for every name, so the names are shown without word groups.": "Δεν εμφανίστηκαν ζεύγη για όλα τα ονόματα. Γι’ αυτό τα ονόματα παρουσιάζονται εδώ χωρίς ομάδα λέξεων.",
        "Rating": "Αξιολόγηση",
        "Your word ratings": "Οι αξιολογήσεις σου για τις λέξεις",
        "Pleasant words": "Ευχάριστες λέξεις",
        "Unpleasant words": "Δυσάρεστες λέξεις",
        "Neutral words": "Ουδέτερες λέξεις",
        "The mean of the four words of a group, with at least three of them rated.": "Ο μέσος όρος των τεσσάρων λέξεων μιας ομάδας, εφόσον αξιολογήθηκαν τουλάχιστον τρεις.",
        "Which words appeared most often with each name?": "Ποιες λέξεις εμφανίζονταν τις περισσότερες φορές με κάθε όνομα;",
        "Your answer": "Η απάντησή σου",
        "pleasant": "ευχάριστες",
        "unpleasant": "δυσάρεστες",
        "neutral": "ουδέτερο",
        "don't know": "δεν ξέρω",
        "no answer in time": "εκτός χρόνου",
        "not counted (interruption)": "δεν μετρά (διακοπή)",
        "No rating in time: ": "Χωρίς έγκαιρη αξιολόγηση: ",
        " of 12 names, ": " από 12 ονόματα, ",
        " of 12 words; questions without an answer in time: ": " από 12 λέξεις. Ερωτήσεις χωρίς έγκαιρη απάντηση: ",
        " of 6.": " από 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "Θετική διαφορά σημαίνει ότι η αξιολόγησή σου ανέβηκε περισσότερο για τα ονόματα που εμφανίζονταν με ευχάριστες λέξεις από ό,τι για όσα εμφανίζονταν με δυσάρεστες. Με δύο ονόματα ανά ομάδα, το αποτέλεσμα ενός ατόμου μπορεί να έχει μεγάλες διακυμάνσεις. Περισσότερα δείχνει η σύγκριση με την τάξη. Από αυτή τη σύντομη δοκιμασία δεν μπορεί να κριθεί κανένα μεμονωμένο άτομο."
    })
} satisfies TaskRuntimeCopyEntry
