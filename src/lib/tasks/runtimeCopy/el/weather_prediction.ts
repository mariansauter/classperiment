import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "Πρόβλεψη του καιρού από ενδείξεις",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "Σε κάθε οθόνη βλέπεις μερικές κάρτες. Πρόβλεψε αν θα ακολουθήσει ήλιος ή βροχή. Τις σχέσεις τις μαθαίνεις από την ανατροφοδότηση. Οι ίδιες κάρτες μπορεί να οδηγήσουν σε διαφορετικό καιρό. Προσπάθησε λοιπόν να βρεις την πρόβλεψη που είναι πιο πιθανή μακροπρόθεσμα. Μην κρατάς σημειώσεις.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "Το F αντιστοιχεί στην αριστερή απάντηση και το J στη δεξιά. Μπορείς επίσης να πατήσεις μια απάντηση στην οθόνη. Απάντησε ακόμη και όταν δεν ξέρεις με σιγουριά.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 δοκιμές εξάσκησης και μετά 112 προβλέψεις σε 4 μπλοκ, με διάλειμμα μετά από καθένα από τα τρία πρώτα"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "Ήλιος",
        "Rain": "Βροχή",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "Πρώτα τέσσερις δοκιμές εξάσκησης με μια κάρτα με αστέρι. Δεν μετρούν στο αποτέλεσμα.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "Το F αντιστοιχεί στην αριστερή απάντηση και το J στη δεξιά. Μπορείς επίσης να πατήσεις μια απάντηση στην οθόνη.",
        "Tap the answer Sun or Rain.": "Πάτησε την απάντηση «Ήλιος» ή «Βροχή».",
        // the specification's buttons
        "Start 4 practice trials": "Έναρξη 4 δοκιμών εξάσκησης",
        "Start 112 predictions": "Έναρξη 112 προβλέψεων",
        "Continue": "Συνέχεια",
        "End task": "Τερματισμός δοκιμασίας",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "Δοκιμή εξάσκησης ",
        " of 4": " από 4",
        "Prediction ": "Πρόβλεψη ",
        " of 112": " από 112",
        // the specification's feedback
        "Today: Sun": "Σήμερα: ήλιος",
        "Today: Rain": "Σήμερα: βροχή",
        "Your prediction was right": "Η πρόβλεψή σου ήταν σωστή",
        "It turned out differently today": "Σήμερα ο καιρός ήταν διαφορετικός",
        "No prediction made": "Δεν δόθηκε πρόβλεψη",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "Η εξάσκηση ολοκληρώθηκε. Τώρα ακολουθούν 112 προβλέψεις με τέσσερις άλλες κάρτες.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "Μετά από κάθε πρόβλεψη βλέπεις τον καιρό εκείνης της ημέρας. Μετά τις 28, 56 και 84 προβλέψεις γίνεται διάλειμμα.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "Διάλειμμα. Όταν θέλεις, πάτησε «Συνέχεια».",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "Η εξάσκηση σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή ένα άλλο παράθυρο ήταν στο προσκήνιο. Αυτή η δοκιμή εξάσκησης θα εμφανιστεί ξανά.",
        "Run interrupted": "Η δοκιμασία διακόπηκε",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "Στη διάρκεια μιας πρόβλεψης η σελίδα ήταν στο παρασκήνιο, ένα άλλο παράθυρο ήταν στο προσκήνιο ή άλλαξε το μέγεθος του παραθύρου ή η μεγέθυνση. Γι’ αυτό η δοκιμασία τελειώνει εδώ και οι απαντήσεις σου δεν περιλαμβάνονται στα αποτελέσματα της τάξης.",
        "The run will remain incomplete and will give no learning curve. End the task?": "Η δοκιμασία θα μείνει ημιτελής και δεν θα προκύψει καμπύλη μάθησης. Τερματισμός δοκιμασίας;",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "Πιθανοτική μάθηση κατηγοριών: πρόβλεψη του καιρού",
        "You ended the task early. This run gives no learning curve.": "Τερμάτισες τη δοκιμασία πριν από το τέλος. Δεν προκύπτει καμπύλη μάθησης.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "Η δοκιμασία διακόπηκε: στη διάρκεια μιας πρόβλεψης η σελίδα ήταν στο παρασκήνιο, ένα άλλο παράθυρο ήταν στο προσκήνιο ή άλλαξε το μέγεθος του παραθύρου ή η μεγέθυνση. Οι απαντήσεις σου δεν περιλαμβάνονται στα αποτελέσματα της τάξης. Οι τιμές αφορούν μόνο αυτή τη συμμετοχή σου.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή, άρα η μάθηση γίνεται για δεύτερη φορά. Η νέα συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        // the specification's figure title
        "Choice of the more frequent category": "Επιλογή της συχνότερης κατηγορίας",
        "Your choices of the more frequent category per block": "Πόσες φορές διάλεξες τη συχνότερη κατηγορία σε κάθε μπλοκ",
        "Block ": "Μπλοκ ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        " of ": " από ",
        "no value": "καμία τιμή",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "Η καμπύλη μάθησης δεν είναι ακόμη πλήρης: σε κάθε μπλοκ χρειάζονται τουλάχιστον 18 απαντημένες δοκιμές στις οποίες η μία κατηγορία είναι συχνότερη.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "Μετρούν οι δώδεκα συνδυασμοί που έχουν μια συχνότερη κατηγορία. Μια πρόβλεψη ταιριάζει όταν δίνει την κατηγορία που είναι συχνότερη για αυτές τις κάρτες, ανεξάρτητα από τον καιρό εκείνης της ημέρας.",
        "Block 4 minus block 1": "Μπλοκ 4 μείον μπλοκ 1",
        "points": "ποσ. μονάδες",
        "choice of the more frequent category": "επιλογή της συχνότερης κατηγορίας",
        "Hits on the actual weather": "Συμφωνία με τον πραγματικό καιρό",
        " answered predictions": " προβλέψεις που δόθηκαν",
        "only for a complete run with at least 84 answered predictions": "μόνο όταν η δοκιμασία έχει ολοκληρωθεί και έχουν δοθεί τουλάχιστον 84 προβλέψεις",
        "No prediction in time": "Χωρίς έγκαιρη πρόβλεψη",
        "of ": "από ",
        " predictions shown": " προβλέψεις που εμφανίστηκαν",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "Όταν διαλέγει κανείς πάντα τη συχνότερη κατηγορία (και πάντα την ίδια απάντηση στους δύο συνδυασμούς 50/50), πετυχαίνει τον καιρό σε 76 ακριβώς από τις 112 ημέρες, δηλαδή στο ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": "%. Αυτό ισχύει για κάθε έτοιμη σειρά ημερών. Μια καλή πρόβλεψη μπορεί παρ’ όλα αυτά να είναι λάθος σε μια συγκεκριμένη ημέρα.",
        "On the two 50/50 combinations (16 predictions): Sun ": "Στους δύο συνδυασμούς 50/50 (16 προβλέψεις): ήλιος ",
        ", Rain ": ", βροχή ",
        ", no prediction ": ", χωρίς πρόβλεψη ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "Οι τιμές αυτές περιγράφουν μόνο αυτή τη συμμετοχή σου. Δεν είναι διάγνωση ούτε βαθμός και δεν μετρούν τη μνημονική ικανότητα.",
        // the specification's button and the table
        "View the probability table": "Εμφάνιση του πίνακα πιθανοτήτων",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "Κάθε συνδυασμός εμφανίστηκε 8 φορές. Ο πίνακας δείχνει πόσες φορές ακολούθησε ήλιος, ποιος καιρός ήταν συχνότερος και τι πρόβλεψες εσύ. Οι κάρτες βρίσκονται στις ίδιες θέσεις όπως στην οθόνη σου.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "Κάθε συνδυασμός ήταν προγραμματισμένος 8 φορές. Ο πίνακας δείχνει πόσες φορές προβλεπόταν να ακολουθήσει ήλιος, ποιος καιρός ήταν συχνότερος και τι απάντησες στις προβλέψεις που εμφανίστηκαν μέχρι το τέλος. Οι κάρτες βρίσκονται στις ίδιες θέσεις όπως στην οθόνη σου.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "κύκλος",
        "triangle": "τρίγωνο",
        "square": "τετράγωνο",
        "plus": "συν",
        "Your symbols for cues 1 to 4:": "Τα σύμβολά σου για τις ενδείξεις 1 έως 4:",
        "Cards": "Κάρτες",
        "Sun of 8": "Ήλιος (από 8)",
        "More frequent": "Συχνότερος καιρός",
        "Your predictions": "Οι προβλέψεις σου",
        "Sun": "Ήλιος",
        "Rain": "Βροχή",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "Σε αυτόν τον συνδυασμό τα δύο είδη καιρού είναι εξίσου συχνά.",
        "Sun ": "Ήλιος ",
        " · Rain ": " · Βροχή ",
        " · none ": " · καμία ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "Κάθε άτομο είχε τα δικά του σύμβολα για τις ενδείξεις 1 έως 4 (24 ισοκατανεμημένες αντιστοιχίσεις) και βλέπει αυτά στο ατομικό του αποτέλεσμα. Κάθε συνδυασμός εμφανίστηκε 8 φορές. 56 ημέρες είχαν ήλιο και 56 βροχή.",
        "Cues present": "Ενδείξεις που υπάρχουν",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "Ένδειξη ",
        "Cues ": "Ενδείξεις ",
        "P(sun)": "P(ήλιος)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "Οι ενδείξεις 1 και 2 δείχνουν προς τη βροχή, οι ενδείξεις 3 και 4 προς τον ήλιο. Ισχυρότερες είναι η 1 και η 4. Τα βάρη −2, −1, +1 και +2 χρησιμοποιήθηκαν μόνο για την κατασκευή του πίνακα: P(ήλιος) = (4 + άθροισμα των βαρών) / 8."
    })
} satisfies TaskRuntimeCopyEntry
