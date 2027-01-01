import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "Τέσσερις τράπουλες",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "Ξεκινάς με 2.000 πόντους. Επίλεξε 100 φορές μία από τις τέσσερις τράπουλες. Κάθε κάρτα δίνει πόντους και μπορεί επίσης να αφαιρέσει πόντους. Προσπάθησε να έχεις στο τέλος όσο το δυνατόν περισσότερους. Κάθε φορά επιλέγεις ελεύθερα όποια τράπουλα θέλεις.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "Οι πόντοι είναι υποθετικοί. Ένα χαμηλό σύνολο δεν έχει συνέπειες. Οι τέσσερις τράπουλες μένουν διαθέσιμες και οι κανόνες τους δεν αλλάζουν όσο κάνεις τη δοκιμασία.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "Με τα πλήκτρα F, G, H και J επιλέγεις τις τράπουλες 1 έως 4, από αριστερά προς τα δεξιά. Μπορείς επίσης να πατήσεις μια τράπουλα στην οθόνη. Μετά από κάθε επιλογή βλέπεις πρώτα το κέρδος και ύστερα ολόκληρο το αποτέλεσμα με το νέο σύνολο των πόντων σου.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 κάρτες εξάσκησης, μετά 100 επιλογές. Περίπου 8–12 λεπτά, ή και περισσότερο με τον δικό σου ρυθμό"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "Επιλογή ",
        " of 100": " από 100",
        "Score ": "Πόντοι: ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "Πρώτα δύο κάρτες εξάσκησης από μια ξεχωριστή τράπουλα. Δεν μετρούν στο αποτέλεσμα.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "Στην εξάσκηση τραβάς κάρτα με το F, G, H ή J ή πατώντας την τράπουλα εξάσκησης.",
        "In the practice, tap the practice deck.": "Στην εξάσκηση πάτησε την τράπουλα εξάσκησης.",
        "Start two practice draws": "Έναρξη εξάσκησης με δύο κάρτες",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "Οι μέχρι τώρα επιλογές σου έχουν αποθηκευτεί. Η δοκιμασία συνεχίζεται από εκεί που σταμάτησες.",
        // the practice
        "Practice draw ": "Κάρτα εξάσκησης ",
        " of 2": " από 2",
        "Practice score ": "Πόντοι εξάσκησης: ",
        "Practice": "Εξάσκηση",
        "Practice deck": "Τράπουλα εξάσκησης",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "Τράπουλα ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "Εμφανίζεται ξανά μετά από διακοπή",
        "Gain ": "Κέρδος ",
        "Gain": "Κέρδος",
        "Extra loss": "Επιπλέον απώλεια",
        "Change": "Μεταβολή",
        "New practice score": "Νέο σύνολο εξάσκησης",
        "New score": "Νέο σύνολο πόντων",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "Χρειάζεσαι διάλειμμα; Μπορείς να συνεχίσεις από εδώ.",
        // the whole result for screen readers
        ", extra loss ": ", επιπλέον απώλεια ",
        ", change ": ", μεταβολή ",
        ", new practice score ": ", νέο σύνολο εξάσκησης ",
        ", new score ": ", νέο σύνολο πόντων ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "Τώρα αρχίζει η δοκιμασία με 2.000 πόντους και τέσσερις νέες τράπουλες.",
        "The practice deck tells you nothing about the four new decks.": "Η τράπουλα εξάσκησης δεν σου λέει τίποτα για τις τέσσερις νέες τράπουλες.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "Με τα πλήκτρα F, G, H και J επιλέγεις τις τράπουλες 1 έως 4, από αριστερά προς τα δεξιά. Μπορείς επίσης να πατήσεις μια τράπουλα στην οθόνη.",
        "Tap a deck to choose it.": "Πάτησε μια τράπουλα για να την επιλέξεις.",
        "Start 100 decisions": "Έναρξη των 100 επιλογών",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Οι μέχρι τώρα επιλογές σου καταγράφηκαν. Για την πλήρη σύγκριση της μάθησης χρειάζονται 100 επιλογές.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε.",
        // the specification's button and the drafted dialog
        "End task": "Τερματισμός δοκιμασίας",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "Τερματισμός της δοκιμασίας τώρα; Οι μέχρι τώρα επιλογές σου διατηρούνται, αλλά για την πλήρη σύγκριση της μάθησης χρειάζονται 100 επιλογές.",
        "Continue": "Συνέχεια",
        "The question to end the task follows after this feedback.": "Η ερώτηση για τον τερματισμό της δοκιμασίας θα εμφανιστεί μετά από αυτό το αποτέλεσμα."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "Τέσσερις τράπουλες: μάθηση από κέρδη και απώλειες",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Οι μέχρι τώρα επιλογές σου καταγράφηκαν. Για την πλήρη σύγκριση της μάθησης χρειάζονται 100 επιλογές.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή, στην ίδια συνεδρία. Η νέα συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "Οι τέσσερις τράπουλές σου",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "Κάθε τράπουλα είχε ένα από τέσσερα προγράμματα κερδών και απωλειών. Οι θέσεις και τα προγράμματα έμειναν ίδια και στις 100 επιλογές.",
        "Deck ": "Τράπουλα ",
        "A: frequent losses, unfavourable": "A: συχνές απώλειες, ασύμφορη",
        "B: rare large loss, unfavourable": "B: σπάνια μεγάλη απώλεια, ασύμφορη",
        "C: frequent small losses, favourable": "C: συχνές μικρές απώλειες, συμφέρουσα",
        "D: rare medium loss, favourable": "D: σπάνια μέτρια απώλεια, συμφέρουσα",
        "Gain per draw ": "Κέρδος ανά κάρτα ",
        " · extra losses in ten draws ": " · επιπλέον απώλειες σε δέκα κάρτες ",
        " · net per ten draws ": " · καθαρό αποτέλεσμα ανά δέκα κάρτες ",
        "Your choices: ": "Οι επιλογές σου: ",
        " of ": " από ",
        // the own curve
        "Your choices from C and D per block": "Οι επιλογές σου από C και D ανά μπλοκ",
        "Your share of choices from C and D per block": "Το ποσοστό των επιλογών σου από C και D ανά μπλοκ",
        "Block ": "Μπλοκ ",
        " from C or D": " επιλογές ήταν από C ή D",
        " (incomplete block)": " (μη ολοκληρωμένο μπλοκ)",
        "Show your incomplete curve": "Εμφάνιση της ημιτελούς καμπύλης σου",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "Ημιτελής καμπύλη: ποσοστό έχουν μόνο τα μπλοκ με συμπληρωμένες και τις 20 επιλογές. Η καμπύλη αυτή δεν περιλαμβάνεται σε κανένα γράφημα της τάξης.",
        // the tiles
        "Block 5 minus block 1": "Μπλοκ 5 μείον μπλοκ 1",
        "percentage points": "ποσοστιαίες μονάδες",
        "share of choices from C and D": "ποσοστό επιλογών από C και D",
        "Net choice score": "Καθαρός δείκτης επιλογών",
        "choices from C and D minus A and B, from −100 to +100": "επιλογές από C και D μείον A και B, από −100 έως +100",
        "Final score": "Τελικό σύνολο",
        "game points": "πόντοι",
        "after ": "μετά από ",
        " decisions": " επιλογές",
        " decision": " επιλογή",
        "Extra losses": "Επιπλέον απώλειες",
        "in ": "σε ",
        " draws": " κάρτες",
        " draw": " κάρτα",
        "Switches": "Εναλλαγές",
        "between consecutive decisions": "ανάμεσα σε διαδοχικές επιλογές",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "Οι τιμές αυτές περιγράφουν μόνο αυτή τη συμμετοχή. Τα επιμέρους κέρδη και το τελικό σύνολο μπορεί να βγουν ευνοϊκά ή δυσμενή κατά τύχη. Δεν αποτελούν διάγνωση ούτε βαθμό.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "Κάθε άτομο είχε τα τέσσερα είδη τράπουλας στις δικές του θέσεις 1 έως 4 (24 εξισορροπημένες σειρές). Το ατομικό αποτέλεσμα δείχνει αυτές τις θέσεις. Σε κάθε δεκάδα καρτών από την ίδια τράπουλα οι επιπλέον απώλειες έρχονταν με τυχαία σειρά.",
        "Type": "Είδος",
        "Gain on every draw": "Κέρδος σε κάθε κάρτα",
        "Extra losses in ten own draws": "Επιπλέον απώλειες σε δέκα κάρτες της ίδιας τράπουλας",
        "Net / ten draws": "Καθαρό αποτέλεσμα / δέκα κάρτες",
        "Mean net / draw over a full cycle": "Μέσο καθαρό αποτέλεσμα / κάρτα σε έναν πλήρη κύκλο",
        "Always A or always B: ": "Πάντα A ή πάντα B: ",
        " points after 100 draws; always C or always D: ": " πόντοι μετά από 100 κάρτες. Πάντα C ή πάντα D: ",
        " points (start: ": " πόντοι (αρχή: "
    })
} satisfies TaskRuntimeCopyEntry
