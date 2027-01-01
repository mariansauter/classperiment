import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "Ανάκληση και εκτίμηση",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "Πρώτα θα θυμηθείς μερικές καθημερινές καταστάσεις και μετά θα απαντήσεις σε δύο σύντομες ερωτήσεις. Γράψε μόνο σύντομες λέξεις-κλειδιά, χωρίς ονόματα και εμπιστευτικές λεπτομέρειες. Οι σημειώσεις σου δεν εμφανίζονται στην τάξη.",
        "Afterwards, answer according to your impression at this moment. ": "Μετά απάντησε με βάση την εντύπωση που έχεις εκείνη τη στιγμή. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "Η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "The explanation and your result appear right after the task.": "Η εξήγηση και το αποτέλεσμά σου εμφανίζονται αμέσως μετά τη δοκιμασία."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "Πρόοδος",
        "Remember": "Ανάκληση",
        "Judge": "Εκτίμηση",
        "Finish": "Τέλος",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "Έναρξη ανάκλησης",
        "Continue to judging": "Συνέχεια στην εκτίμηση",
        "I can't think of anything else right now – continue": "Δεν θυμάμαι κάτι άλλο αυτή τη στιγμή – συνέχεια",
        "Save answer": "Αποθήκευση απάντησης",
        "Skip question": "Παράλειψη ερώτησης",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "Δευτερόλεπτα που απομένουν",
        "seconds left": "δευτερόλεπτα απομένουν",
        "Time is up.": "Ο χρόνος τελείωσε.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "Κατάσταση",
        "Available once every field holds at least three characters, or when the time is up.": "Ενεργοποιείται μόλις κάθε πεδίο έχει τουλάχιστον τρεις χαρακτήρες ή μόλις τελειώσει ο χρόνος.",
        "Choose a value first, then save it.": "Διάλεξε πρώτα μια τιμή και μετά αποθήκευσέ την.",
        "Your answers are saved.": "Οι απαντήσεις σου αποθηκεύτηκαν.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "Οι λέξεις-κλειδιά είναι μόνο για σένα. Για την ανάλυση διατηρούνται το πλήθος τους, ο χρόνος που χρειάστηκες και οι απαντήσεις σου στις δύο κλίμακες."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "Ευρετική της διαθεσιμότητας: ευκολία ανάκλησης",
        "Situations requested": "Καταστάσεις που ζητήθηκαν",
        "Keywords entered": "Λέξεις-κλειδιά που έγραψες",
        "fields with at least 3 characters": "πεδία με τουλάχιστον 3 χαρακτήρες",
        "Your self-rating": "Η αυτοαξιολόγησή σου",
        "Ease of recall": "Ευκολία ανάκλησης",
        "Skipped": "Παραλείφθηκε",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "Αυτή είναι η εκτίμηση που έκανες τώρα. Η δοκιμασία δεν είναι τεστ προσωπικότητας.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "Σε αυτή τη συσκευή η ανάκληση είχε ήδη ξεκινήσει μία φορά στην ίδια συνεδρία. Μια τέτοια συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης."
    })
} satisfies TaskRuntimeCopyEntry
