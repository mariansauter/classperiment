import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "Σύγκριση γραμμάτων (Posner)",
        "Two letters appear side by side.": "Στην οθόνη εμφανίζονται δύο γράμματα, το ένα δίπλα στο άλλο.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "Έχουν το ίδιο όνομα; Δεν έχει σημασία αν είναι κεφαλαία ή πεζά: το A και το a έχουν το ίδιο όνομα.",
        "Examples": "Παραδείγματα",
        "Answer as quickly as you can while making as few errors as possible.": "Απάντησε όσο πιο γρήγορα μπορείς, με όσο το δυνατόν λιγότερα λάθη."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "Ίδιο",
        "Different": "Διαφορετικό",
        "Same name": "Ίδιο όνομα",
        "Same name → Same, whether upper or lower case.": "Ίδιο όνομα → Ίδιο, είτε με κεφαλαία είτε με πεζά."
    }),
    summary: section({
        "Name Cost": "Κόστος ονόματος",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa μείον AA",
        "Physical Identity (AA)": "Φυσική ταυτότητα (AA)",
        "Name Identity (Aa)": "Ταυτότητα ονόματος (Aa)",
        "Different Names (AB)": "Διαφορετικά ονόματα (AB)",
        "Accuracy:": "Ακρίβεια:",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "Στα περισσότερα ζεύγη Aa δόθηκε η απάντηση «Διαφορετικό». Το ζητούμενο είναι το όνομα: το A και το a έχουν το ίδιο όνομα."
    })
} satisfies TaskRuntimeCopyEntry
