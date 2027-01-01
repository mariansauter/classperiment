import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "Τέσσερις σύντομες ερωτήσεις κρίσης",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "Διαβάζεις τέσσερις σύντομες επινοημένες περιπτώσεις. Σε δύο από αυτές συγκρίνεις προτάσεις και στις άλλες δύο δίνεις μια πιθανότητα σε ποσοστό. Χρησιμοποίησε μόνο τις πληροφορίες του κάθε κειμένου και απάντησε χωρίς να μιλήσεις με άλλα άτομα.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "Διάβασε τις προτάσεις κυριολεκτικά: αν μια πρόταση δεν αναφέρει κάποιο επιπλέον χαρακτηριστικό, αυτό μένει ανοιχτό. Δεν υπάρχει όριο χρόνου. Μπορείς να παραλείψεις όποια περίπτωση θέλεις. Η εξήγηση θα ακολουθήσει στην τάξη.",
        "How to respond": "Πώς απαντάς",
        "Choose a statement or type a percentage": "Επίλεξε μια πρόταση ή πληκτρολόγησε ένα ποσοστό",
        "Total cases: 4": "Σύνολο περιπτώσεων: 4"
    }),
    runner: section({
        "Case 1 of 2": "Περίπτωση 1 από 2",
        "Which statement is more probable?": "Ποια πρόταση είναι πιο πιθανή;",
        "Statement 1": "Πρόταση 1",
        "Statement 2": "Πρόταση 2",
        "Both equally probable": "Εξίσου πιθανές και οι δύο",
        "Then two probability questions": "Μετά δύο ερωτήσεις πιθανότητας",
        "Continue": "Συνέχεια",
        "Confirm answer": "Επιβεβαίωση απάντησης",
        "Confirm probability": "Επιβεβαίωση πιθανότητας",
        "Skip this case": "Παράλειψη αυτής της περίπτωσης",
        "Your answers are saved.": "Οι απαντήσεις σου αποθηκεύτηκαν.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "Τώρα ακολουθούν δύο ερωτήσεις πιθανότητας.",
        "Please enter a whole number from 0 to 100, or skip the case.": "Πληκτρολόγησε έναν ακέραιο αριθμό από 0 έως 100 ή παράλειψε την περίπτωση."
    }, {
        "Part 1 · Compare statements · Case ": "Μέρος 1 · Σύγκριση προτάσεων · Περίπτωση ",
        "Part 2 · Estimate probabilities · Case ": "Μέρος 2 · Εκτίμηση πιθανοτήτων · Περίπτωση ",
        " of 2": " από 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "Αντιπροσωπευτικότητα: σύζευξη και ποσοστά βάσης",
        "Part 1: comparing statements": "Μέρος 1: σύγκριση προτάσεων",
        "Part 2: estimating probabilities": "Μέρος 2: εκτίμηση πιθανοτήτων",
        "Your answer: ": "Η απάντησή σου: ",
        "skipped / not answered": "παραλείφθηκε / χωρίς απάντηση",
        "Your probability": "Η πιθανότητα που έδωσες",
        "Share given": "Ποσοστό στο κείμενο",
        "Deviation": "Απόκλιση",
        "matches the share given": "καμία: ίδιο ποσοστό με το κείμενο",
        "pts": "μον."
    })
} satisfies TaskRuntimeCopyEntry
