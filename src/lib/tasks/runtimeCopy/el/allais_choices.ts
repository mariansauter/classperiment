import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "Δύο επιλογές",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "Θα συγκρίνεις δύο φορές δύο υποθετικές χρηματικές προσφορές. Φαντάσου ότι μία ακριβώς από τις προσφορές θα κληρωνόταν μία φορά για σένα. Δεν υπάρχει κόστος συμμετοχής ούτε απώλεια χρημάτων. Στην πραγματικότητα, σε αυτή τη δοκιμασία δεν πληρώνονται χρήματα. Διάλεξε κάθε φορά την προσφορά που θα προτιμούσες. Μπορείς επίσης να απαντήσεις ότι και οι δύο είναι εξίσου ελκυστικές. Η εξήγηση και τα αποτελέσματα της τάξης εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "How to respond": "Πώς απαντάς",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "Πρώτα μια σύντομη ερώτηση για τις πιθανότητες κέρδους και μετά δύο αποφάσεις. Διάλεξε μια προσφορά ή μία από τις δύο άλλες απαντήσεις και μετά αποθήκευσε.",
        "Total decisions: 2": "Σύνολο αποφάσεων: 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "Προσφορά",
        "One question, then two decisions": "Μία ερώτηση και μετά δύο αποφάσεις",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "Πριν από τις αποφάσεις: μία ερώτηση",
        "Confirm answer": "Επιβεβαίωση απάντησης",
        "Skip the question": "Παράλειψη ερώτησης",
        "Thank you. This run ends here; no decisions will be evaluated.": "Ευχαριστούμε. Η δοκιμασία τελειώνει εδώ και δεν θα αναλυθεί καμία απόφαση.",
        "Decision 1 of 2": "Απόφαση 1 από 2",
        "Decision 2 of 2": "Απόφαση 2 από 2",
        "Offer A": "Προσφορά A",
        "Offer B": "Προσφορά B",
        "Offer C": "Προσφορά C",
        "Offer D": "Προσφορά D",
        "Skip this decision": "Παράλειψη απόφασης",
        "Save decision": "Αποθήκευση απόφασης",
        "Your decisions are saved.": "Οι αποφάσεις σου αποθηκεύτηκαν.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "Όλα τα στοιχεία αφορούν μία και μόνη κλήρωση."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "Προσφορά A",
        "Offer B": "Προσφορά B",
        "Offer C": "Προσφορά C",
        "Offer D": "Προσφορά D",
        "Allais paradox: two lottery choices": "Παράδοξο Allais: δύο επιλογές μεταξύ λαχείων",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "Η δοκιμασία τελείωσε μετά την ερώτηση που προηγείται των αποφάσεων, και δεν καταγράφηκε καμία απόφαση. Ακολουθεί η εξήγηση για τις δύο αποφάσεις.",
        "Your two choices": "Οι δύο επιλογές σου",
        "Decision between A and B": "Απόφαση μεταξύ A και B",
        "Decision between C and D": "Απόφαση μεταξύ C και D",
        "Both equally attractive": "Εξίσου ελκυστικές και οι δύο",
        "You skipped this decision": "Παρέλειψες αυτή την απόφαση",
        "Your combination": "Ο συνδυασμός σου",
        "A and C": "A και C",
        "A and D": "A και D",
        "A and both equally attractive (C or D)": "A και εξίσου ελκυστικές (C ή D)",
        "A and skipped (C or D)": "A και παράλειψη (C ή D)",
        "B and C": "B και C",
        "B and D": "B και D",
        "B and both equally attractive (C or D)": "B και εξίσου ελκυστικές (C ή D)",
        "B and skipped (C or D)": "B και παράλειψη (C ή D)",
        "both equally attractive (A or B) and C": "εξίσου ελκυστικές (A ή B) και C",
        "both equally attractive (A or B) and D": "εξίσου ελκυστικές (A ή B) και D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "εξίσου ελκυστικές (A ή B) και εξίσου ελκυστικές (C ή D)",
        "both equally attractive (A or B) and skipped (C or D)": "εξίσου ελκυστικές (A ή B) και παράλειψη (C ή D)",
        "skipped (A or B) and C": "παράλειψη (A ή B) και C",
        "skipped (A or B) and D": "παράλειψη (A ή B) και D",
        "skipped (A or B) and both equally attractive (C or D)": "παράλειψη (A ή B) και εξίσου ελκυστικές (C ή D)",
        "skipped (A or B) and skipped (C or D)": "παράλειψη (A ή B) και παράλειψη (C ή D)",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "Εδώ δεν υπάρχει σωστή ή λάθος απάντηση. Δύο απαντήσεις δεν λένε τίποτα γενικό για το πόσο λογικά σκέφτεται ένα άτομο.",
        "Resolution: the same 100 cases": "Εξήγηση: οι ίδιες 100 περιπτώσεις",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "Φαντάσου τις 100 εξίσου πιθανές περιπτώσεις κάθε προσφοράς αριθμημένες από το 1 έως το 100. Κάθε στήλη δείχνει τι πληρώνει μια προσφορά σε αυτές τις περιπτώσεις.",
        "Choice between A and B": "Επιλογή μεταξύ A και B",
        "Choice between C and D": "Επιλογή μεταξύ C και D",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "Οι περιπτώσεις 1–89 δίνουν 1.000.000 € στις προσφορές A και B και 0 € στις C και D.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "Οι περιπτώσεις 90–99 δίνουν 1.000.000 € στις προσφορές A και C και 5.000.000 € στις B και D.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "Η περίπτωση 100 δίνει 1.000.000 € στις προσφορές A και C και 0 € στις B και D.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "Έτσι φαίνεται η κοινή αλλαγή: η επιλογή μεταξύ C και D προκύπτει από την επιλογή μεταξύ A και B, αν στις ίδιες περιπτώσεις 1–89 το ποσό αλλάξει και στις δύο προσφορές από 1.000.000 € σε 0 €. Στις περιπτώσεις 90–100 η A είναι ίδια με τη C και η B ίδια με τη D.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "Όταν οι προτιμήσεις είναι σαφείς, το κλασικό μοτίβο A και D, όπως και η αντίστροφη αλλαγή B και C, αντιστρέφει τη σειρά προτίμησης ύστερα από την ίδια κοινή αλλαγή. Το αξίωμα της ανεξαρτησίας στη θεωρία της αναμενόμενης χρησιμότητας αποκλείει ακριβώς αυτό.",
        "Show the expected money values": "Εμφάνιση των αναμενόμενων χρηματικών αξιών",
        "Hide the expected money values": "Απόκρυψη των αναμενόμενων χρηματικών αξιών",
        "Expected money values": "Αναμενόμενες χρηματικές αξίες",
        "The expected money value weights every amount by its chance and adds the results.": "Για την αναμενόμενη χρηματική αξία, κάθε ποσό πολλαπλασιάζεται με την πιθανότητά του και τα γινόμενα προστίθενται.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "Για παράδειγμα η B: 0,89 × 1.000.000 € + 0,10 × 5.000.000 € + 0,01 × 0 € = 1.390.000 €.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "Αν μια προσφορά έχει μεγαλύτερη αναμενόμενη χρηματική αξία, αυτό δεν σημαίνει ότι είναι η σωστή επιλογή και ότι πρέπει να τη διαλέξει κάθε άτομο. Η θεωρία της αναμενόμενης χρησιμότητας σταθμίζει τη χρησιμότητα των ποσών. Αν η συνάρτηση χρησιμότητας είναι καμπύλη, η προτίμηση για το σίγουρο 1.000.000 € μπορεί να συμφωνεί με τη θεωρία.",
        "Cases 1–89": "Περιπτώσεις 1–89",
        "Cases 90–99": "Περιπτώσεις 90–99",
        "Case 100": "Περίπτωση 100"
    })
} satisfies TaskRuntimeCopyEntry
