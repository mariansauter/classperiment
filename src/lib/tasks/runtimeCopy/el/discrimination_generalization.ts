import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "Παρόμοια σχήματα, παρόμοιες προσδοκίες",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "Παρατήρησε τι συμβαίνει μετά τους κύκλους. Για κάθε κύκλο εκτίμησε πόσο πιθανό είναι να εμφανιστεί μετά ένα αστέρι. Τις σχέσεις τις μαθαίνεις από όσα συμβαίνουν στην οθόνη. Αυτά δεν εξαρτώνται από την απάντησή σου.",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "Πάτησε ένα από τα έντεκα ποσοστά από 0 έως 100% ή πήγαινε σε αυτό με τα πλήκτρα βέλους και πάτησε Enter. Μετρά η πρώτη σου επιλογή.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 δοκιμές εξάσκησης, μια φάση μάθησης με 32 κύκλους και μετά ένα τεστ με 28 συγκρίσεις"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "Πόσο πιθανό είναι να εμφανιστεί τώρα ένα αστέρι;",
        "How likely would a star be with this circle?": "Πόσο πιθανό θα ήταν ένα αστέρι με αυτόν τον κύκλο;",
        "0 % – certainly no star": "0% – σίγουρα χωρίς αστέρι",
        "100 % – certainly a star": "100% – σίγουρα με αστέρι",
        "Star appeared": "Εμφανίστηκε αστέρι",
        "No star": "Χωρίς αστέρι",
        "Your choice is saved.": "Η επιλογή σου αποθηκεύτηκε.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "Πρώτα δύο δοκιμές εξάσκησης με ένα τετράγωνο. Δεν μετρούν στο αποτέλεσμα.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "Πάτησε ένα ποσοστό ή πήγαινε σε αυτό με τα πλήκτρα βέλους και πάτησε Enter.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "Ο κύκλος και η κλίμακα δεν χωρούσαν ολόκληρα στην οθόνη. Έλεγξε το μέγεθος του παραθύρου και τη μεγέθυνση και ξεκίνησε ξανά.",
        // the specification's buttons
        "Try the procedure": "Δοκίμασε τη διαδικασία",
        "Start the learning phase": "Έναρξη της φάσης μάθησης",
        "Start the test": "Έναρξη του τεστ",
        "Skip task": "Παράλειψη δοκιμασίας",
        "Continue": "Συνέχεια",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "Δοκιμή εξάσκησης ",
        " of 2": " από 2",
        "Trial ": "Δοκιμή ",
        " of 32": " από 32",
        "Comparison ": "Σύγκριση ",
        " of 28": " από 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "Η εξάσκηση σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή ένα άλλο παράθυρο ήταν στο προσκήνιο. Αυτή η δοκιμή εξάσκησης εμφανίζεται ξανά.",
        "The practice is over. Now the learning phase with circles follows.": "Η εξάσκηση ολοκληρώθηκε. Τώρα ακολουθεί η φάση μάθησης με κύκλους.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "Παρατήρησε τι συμβαίνει μετά από κάθε κύκλο και εκτίμησε κάθε φορά πόσο πιθανό είναι να εμφανιστεί ένα αστέρι. Κράτα τη σελίδα στο προσκήνιο μέχρι το τέλος και μην αλλάξεις το μέγεθος του παραθύρου ή τη μεγέθυνση.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "Τώρα εμφανίζονται γνωστά και νέα μεγέθη κύκλων. Για κάθε μέγεθος εκτίμησε πόσο πιθανό θα ήταν ένα αστέρι. Δεν θα υπάρχει ανατροφοδότηση για το αν ακολουθεί αστέρι.",
        "Run interrupted": "Η δοκιμασία διακόπηκε",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "Η σελίδα ήταν στο παρασκήνιο, ένα άλλο παράθυρο ήταν στο προσκήνιο ή άλλαξε το μέγεθος του παραθύρου ή η μεγέθυνση. Γι’ αυτό η δοκιμασία τελειώνει εδώ και η καμπύλη της δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε.",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "Η δοκιμασία θα παραλειφθεί και η συμμετοχή σου θα μείνει ημιτελής. Παράλειψη της δοκιμασίας;",
        "The question follows after this trial.": "Η ερώτηση για την παράλειψη εμφανίζεται μετά από αυτή τη δοκιμή."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "Διάκριση και γενίκευση: εκτιμήσεις για παρόμοιους κύκλους",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "You ended the task early. This run has no complete test curve.": "Τερμάτισες τη δοκιμασία πριν ολοκληρωθεί. Δεν υπάρχει πλήρης καμπύλη του τεστ.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "Η δοκιμασία διακόπηκε: η σελίδα ήταν στο παρασκήνιο, ένα άλλο παράθυρο ήταν στο προσκήνιο ή άλλαξε το μέγεθος του παραθύρου ή η μεγέθυνση. Η καμπύλη της δεν περιλαμβάνεται στα αποτελέσματα της τάξης. Οι τιμές σου περιγράφουν μόνο αυτή τη συμμετοχή.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή, άρα η μάθηση γίνεται για δεύτερη φορά. Η νέα συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "Στη φάση μάθησης εμφανίζονταν μόνο δύο μεγέθη. Σε εσένα, μετά τον μικρό κύκλο (40 px) εμφανιζόταν πάντα το αστέρι, 16 στις 16 φορές. Μετά τον μεγάλο κύκλο (130 px) δεν εμφανιζόταν ποτέ, 0 στις 16 φορές.",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "Στη φάση μάθησης εμφανίζονταν μόνο δύο μεγέθη. Σε εσένα, μετά τον μεγάλο κύκλο (130 px) εμφανιζόταν πάντα το αστέρι, 16 στις 16 φορές. Μετά τον μικρό κύκλο (40 px) δεν εμφανιζόταν ποτέ, 0 στις 16 φορές.",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "Στην πλήρη φάση μάθησης εμφανίζονται μόνο δύο μεγέθη. Στη δική σου δοκιμασία το αστέρι ήταν προγραμματισμένο να εμφανίζεται πάντα μετά τον μικρό κύκλο (40 px), 16 στις 16 φορές, και ποτέ μετά τον μεγάλο κύκλο (130 px), 0 στις 16 φορές.",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "Στην πλήρη φάση μάθησης εμφανίζονται μόνο δύο μεγέθη. Στη δική σου δοκιμασία το αστέρι ήταν προγραμματισμένο να εμφανίζεται πάντα μετά τον μεγάλο κύκλο (130 px), 16 στις 16 φορές, και ποτέ μετά τον μικρό κύκλο (40 px), 0 στις 16 φορές.",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "Ο κύκλος που τον ακολουθούσε το αστέρι ονομάζεται CS+, ο άλλος CS−. Όταν ξεχωρίζεις τους δύο κύκλους, αυτό λέγεται διάκριση. Στο τεστ προστέθηκαν πέντε νέα, ενδιάμεσα μεγέθη. Όταν μεταφέρεις μια προσδοκία σε παρόμοια μεγέθη, αυτό λέγεται γενίκευση. Για τα νέα μεγέθη δεν είχε οριστεί πιθανότητα να εμφανιστεί αστέρι, άρα δεν υπάρχει σωστή ή λάθος απάντηση.",
        "Learning criterion (last 8 learning trials)": "Κριτήριο μάθησης (τελευταίες 8 δοκιμές μάθησης)",
        "Reached.": "Επιτεύχθηκε.",
        "Not reached.": "Δεν επιτεύχθηκε.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "Δεν μπορεί να προσδιοριστεί αν επιτεύχθηκε η μάθηση, επειδή λείπουν εκτιμήσεις.",
        "No complete learning phase.": "Η φάση μάθησης δεν ολοκληρώθηκε.",
        "After the circle with the star: ": "Μετά τον κύκλο με το αστέρι: ",
        " · after the other one: ": " · μετά τον άλλο: ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "Το κριτήριο: τουλάχιστον 3 εκτιμήσεις μετά από κάθε κύκλο της φάσης μάθησης, με μέσο όρο τουλάχιστον 70% μετά τον κύκλο με το αστέρι και το πολύ 30% μετά τον άλλο.",
        "Your expectations in the test": "Οι προσδοκίες σου στο τεστ",
        "Your expectation of a star per distance": "Η προσδοκία σου για το αστέρι ανά απόσταση",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "Απόσταση από τον κύκλο σου με το αστέρι (0) έως τον άλλο κύκλο της φάσης μάθησης (6). Από κάτω, η εξωτερική διάμετρος του κύκλου σε px. Κενά τετράγωνα: τα δύο μεγέθη της φάσης μάθησης.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "Για την καμπύλη χρειάζονται τουλάχιστον τρεις εκτιμήσεις ανά μέγεθος κύκλου.",
        "No complete test.": "Το τεστ δεν ολοκληρώθηκε.",
        "Near minus far new sizes": "Κοντινά μείον μακρινά νέα μεγέθη",
        "points": "ποσοστιαίες μονάδες",
        "distances 1, 2 minus 4, 5": "αποστάσεις 1 και 2 μείον 4 και 5",
        "Near new sizes (1, 2)": "Κοντινά νέα μεγέθη (1 και 2)",
        "Far new sizes (4, 5)": "Μακρινά νέα μεγέθη (4 και 5)",
        "No choice in time": "Εκτός χρόνου",
        "learning phase ": "φάση μάθησης ",
        " · test ": " · τεστ ",
        "These values describe this one run. They are not a diagnosis or a grade.": "Οι τιμές αυτές περιγράφουν μόνο αυτή τη συμμετοχή. Δεν αποτελούν διάγνωση ούτε βαθμό."
    })
} satisfies TaskRuntimeCopyEntry
