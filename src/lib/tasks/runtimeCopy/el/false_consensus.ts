import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "Επιλογή και εκτίμηση",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "Θα απαντήσεις σε τέσσερις σύντομες ερωτήσεις για τις προτιμήσεις σου. Διάλεξε κάθε φορά αυτό που σου ταιριάζει περισσότερο αυτή τη στιγμή. Μετά θα εκτιμήσεις πόσα από τα άτομα που κάνουν σήμερα αυτή τη δοκιμασία στην τάξη σου θα διαλέξουν την επιλογή A. Υπολόγισε και τον εαυτό σου.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "Μη συζητήσεις ακόμη τις απαντήσεις σου με άλλους. Μπορείς να παραλείψεις μια ερώτηση. ",
        "The explanation and the results are shown after the shared reveal.": "Η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "The explanation appears right after the last question.": "Η εξήγηση εμφανίζεται αμέσως μετά την τελευταία ερώτηση.",
        "How to respond": "Πώς απαντάς",
        "Choose A or B, then type a percentage": "Διάλεξε A ή B και μετά πληκτρολόγησε ένα ποσοστό",
        "Total questions: 4": "Σύνολο ερωτήσεων: 4"
    }),
    runner: section({
        "Question 1 of 4": "Ερώτηση 1 από 4",
        "A short question about your preferences": "Μια σύντομη ερώτηση για τις προτιμήσεις σου",
        "Option A": "Επιλογή A",
        "Option B": "Επιλογή B",
        "Then your estimate in percent": "Μετά η εκτίμησή σου ως ποσοστό",
        "Your answers so far are saved. The task continues with the next open question.": "Οι μέχρι τώρα απαντήσεις σου αποθηκεύτηκαν. Η δοκιμασία συνεχίζεται με την επόμενη ερώτηση που δεν έχει απαντηθεί.",
        "Continue to the estimate": "Συνέχεια στην εκτίμηση",
        "Skip question": "Παράλειψη ερώτησης",
        "Your choice": "Η επιλογή σου",
        "0 % = nobody; 100 % = everybody": "0% = κανένα άτομο, 100% = όλα τα άτομα",
        "Please enter a whole number from 0 to 100.": "Πληκτρολόγησε έναν ακέραιο αριθμό από το 0 έως το 100.",
        "Save estimate": "Αποθήκευση εκτίμησης",
        "Your answers are saved.": "Οι απαντήσεις σου αποθηκεύτηκαν."
    }, {
        "Question ": "Ερώτηση ",
        " of 4": " από 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "Ψευδής συναίνεση: υποτιθέμενη ομοιότητα",
        "Your four answers": "Οι τέσσερις απαντήσεις σου",
        "Your choice": "Η επιλογή σου",
        "skipped": "παραλείφθηκε",
        "not answered": "δεν απαντήθηκε",
        "Your estimate for option A": "Η εκτίμησή σου για την επιλογή A",
        "No complete pair: this question is not in the comparison.": "Το ζεύγος δεν είναι πλήρες: η ερώτηση αυτή δεν περιλαμβάνεται στη σύγκριση.",
        "More people are needed to compare the choice groups.": "Για τη σύγκριση των ομάδων επιλογής χρειάζονται περισσότερα άτομα.",
        "Explanation": "Εξήγηση"
    })
} satisfies TaskRuntimeCopyEntry
