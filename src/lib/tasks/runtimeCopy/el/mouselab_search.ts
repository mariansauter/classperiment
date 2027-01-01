import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "Επιλογή δωματίου",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "Φαντάσου ότι ψάχνεις δωμάτιο σε διαμέρισμα με συγκατοίκους. Σε λίγο θα πάρεις τέσσερις αποφάσεις ανάμεσα σε δωμάτια. Κάθε δωμάτιο έχει τέσσερα χαρακτηριστικά: μηνιαίο ενοίκιο σε € (μαζί με τους λογαριασμούς), χρόνο μετακίνησης μέχρι το πανεπιστήμιο σε λεπτά, μέγεθος του δωματίου σε m² και φως από 1 (σκοτεινό) έως 5 (πολύ φωτεινό). Τα χαρακτηριστικά είναι καλυμμένα. Πάτησε ένα πεδίο για να το ανοίξεις. Μένει ανοιχτό μέχρι να ανοίξεις άλλο πεδίο. Δες όσα χαρακτηριστικά θέλεις, πολλά ή λίγα, και μετά επίλεξε το δωμάτιο που θα έπαιρνες. Δεν υπάρχει σωστή ή λάθος επιλογή ούτε όριο χρόνου. Τα δωμάτια και τα ποσά είναι επινοημένα.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "Πάτησε ένα γκρίζο πεδίο για να δεις το χαρακτηριστικό. Αν το πατήσεις ξανά, κλείνει. Μετά επίλεξε από κάτω το γράμμα του δωματίου και πάτησε «Αποθήκευση επιλογής». Με πληκτρολόγιο: με το Tab μπαίνεις στο πλέγμα, με τα πλήκτρα βέλους αλλάζεις πεδίο και με το πλήκτρο Enter ή το πλήκτρο διαστήματος ανοίγεις ένα πεδίο.",
        "How to respond": "Πώς απαντάς",
        "One practice round, then four decisions": "Μία εξάσκηση, μετά τέσσερις αποφάσεις"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "Πρώτα γίνεται εξάσκηση με δύο καφέ.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        "Practice": "Εξάσκηση",
        "Tap or click a grey field to see the detail.": "Πάτησε ένα γκρίζο πεδίο για να δεις το χαρακτηριστικό.",
        "In practice: first open a field, then choose and save.": "Στην εξάσκηση: πρώτα άνοιξε ένα πεδίο, μετά επίλεξε και αποθήκευσε.",
        "Save choice": "Αποθήκευση επιλογής",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "Η εξάσκηση ολοκληρώθηκε. Ακολουθούν τέσσερις αποφάσεις ανάμεσα σε δωμάτια σε διαμέρισμα με συγκατοίκους. Τα πεδία λειτουργούν όπως στην εξάσκηση.",
        "Start the decisions": "Έναρξη των αποφάσεων",
        "Decision 1 of 4": "Απόφαση 1 από 4",
        "Decision 2 of 4": "Απόφαση 2 από 4",
        "Decision 3 of 4": "Απόφαση 3 από 4",
        "Decision 4 of 4": "Απόφαση 4 από 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Πλέγμα με 2 δωμάτια και τέσσερα χαρακτηριστικά. Με τα πλήκτρα βέλους αλλάζεις πεδίο, με το πλήκτρο Enter ή το πλήκτρο διαστήματος το ανοίγεις.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Πλέγμα με 5 δωμάτια και τέσσερα χαρακτηριστικά. Με τα πλήκτρα βέλους αλλάζεις πεδίο, με το πλήκτρο Enter ή το πλήκτρο διαστήματος το ανοίγεις.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "Πλέγμα με δύο καφέ και δύο χαρακτηριστικά. Με τα πλήκτρα βέλους αλλάζεις πεδίο, με το πλήκτρο Enter ή το πλήκτρο διαστήματος το ανοίγεις.",
        "Done – thank you! Your choices have been saved.": "Τελείωσες. Ευχαριστούμε! Οι επιλογές σου αποθηκεύτηκαν.",
        "End task": "Τερματισμός δοκιμασίας",
        "End the task? Your choices so far will then not count towards the class result.": "Τερματισμός της δοκιμασίας; Οι μέχρι τώρα επιλογές σου δεν θα μετρήσουν στο αποτέλεσμα της τάξης.",
        "Keep going": "Συνέχεια",
        "End": "Τερματισμός"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "Αναζήτηση πληροφοριών (Mouselab)",
        "You skipped the task; there are no values.": "Παρέλειψες τη δοκιμασία, επομένως δεν υπάρχουν τιμές.",
        "Fields opened with 2 rooms": "Ανοιγμένα πεδία με 2 δωμάτια",
        "Fields opened with 5 rooms": "Ανοιγμένα πεδία με 5 δωμάτια",
        "Difference 5 − 2 rooms": "Διαφορά 5 − 2 δωμάτια",
        "Search index with 2 rooms": "Δείκτης αναζήτησης με 2 δωμάτια",
        "Search index with 5 rooms": "Δείκτης αναζήτησης με 5 δωμάτια",
        "Openings in total": "Σύνολο ανοιγμάτων",
        "points": "ποσ. μονάδες",
        "Your search in your first decision with five rooms": "Η αναζήτησή σου στην πρώτη απόφαση με πέντε δωμάτια",
        "Chosen: room A": "Επιλογή: δωμάτιο A",
        "Chosen: room B": "Επιλογή: δωμάτιο B",
        "Chosen: room C": "Επιλογή: δωμάτιο C",
        "Chosen: room D": "Επιλογή: δωμάτιο D",
        "Chosen: room E": "Επιλογή: δωμάτιο E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "Οι αριθμοί δείχνουν με ποια σειρά άνοιξες τα πεδία για πρώτη φορά. Τα γκρίζα πεδία δεν τα άνοιξες.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "Σε τουλάχιστον μία απόφαση επέλεξες χωρίς να ανοίξεις κανένα πεδίο. Γι’ αυτό οι τιμές σου δεν μετρούν στην κύρια τιμή της τάξης. Οι αποφάσεις σου εμφανίζονται μόνο στον πίνακα για την έκταση της αναζήτησης.",
        "You ended the task early. Your values do not count towards the class result.": "Τερμάτισες τη δοκιμασία πριν από το τέλος. Οι τιμές σου δεν μετρούν στο αποτέλεσμα της τάξης.",
        "This was a repeat on the same device; it does not count towards the class result.": "Αυτή ήταν επανάληψη στην ίδια συσκευή και δεν μετρά στο αποτέλεσμα της τάξης.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "Για κάθε απόφαση αποθηκεύτηκαν τα εξής: ποια πεδία άνοιξες, με ποια σειρά, για πόση ώρα και με ποιο μέσο (ποντίκι, δάχτυλο, γραφίδα ή πληκτρολόγιο), πόσο διήρκεσε η απόφαση, αν η σελίδα ήταν κρυμμένη στο μεταξύ και ποιο δωμάτιο επέλεξες. Από την εξάσκηση αποθηκεύτηκε μόνο ο αριθμός των ανοιγμάτων. Τα δωμάτια ήταν επινοημένα και δεν υπήρχε σωστή επιλογή.",
        "Board S1 (5 rooms)": "Πίνακας S1 (5 δωμάτια)",
        "Board S2 (5 rooms)": "Πίνακας S2 (5 δωμάτια)",
        "Board L1 (5 rooms)": "Πίνακας L1 (5 δωμάτια)",
        "Board L2 (5 rooms)": "Πίνακας L2 (5 δωμάτια)",
        "Room 1": "Δωμάτιο 1",
        "Room 2": "Δωμάτιο 2",
        "Room 3": "Δωμάτιο 3",
        "Room 4": "Δωμάτιο 4",
        "Room 5": "Δωμάτιο 5",
        "chosen": "επιλέχθηκε",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "Ποσοστό των ατόμων που άνοιξαν το πεδίο τουλάχιστον μία φορά. Οι θέσεις ήταν ανακατεμένες για κάθε άτομο.",
        "No data yet.": "Δεν υπάρχουν ακόμη δεδομένα."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "τυχαία σειρά: "
    })
} satisfies TaskRuntimeCopyEntry
