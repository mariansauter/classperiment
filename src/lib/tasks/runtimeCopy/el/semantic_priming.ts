import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "Λέξη ή ψευδολέξη;",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "Στην οθόνη εμφανίζονται για λίγο δύο σειρές γραμμάτων, η μία μετά την άλλη. Απάντησε μόνο για τη δεύτερη αν είναι πραγματική λέξη.",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "Κοίτα το σύμβολο + στο κέντρο. Πρώτα εμφανίζεται για λίγο μια λέξη και μετά η σειρά γραμμάτων για την οποία απαντάς. Επίλεξε «Λέξη» αν αυτή η δεύτερη σειρά είναι πραγματική λέξη και «Ψευδολέξη» αν δεν είναι. Απάντησε όσο πιο γρήγορα και σωστά μπορείς. Δεν χρειάζεται να θυμάσαι τίποτα.",
        "Use the left button for Word and the right button for Nonword.": "Πάτησε το αριστερό κουμπί για «Λέξη» και το δεξί κουμπί για «Ψευδολέξη».",
        "Place one finger on F for Word and one on J for Nonword.": "Βάλε ένα δάχτυλο στο F για «Λέξη» και ένα στο J για «Ψευδολέξη».",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Πρώτα γίνονται 12 δοκιμές εξάσκησης με ανατροφοδότηση. Μετά ακολουθούν 96 κύριες δοκιμές.",
        "Total trials: 96 in 3 blocks": "Σύνολο δοκιμών: 96 σε 3 μπλοκ",
        "Word": "Λέξη", "Nonword": "Ψευδολέξη", "Left": "Αριστερά", "Right": "Δεξιά",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Πρώτα γίνονται 12 δοκιμές εξάσκησης με ανατροφοδότηση. Μετά ακολουθούν 96 κύριες δοκιμές.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip today": "Παράλειψη για σήμερα",
        "Practice": "Εξάσκηση",
        "Correct": "Σωστό",
        "Too slow": "Πολύ αργά",
        "Wrong – word": "Λάθος – λέξη",
        "Wrong – nonword": "Λάθος – ψευδολέξη",
        "The task paused while the page was in the background. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά όσο η σελίδα ήταν στο παρασκήνιο. Συνέχισε όταν θέλεις.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "Η εξάσκηση ολοκληρώθηκε. Στην κανονική δοκιμασία δεν υπάρχει ανατροφοδότηση μετά από κάθε απάντηση. Τα πλήκτρα και τα κουμπιά μένουν ίδια.",
        "Start test": "Έναρξη της κανονικής δοκιμασίας",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "Δες ξανά την αντιστοίχιση: F / αριστερά σημαίνει «Λέξη», J / δεξιά σημαίνει «Ψευδολέξη».",
        "Repeat practice once": "Επανάληψη της εξάσκησης μία φορά",
        "The task does not fit safely today. You can follow the class discussion.": "Σήμερα δεν μπορείς να συνεχίσεις με αυτή τη δοκιμασία. Μπορείς όμως να παρακολουθήσεις τη συζήτηση στην τάξη.",
        "Short break. Continue when you are ready.": "Σύντομο διάλειμμα. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε.",
        "Word": "Λέξη", "Nonword": "Ψευδολέξη", "Left": "Αριστερά", "Right": "Δεξιά",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel",
        "Block ": "Μπλοκ ",
        " of 3": " από 3",
        " of 96": " από 96",
        " of 12": " από 12",
        "Trial ": "Δοκιμή "
    }),
    summary: section({
        "Semantic priming": "Σημασιολογική προέγερση",
        "Priming effect": "Επίδραση προέγερσης",
        "unrelated − related": "άσχετες − σχετικές",
        "run skipped": "η δοκιμασία παραλείφθηκε",
        "practice not passed": "ανεπιτυχής εξάσκηση",
        "too few usable responses": "πολύ λίγες αξιοποιήσιμες απαντήσεις",
        "accuracy below 80 %": "ακρίβεια κάτω από 80%",
        "Related": "Σχετικές λέξεις",
        "Unrelated": "Άσχετες λέξεις",
        "Accuracy": "Ακρίβεια",
        "Accuracy:": "Ακρίβεια:",
        "Nonwords": "Ψευδολέξεις",
        "Overall accuracy": "Συνολική ακρίβεια",
        "Timeouts: ": "Εκτός χρόνου: "
    })
} satisfies TaskRuntimeCopyEntry
