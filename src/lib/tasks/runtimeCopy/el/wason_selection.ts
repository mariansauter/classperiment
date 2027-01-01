import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "Τέσσερις κάρτες, ένας κανόνας",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "Δύο φορές θα δεις τέσσερις κάρτες και έναν κανόνα. Κάθε φορά σκέψου ποιες κάρτες θα έπρεπε να γυρίσεις για να ελέγξεις τον κανόνα και επίλεξε ακριβώς αυτές. Δεν υπάρχει όριο χρόνου. Δούλεψε ατομικά, χωρίς αναζήτηση στο διαδίκτυο, και συζήτησέ το με άλλους μόνο μετά την εξήγηση στην τάξη. Μείνε σε αυτή τη σελίδα μέχρι να τελειώσεις. Στο τέλος ακολουθεί μια σύντομη ερώτηση.",
        "How to answer": "Πώς απαντάς",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "Πάτησε τις κάρτες που θέλεις να επιλέξεις και μετά αποθήκευσε την επιλογή σου. Πριν από την αποθήκευση μπορείς να ακυρώσεις την επιλογή μιας κάρτας.",
        "Problems: 2 and one short question": "Προβλήματα: 2 και μία σύντομη ερώτηση"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "Δύο κανόνες, τέσσερις κάρτες ο καθένας",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "Πρόβλημα 1 από 2",
        "Problem 2 of 2": "Πρόβλημα 2 από 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "Πάτησε μια κάρτα για να την επιλέξεις. Πάτησέ την ξανά για να ακυρώσεις την επιλογή.",
        "No card selected yet.": "Δεν έχεις επιλέξει ακόμη κάρτα.",
        "selected": "επιλεγμένη",
        "Save selection": "Αποθήκευση επιλογής",
        "Skip this question": "Παράλειψη αυτής της ερώτησης",
        "One last question": "Μια τελευταία ερώτηση",
        "Save answer": "Αποθήκευση απάντησης",
        "Your answers have been saved.": "Οι απαντήσεις σου αποθηκεύτηκαν."
    }, {
        "Selected: ": "Έχεις επιλέξει: ",
        "Card: ": "Κάρτα: ",
        "Card ": "Κάρτα "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "Κανόνας των γραμμάτων",
        "Drinks rule": "Κανόνας των ποτών",
        "Problem 1: letter rule": "Πρόβλημα 1: κανόνας των γραμμάτων",
        "Problem 2: drinks rule": "Πρόβλημα 2: κανόνας των ποτών",
        "Must be turned over": "Πρέπει να γυριστεί",
        "if there is an odd number on the back, the rule is broken.": "αν στην πίσω πλευρά υπάρχει μονός αριθμός, ο κανόνας παραβιάζεται.",
        "Not needed": "Δεν χρειάζεται",
        "the rule says nothing about cards with a consonant.": "ο κανόνας δεν λέει τίποτα για κάρτες με σύμφωνο.",
        "even a consonant behind the 4 does not break the rule.": "ακόμη και ένα σύμφωνο πίσω από το 4 δεν παραβιάζει τον κανόνα.",
        "if there is a vowel on the back, the rule is broken.": "αν στην πίσω πλευρά υπάρχει φωνήεν, ο κανόνας παραβιάζεται.",
        "if the person is under 18, the rule is broken.": "αν το άτομο είναι κάτω των 18 ετών, ο κανόνας παραβιάζεται.",
        "someone who is not drinking beer cannot break this rule.": "ένα άτομο που δεν πίνει μπίρα δεν μπορεί να παραβιάσει αυτόν τον κανόνα.",
        "at 25 the person never breaks the rule, whatever they drink.": "στα 25 το άτομο δεν παραβιάζει ποτέ τον κανόνα, ό,τι και αν πίνει.",
        "if the person is drinking beer, the rule is broken.": "αν το άτομο πίνει μπίρα, ο κανόνας παραβιάζεται.",
        "Wason selection task": "Δοκιμασία επιλογής Wason",
        "You chose it.": "Την επέλεξες.",
        "You did not choose it.": "Δεν την επέλεξες.",
        "Matches the solution: yes": "Συμφωνεί με τη λύση: ναι",
        "Matches the solution: no": "Συμφωνεί με τη λύση: όχι",
        "You skipped this question.": "Παρέλειψες αυτή την ερώτηση.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "Αυτή η απάντηση δεν μετρά στα αποτελέσματα της τάξης, επειδή κατά τη διάρκεια του προβλήματος η σελίδα έμεινε για αρκετή ώρα στο παρασκήνιο ή η οθόνη ήταν κλειδωμένη.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "Αυτή η απάντηση δεν μετρά στα αποτελέσματα της τάξης, επειδή κατά τη διάρκεια του προβλήματος 1 η σελίδα έμεινε για αρκετή ώρα στο παρασκήνιο ή η οθόνη ήταν κλειδωμένη.",
        "Your answer on prior knowledge: ": "Αν γνώριζες ήδη τέτοια προβλήματα: ",
        "Yes": "Ναι",
        "No": "Όχι",
        "Not sure": "Δεν ξέρω",
        "skipped": "χωρίς απάντηση",
        "Which cards can break the rule?": "Ποιες κάρτες μπορούν να παραβιάσουν τον κανόνα;",
        "Show solution": "Εμφάνιση λύσης",
        "Hide solution": "Απόκρυψη λύσης",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "Οι δύο κανόνες έχουν την ίδια μορφή «αν… τότε»: αν p, τότε q. Έναν τέτοιο κανόνα τον παραβιάζει μόνο μια κάρτα με p στη μία πλευρά και όχι-q στην άλλη. Ο κανόνας των ποτών εκφράζει επιπλέον μια υποχρέωση: εκεί ψάχνει κανείς ποιος παραβιάζει τον κανόνα."
    }, {
        "Card: ": "Κάρτα: ",
        "Card ": "Κάρτα ",
        "Your selection: ": "Η επιλογή σου: ",
        " · Needed: ": " · Απαραίτητες: "
    })
} satisfies TaskRuntimeCopyEntry
