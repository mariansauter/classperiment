import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "Χρωματιστές λέξεις",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "Πάτησε το πλήκτρο ή το πεδίο που αντιστοιχεί στο χρώμα των γραμμάτων. Απάντησε όσο πιο γρήγορα και σωστά μπορείς. Η σημασία της λέξης δεν παίζει ρόλο για την απάντησή σου.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "Τέσσερα σταθερά πεδία από αριστερά προς τα δεξιά: Μπλε, Πράσινο, Πορτοκαλί, Μοβ (πλήκτρα F, G, H, J). Οι θέσεις τους δεν αλλάζουν.",
        "Blue": "Μπλε",
        "Green": "Πράσινο",
        "Orange": "Πορτοκαλί",
        "Violet": "Μοβ",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "Πρώτα 12 δοκιμές εξάσκησης με ####, μετά τέσσερα μπλοκ με λέξεις. Μετά από καθένα από τα τρία πρώτα υπάρχει ένα σύντομο αυτόματο διάλειμμα.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "Σύνολο δοκιμών: 12 δοκιμές εξάσκησης, μετά 96 σε 4 μπλοκ"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "Μπλε",
        "Green": "Πράσινο",
        "Orange": "Πορτοκαλί",
        "Violet": "Μοβ",
        "Font colour": "Χρώμα των γραμμάτων",
        // the progress lines
        "Block ": "Μπλοκ ",
        " of 4": " από 4",
        "Practice": "Εξάσκηση",
        "Trial ": "Δοκιμή ",
        " of 12": " από 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "Στη δοκιμασία υπάρχουν και δυσάρεστες λέξεις, για παράδειγμα σχετικές με κίνδυνο και απώλεια. Μπορείς να σταματήσεις οποιαδήποτε στιγμή.",
        "First 12 practice trials with ####, then four blocks with words.": "Πρώτα 12 δοκιμές εξάσκησης με ####, μετά τέσσερα μπλοκ με λέξεις.",
        "Can you tell the four font colours apart here?": "Ξεχωρίζεις εδώ καθαρά τα τέσσερα χρώματα των γραμμάτων;",
        "Yes, start practice": "Ναι, έναρξη εξάσκησης",
        "Skip today": "Παράλειψη για σήμερα",
        // the specification's practice feedback
        "Correct": "Σωστό",
        "Other colour": "Άλλο χρώμα",
        "Please answer faster": "Απάντησε πιο γρήγορα",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " από 4 ολοκληρώθηκε",
        "The next block starts in": "Το επόμενο μπλοκ αρχίζει σε",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "Η δοκιμασία διακόπηκε, επειδή η σελίδα ήταν στο παρασκήνιο ή ένα άλλο παράθυρο ήταν στο προσκήνιο. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "Η εξάσκηση ολοκληρώθηκε. Τώρα εμφανίζονται λέξεις. Συνέχισε να απαντάς μόνο για το χρώμα των γραμμάτων. Στο κύριο μέρος δεν υπάρχει ανατροφοδότηση.",
        "Start main part": "Έναρξη κύριου μέρους",
        "Please check the colour keys again. You can repeat the practice once.": "Δες ξανά ποιο πλήκτρο ή κουμπί αντιστοιχεί σε κάθε χρώμα. Μπορείς να επαναλάβεις την εξάσκηση μία φορά.",
        "Repeat practice": "Επανάληψη εξάσκησης",
        "Please check the colour keys again before you start.": "Πριν ξεκινήσεις, έλεγξε ξανά ποιο πλήκτρο αντιστοιχεί σε κάθε χρώμα.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε.",
        // "End task" and its question
        "End task": "Τερματισμός δοκιμασίας",
        "The run will remain incomplete and is not part of the comparison. End the task?": "Η δοκιμασία θα μείνει ανολοκλήρωτη και οι απαντήσεις σου δεν θα περιλαμβάνονται στη σύγκριση. Τερματισμός δοκιμασίας;",
        "The question about ending follows after this trial.": "Η ερώτηση για τον τερματισμό εμφανίζεται μετά από αυτή τη δοκιμή."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "Συναισθηματική δοκιμασία Stroop: κατονομασία χρωμάτων",
        "You skipped the task today. You can still take part in the discussion.": "Παρέλειψες τη δοκιμασία για σήμερα. Μπορείς να πάρεις μέρος στη συζήτηση στην τάξη.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "Τερμάτισες τη δοκιμασία πριν ολοκληρωθεί. Οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση.",
        "Your observed difference is": "Η διαφορά που παρατηρήθηκε στις απαντήσεις σου είναι",
        ": negative minus neutral words.": ": αρνητικές μείον ουδέτερες λέξεις.",
        "A single run varies a lot; it is not a test result.": "Η τιμή από μία μόνο συμμετοχή μπορεί να αλλάζει πολύ από φορά σε φορά. Δεν είναι αποτέλεσμα ψυχολογικού τεστ.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "Οι σωστές απαντήσεις με αξιοποιήσιμο χρόνο είναι πολύ λίγες για αυτή τη σύγκριση.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Η νέα συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "Difference": "Διαφορά",
        "negative minus neutral words": "αρνητικές μείον ουδέτερες λέξεις",
        "Negative words": "Αρνητικές λέξεις",
        "Neutral words": "Ουδέτερες λέξεις",
        "Errors:": "Λάθη:",
        "Your four blocks in the order shown": "Τα τέσσερα μπλοκ με τη σειρά που εμφανίστηκαν",
        "Block": "Μπλοκ",
        "Words": "Λέξεις",
        "Median": "Διάμεσος",
        "Correct of 24": "Σωστές από 24",
        "Usable times": "Αξιοποιήσιμοι χρόνοι",
        "Not shown": "Δεν εμφανίστηκε",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "Αξιοποιήσιμοι χρόνοι είναι οι σωστές απαντήσεις από 200 έως 1.800 ms σε δοκιμές χωρίς διακοπή. Ένα μπλοκ μετρά όταν έχει τουλάχιστον 18 από 24 σωστές απαντήσεις και τουλάχιστον 12 αξιοποιήσιμους χρόνους. Για τις τιμές σου χρειάζονται και τα τέσσερα μπλοκ.",
        "Errors: another colour or no answer in time.": "Λάθη: άλλο χρώμα ή καμία απάντηση μέσα στον χρόνο."
    })
} satisfies TaskRuntimeCopyEntry
