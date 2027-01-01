import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "Απομνημόνευση ζευγών λέξεων",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Σε λίγο εμφανίζονται ζεύγη λέξεων, ένα κάθε φορά, για τέσσερα δευτερόλεπτα το καθένα. Για κάθε πρώτη λέξη απομνημόνευσε τη δεύτερη. Υπάρχουν δύο λίστες, η μία μετά την άλλη. Στη συνέχεια βλέπεις την πρώτη λέξη ενός ζεύγους και πληκτρολογείς τη δεύτερη: πρώτα για την πρώτη λίστα και μετά για τη δεύτερη. Αν δεν θυμάσαι καλά, μπορείς να μαντέψεις. Μην κρατάς σημειώσεις.",
        "First you practise with two word pairs.": "Πρώτα γίνεται εξάσκηση με δύο ζεύγη λέξεων.",
        "Keep this page in front while the word pairs are shown.": "Κράτα αυτή τη σελίδα στο προσκήνιο όσο εμφανίζονται τα ζεύγη λέξεων.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "2 ζεύγη εξάσκησης, μετά δύο λίστες με 15 ζεύγη λέξεων η καθεμία και 20 ερωτήσεις"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Σε λίγο εμφανίζονται ζεύγη λέξεων, ένα κάθε φορά, για τέσσερα δευτερόλεπτα το καθένα. Για κάθε πρώτη λέξη απομνημόνευσε τη δεύτερη. Υπάρχουν δύο λίστες, η μία μετά την άλλη. Στη συνέχεια βλέπεις την πρώτη λέξη ενός ζεύγους και πληκτρολογείς τη δεύτερη: πρώτα για την πρώτη λίστα και μετά για τη δεύτερη. Αν δεν θυμάσαι καλά, μπορείς να μαντέψεις. Μην κρατάς σημειώσεις.",
        "First you practise with two word pairs.": "Πρώτα γίνεται εξάσκηση με δύο ζεύγη λέξεων.",
        "Keep this page in front while the word pairs are shown.": "Κράτα αυτή τη σελίδα στο προσκήνιο όσο εμφανίζονται τα ζεύγη λέξεων.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "Κράτα το κινητό σε κατακόρυφη θέση: σε οριζόντια θέση το πληκτρολόγιο της οθόνης καλύπτει τις λέξεις.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the progress lines
        "Practice · Pair ": "Εξάσκηση · Ζεύγος ",
        " of 2": " από 2",
        "List 1 · Pair ": "Λίστα 1 · Ζεύγος ",
        "List 2 · Pair ": "Λίστα 2 · Ζεύγος ",
        " of 15": " από 15",
        "Practice · Question ": "Εξάσκηση · Ερώτηση ",
        "First list · Question ": "Πρώτη λίστα · Ερώτηση ",
        "Second list · Question ": "Δεύτερη λίστα · Ερώτηση ",
        " of 10": " από 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "Τώρα ακολουθούν δύο ερωτήσεις εξάσκησης. Βλέπεις την πρώτη λέξη ενός ζεύγους. Πληκτρολόγησε τη δεύτερη και επιβεβαίωσε με το πλήκτρο Enter ή με το κουμπί «Επόμενο».",
        "Start practice questions": "Έναρξη των ερωτήσεων εξάσκησης",
        "Second word": "Δεύτερη λέξη",
        "Correct.": "Σωστό.",
        "The word was: ": "Η λέξη ήταν: ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "Η εξάσκηση ολοκληρώθηκε. Σε λίγο αρχίζει η πρώτη λίστα με 15 ζεύγη λέξεων.",
        "Start the first list": "Έναρξη της πρώτης λίστας",
        "The practice was paused. Continue when you are ready.": "Η εξάσκηση σταμάτησε προσωρινά. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "Η πρώτη λίστα ολοκληρώθηκε. Σε λίγο αρχίζει η δεύτερη λίστα με 15 ζεύγη λέξεων. Απομνημόνευσε και αυτά τα ζεύγη. Αργότερα θα υπάρξουν ερωτήσεις και για τις δύο λίστες.",
        "Start the second list": "Έναρξη της δεύτερης λίστας",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "Η λίστα διακόπηκε, επειδή η σελίδα δεν ήταν στο προσκήνιο. Μπορείς να συνεχίσεις. Οι απαντήσεις σου θα εμφανιστούν τότε μόνο στο δικό σου αποτέλεσμα, όχι στη σύγκριση με την τάξη.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "Τώρα ακολουθούν ερωτήσεις για την πρώτη λίστα. Βλέπεις την πρώτη λέξη ενός ζεύγους. Πληκτρολόγησε τη δεύτερη λέξη που τη συνόδευε στην πρώτη λίστα και επιβεβαίωσε με το πλήκτρο Enter ή με το κουμπί «Επόμενο». Αν δεν τη θυμάσαι, επίλεξε «Δεν ξέρω». Για κάθε ερώτηση έχεις δώδεκα δευτερόλεπτα.",
        "Questions about the first list": "Ερωτήσεις για την πρώτη λίστα",
        "Word from the first list": "Λέξη από την πρώτη λίστα",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "Τώρα ακολουθούν ερωτήσεις για τη δεύτερη λίστα. Πληκτρολόγησε κάθε φορά τη δεύτερη λέξη που συνόδευε την πρώτη στη δεύτερη λίστα.",
        "Questions about the second list": "Ερωτήσεις για τη δεύτερη λίστα",
        "Word from the second list": "Λέξη από τη δεύτερη λίστα",
        "Next": "Επόμενο",
        "Don’t know": "Δεν ξέρω",
        "Type a word or choose “Don’t know”.": "Πληκτρολόγησε μια λέξη ή επίλεξε «Δεν ξέρω».",
        "Only one word, please.": "Μόνο μία λέξη.",
        "At most 40 characters.": "Έως 40 χαρακτήρες.",
        "Time is up": "Τέλος χρόνου",
        "This question was interrupted and is not scored.": "Αυτή η ερώτηση διακόπηκε και δεν μετρά στο αποτέλεσμα.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "Μια τελευταία ερώτηση: υπήρχαν στη δεύτερη λίστα λέξεις που είχαν εμφανιστεί ήδη στην πρώτη;",
        "Yes": "Ναι",
        "No": "Όχι",
        "Not sure": "Δεν ξέρω",
        "Save answer": "Αποθήκευση απάντησης",
        "Continue without answering": "Συνέχεια χωρίς απάντηση",
        "Done. Thank you!": "Τελείωσες. Ευχαριστούμε!",
        // "End task" (the platform's EndTaskControl)
        "End task": "Τερματισμός δοκιμασίας",
        "End the task now? Your answers will then not be analysed.": "Τερματισμός της δοκιμασίας τώρα; Οι απαντήσεις σου δεν θα αναλυθούν.",
        "Keep going": "Συνέχεια",
        "End": "Τερματισμός",
        "The task will pause after this word pair.": "Η δοκιμασία θα σταματήσει προσωρινά μετά από αυτό το ζεύγος λέξεων.",
        "The task will pause after this question.": "Η δοκιμασία θα σταματήσει προσωρινά μετά από αυτή την ερώτηση."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "Το αποτέλεσμά σου",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "You ended the task early. Your answers were not analysed.": "Τερμάτισες τη δοκιμασία πριν από το τέλος. Οι απαντήσεις σου δεν αναλύθηκαν.",
        "A study list was interrupted; your answers are not part of the class comparison.": "Η παρουσίαση μιας λίστας προς εκμάθηση διακόπηκε. Οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση με την τάξη.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Αυτή η συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "First list asked": "Ερωτήσεις για την πρώτη λίστα",
        "Second list asked": "Ερωτήσεις για τη δεύτερη λίστα",
        "Cue word only in the first list": "Λέξη-ένδειξη μόνο στην πρώτη λίστα",
        "Cue word also in the second list": "Λέξη-ένδειξη και στη δεύτερη λίστα",
        "Cue word only in the second list": "Λέξη-ένδειξη μόνο στη δεύτερη λίστα",
        "Cue word also in the first list": "Λέξη-ένδειξη και στην πρώτη λίστα",
        " of ": " από ",
        "Retroactive interference": "Αναδρομική παρεμβολή",
        "Proactive interference": "Προδρομική παρεμβολή",
        "Answers from the other list": "Απαντήσεις από την άλλη λίστα",
        "points": "ποσ. μονάδες",
        "not available": "δεν υπολογίζεται",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "Έτσι ήταν σχεδιασμένη η δοκιμασία: δέκα λέξεις-ενδείξεις εμφανίστηκαν και στις δύο λίστες, κάθε φορά με άλλη δεύτερη λέξη. Στη δική σου περίπτωση, για παράδειγμα, πρώτα «",
        "”, then “": "» και μετά «",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "». Άλλες δέκα λέξεις-ενδείξεις υπήρχαν μόνο στη μία από τις δύο λίστες. Όταν η δεύτερη λίστα δυσκολεύει την ανάκληση της πρώτης, μιλάμε για αναδρομική παρεμβολή. Όταν η πρώτη λίστα δυσκολεύει την ανάκληση της δεύτερης, μιλάμε για προδρομική παρεμβολή. Θετική τιμή σημαίνει ότι έδωσες λιγότερες σωστές απαντήσεις στις λέξεις-ενδείξεις που υπήρχαν και στις δύο λίστες. Με πέντε ζεύγη ανά συνθήκη, κάθε απάντηση αλλάζει την τιμή σου κατά 20 ποσοστιαίες μονάδες ή περισσότερο. Γι’ αυτό η τιμή σου δεν λέει τίποτα για τη μνήμη σου. Είναι φυσιολογικό οι σωστές απαντήσεις να είναι λίγες, όταν έχεις δει 30 ζεύγη μόνο μία φορά.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "Λέξη-ένδειξη",
        "First list": "Πρώτη λίστα",
        "Second list": "Δεύτερη λίστα",
        "Asked about": "Ερώτηση για",
        "only in the first list": "μόνο στην πρώτη λίστα",
        "in both lists": "και στις δύο λίστες",
        "only in the second list": "μόνο στη δεύτερη λίστα",
        "cue – word": "ένδειξη – λέξη",
        "cue – word 1": "ένδειξη – λέξη 1",
        "cue – word 2": "ένδειξη – λέξη 2",
        "first list": "πρώτη λίστα",
        "second list": "δεύτερη λίστα",
        "Example of a cue word in both lists: “": "Παράδειγμα λέξης-ένδειξης που υπάρχει και στις δύο λίστες: «",
        "” in the first list, “": "» στην πρώτη λίστα, «",
        "” in the second.": "» στη δεύτερη.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "Πέντε λέξεις-ενδείξεις σε κάθε γραμμή. Για κάθε λέξη-ένδειξη έγινε μία ερώτηση. Αναδρομική παρεμβολή: γραμμή 1 μείον 2. Προδρομική παρεμβολή: γραμμή 3 μείον 4."
    })
} satisfies TaskRuntimeCopyEntry
