import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "Τέσσερις ερωτήσεις εκτίμησης",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "Απαντάς σε τέσσερις ερωτήσεις γνώσεων. Σε κάθε ερώτηση συγκρίνεις πρώτα έναν αριθμό που σου δίνεται με την τιμή που θεωρείς πιθανή. Μετά γράφεις τη δική σου εκτίμηση. Στρογγυλοποίησε σε ακέραιους αριθμούς.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "Κάνε τις εκτιμήσεις χωρίς να ψάξεις πουθενά, χωρίς αριθμομηχανή και χωρίς να μιλήσεις με άλλα άτομα. Δεν υπάρχει όριο χρόνου. Μπορείς να παραλείψεις όποια ερώτηση θέλεις. Οι αριθμοί που σου δίνονται και ο σκοπός της δοκιμασίας θα εξηγηθούν στην τάξη.",
        "How to respond": "Πώς απαντάς",
        "Compare, then type your estimate": "Σύγκρινε και μετά πληκτρολόγησε την εκτίμησή σου",
        "Total questions: 4": "Σύνολο ερωτήσεων: 4"
    }),
    runner: section({
        "Question 1 of 4": "Ερώτηση 1 από 4",
        "Smaller or larger than a given number?": "Μικρότερη ή μεγαλύτερη από έναν δεδομένο αριθμό;",
        "Then your own estimate as a whole number": "Μετά η δική σου εκτίμηση ως ακέραιος αριθμός",
        "Continue to the estimate": "Συνέχεια στην εκτίμηση",
        "Skip the comparison": "Παράλειψη της σύγκρισης",
        "Confirm estimate": "Επιβεβαίωση εκτίμησης",
        "Skip this estimate": "Παράλειψη αυτής της εκτίμησης",
        "Your answers are saved.": "Οι απαντήσεις σου αποθηκεύτηκαν.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "Μόνο ακέραιοι αριθμοί. Μπορείς να παραλείψεις την εκτίμηση.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "Πληκτρολόγησε έναν ακέραιο αριθμό από 1 έως 999999999, χωρίς τελείες στις χιλιάδες, ή παράλειψε την εκτίμηση."
    }, {
        "Question ": "Ερώτηση ",
        " of 4 · Comparison": " από 4 · Σύγκριση",
        " of 4 · Estimate": " από 4 · Εκτίμηση"
    }),
    summary: section({
        "Anchoring": "Αγκύρωση",
        "Your four estimates": "Οι τέσσερις εκτιμήσεις σου",
        "Your estimate": "Η εκτίμησή σου",
        "skipped / not answered": "παραλείφθηκε / χωρίς απάντηση",
        "Number you compared with": "Αριθμός σύγκρισης",
        "Reference value": "Τιμή αναφοράς",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "Οι τιμές αναφοράς δίνονται μόνο για προσανατολισμό. Η ακρίβεια και η επίδραση της αγκύρωσης είναι δύο διαφορετικά ερωτήματα."
    })
} satisfies TaskRuntimeCopyEntry
