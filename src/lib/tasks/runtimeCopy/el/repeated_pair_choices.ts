import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "Επαναλαμβανόμενες επιλογές ανά ζεύγη",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "Πρώτα υπάρχει μία ερώτηση για τις πιθανότητες κέρδους. Μετά διάλεξε μία από τις δύο προσφορές, «Εξίσου ελκυστικές και οι δύο» ή «Παράλειψη απόφασης», και πάτησε «Αποθήκευση απόφασης». Δεν υπάρχει όριο χρόνου ούτε ανατροφοδότηση, και δεν μπορείς να γυρίσεις σε προηγούμενη απόφαση. Ανάμεσα στις τέσσερις ενότητες μπορείς να κάνεις ένα σύντομο διάλειμμα.",
        "One question, then 40 decisions in four sections of ten": "Μία ερώτηση και μετά 40 αποφάσεις, σε τέσσερις ενότητες των δέκα",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "Θα συγκρίνεις πολλές φορές δύο υποθετικές προσφορές. Κάθε προσφορά μπορεί να δώσει μία φορά ένα χρηματικό ποσό, διαφορετικά δίνει 0 €. Δεν πληρώνονται χρήματα. Σε κάθε σύγκριση αποφάσισε από την αρχή ποια προσφορά θα προτιμούσες, ή διάλεξε «Εξίσου ελκυστικές και οι δύο». Οι προσφορές μπορεί να εμφανιστούν ξανά. Τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "Δύο προσφορές ανά σύγκριση",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "Πριν από τις αποφάσεις: μία ερώτηση",
        "Save answer": "Αποθήκευση απάντησης",
        "Skip this question": "Παράλειψη ερώτησης",
        // the specification's answers and button
        "Both equally attractive": "Εξίσου ελκυστικές και οι δύο",
        "Skip this decision": "Παράλειψη απόφασης",
        "Save decision": "Αποθήκευση απόφασης",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "Απόφαση ",
        " of 40": " από 40",
        "Section ": "Ενότητα ",
        " of 4": " από 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " από 4: ολοκληρώθηκε. Μπορείς να κάνεις εδώ ένα σύντομο διάλειμμα. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        "Your decisions are saved.": "Οι αποφάσεις σου αποθηκεύτηκαν.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "Ευχαριστούμε. Η δοκιμασία τελειώνει εδώ και δεν θα αναλυθεί καμία απόφαση."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "Μη μεταβατικότητα: επαναλαμβανόμενες επιλογές ανά ζεύγη (κατά Tversky, 1969)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Η νέα συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "The question about chances was not solved in this run, so it ended without decisions.": "Η ερώτηση για τις πιθανότητες κέρδους δεν απαντήθηκε σωστά, γι’ αυτό η δοκιμασία τελείωσε χωρίς αποφάσεις.",
        "Decisions": "Αποφάσεις",
        "of 40 · equally attractive: ": "από 40 · εξίσου ελκυστικές: ",
        " · skipped: ": " · παραλείφθηκαν: ",
        " · equally attractive: ": " · εξίσου ελκυστικές: ",
        "Pair directions": "Κατευθύνσεις ζευγών",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "από 10 ζεύγη, με τουλάχιστον 3 από τις 4 απαντήσεις υπέρ της ίδιας προσφοράς",
        "Checked triads": "Τριάδες που ελέγχθηκαν",
        "of 10, all three directions determined": "από 10, με καθορισμένες και τις τρεις κατευθύνσεις",
        "Observed cycles": "Κύκλοι που βρέθηκαν",
        "in ": "σε ",
        " checked triads": " τριάδες που ελέγχθηκαν",
        " checked triad": " τριάδα που ελέγχθηκε",
        // no checked triad: no statement about cycles
        "no triad checked": "δεν ελέγχθηκε καμία τριάδα",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "Εδώ δεν μπορούσε να ελεγχθεί καμία τριάδα, γιατί σε καμία δεν είναι καθορισμένες και οι τρεις κατευθύνσεις. Επομένως δεν προκύπτει κανένα συμπέρασμα για κύκλους.",
        "Directed cycles in your answers:": "Κατευθυνόμενοι κύκλοι στις απαντήσεις σου:",
        // "L1 over L2": the terms' "A vor B"
        " over ": " έναντι ",
        "No directed cycle in the checked triads of this run.": "Κανένας κατευθυνόμενος κύκλος στις τριάδες που ελέγχθηκαν.",
        "Your answers per pair": "Οι απαντήσεις σου ανά ζεύγος",
        "Pair": "Ζεύγος",
        "Your four answers": "Οι τέσσερις απαντήσεις σου",
        "Direction": "Κατεύθυνση",
        "undetermined": "ακαθόριστη",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "Κατεύθυνση ζεύγους",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "Ένα ζεύγος έχει κατεύθυνση όταν σε τουλάχιστον τρεις από τις τέσσερις απαντήσεις σου διάλεξες την ίδια προσφορά. Διαφορετικά η κατεύθυνση μένει ακαθόριστη. Τέσσερις απαντήσεις δεν αποδεικνύουν σταθερή προτίμηση.",
        "Triad": "Τριάδα",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "Τρεις από τις πέντε προσφορές με τα τρία ζεύγη τους. Μια τριάδα ελέγχεται μόνο όταν έχουν κατεύθυνση και τα τρία ζεύγη.",
        "Directed cycle": "Κατευθυνόμενος κύκλος",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "Οι τρεις κατευθύνσεις μιας τριάδας σχηματίζουν κλειστό κύκλο: A έναντι B, B έναντι C και C έναντι A. Τέτοιο μοτίβο μπορεί να προκύψει και από τυχαίες διακυμάνσεις ή από αδιαφορία.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "Τα μοτίβα αυτά περιγράφουν μόνο αυτή τη συμμετοχή σου. Δεν είναι ούτε βαθμολογία ούτε διάγνωση.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "Όταν οι αποφάσεις επαναλαμβάνονται, μπορεί να προκύψουν κατευθυνόμενοι κύκλοι. Τέτοια μοτίβα μπορεί να οφείλονται και σε τυχαίες διακυμάνσεις, σε αδιαφορία ή σε αλλαγές στη στάθμιση των πλεονεκτημάτων. Αυτή η σύντομη δοκιμασία περιγράφει μοτίβα επιλογών. Δεν αποδεικνύει σταθερή μη μεταβατικότητα σε κανένα άτομο."
    })
} satisfies TaskRuntimeCopyEntry
