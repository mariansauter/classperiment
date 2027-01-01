import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "Πρώτα το ένα ή ταυτόχρονα;",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "Σε κάθε δοκιμή βλέπεις δύο πλαίσια, αριστερά και δεξιά από έναν σταυρό. Στο ένα πλαίσιο εμφανίζεται ένας κύκλος και στο άλλο ένα τετράγωνο, το ένα λίγο μετά το άλλο ή ακριβώς ταυτόχρονα.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "Λίγο πριν, ένα από τα πλαίσια επισημαίνεται: το περίγραμμά του γίνεται για μια στιγμή πιο παχύ. Η επισήμανση δεν λέει τίποτα για το ποιο σχήμα θα εμφανιστεί πρώτο. Το σχήμα στο επισημασμένο πλαίσιο εμφανίζεται πρώτο το ίδιο συχνά με το άλλο.",
        "Keep your eyes on the cross in the middle during a trial.": "Σε κάθε δοκιμή κράτα το βλέμμα σου στον σταυρό στο κέντρο.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "Η δοκιμασία έχει δύο μέρη. Στο ένα μέρος απαντάς ποιο σχήμα εμφανίστηκε πρώτο: F για τον κύκλο, J για το τετράγωνο. Στο άλλο απαντάς αν εμφανίστηκαν ταυτόχρονα: F για «Ταυτόχρονα», J για «Διαδοχικά». Στο κινητό, πάτησε κάθε φορά ένα από τα δύο κουμπιά κάτω από τα πλαίσια.",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "Η ταχύτητα δεν έχει σημασία. Έχεις 2,5 δευτερόλεπτα για κάθε απάντηση. Αν έχεις αμφιβολία, απάντησε με βάση την εντύπωσή σου.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "Πριν από κάθε μέρος κάνεις 4 δοκιμές εξάσκησης με ανατροφοδότηση. Μετά ακολουθούν σε κάθε μέρος 54 δοκιμές χωρίς ανατροφοδότηση. Όλη η δοκιμασία διαρκεί περίπου 5 λεπτά.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "Εμφανίζονται ένας κύκλος και ένα τετράγωνο, το ένα μετά το άλλο ή ταυτόχρονα."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "Κύκλος",
        "Square": "Τετράγωνο",
        "Same time": "Ταυτόχρονα",
        "In sequence": "Διαδοχικά",
        "A circle and a square appear – one after the other or at the same time.": "Εμφανίζονται ένας κύκλος και ένα τετράγωνο, το ένα μετά το άλλο ή ταυτόχρονα.",
        // the question line of a part
        "Which shape came first?": "Ποιο σχήμα εμφανίστηκε πρώτο;",
        "Did both come at the same time?": "Εμφανίστηκαν ταυτόχρονα;",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "Μέρος ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " από 2. Ποιο σχήμα εμφανίστηκε πρώτο; Πάτησε F αν εμφανίστηκε πρώτα ο κύκλος και J αν εμφανίστηκε πρώτα το τετράγωνο, ή πάτησε το αντίστοιχο κουμπί στην οθόνη. Αν σου φάνηκαν ταυτόχρονα, απάντησε με βάση την εντύπωσή σου.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " από 2. Εμφανίστηκαν τα δύο σχήματα ταυτόχρονα; Πάτησε F για «Ταυτόχρονα» και J για «Διαδοχικά», ή πάτησε το αντίστοιχο κουμπί στην οθόνη.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "Σε κάθε δοκιμή κράτα το βλέμμα σου στον σταυρό. Η σύντομη επισήμανση ενός πλαισίου δεν λέει τίποτα για τη σειρά.",
        "Start practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Η εξάσκηση ολοκληρώθηκε. Σωστές απαντήσεις: ",
        " of 4 correct. Now 54 trials follow without feedback.": " από 4. Τώρα ακολουθούν 54 δοκιμές χωρίς ανατροφοδότηση.",
        "Start part 1": "Έναρξη του μέρους 1",
        "Start part 2": "Έναρξη του μέρους 2",
        "Repeat practice": "Επανάληψη της εξάσκησης",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "Το μέρος 1 ολοκληρώθηκε. Τώρα αλλάζει η ερώτηση.",
        "Done – thank you!": "Τελείωσες. Ευχαριστούμε!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Ετοιμάσου…",
        " of 2 · practice · trial ": " από 2 · εξάσκηση · δοκιμή ",
        " of 4": " από 4",
        " of 2 · trial ": " από 2 · δοκιμή ",
        " of 54": " από 54",
        // the feedback line
        "Correct": "Σωστό",
        "The circle came first.": "Ο κύκλος εμφανίστηκε πρώτος.",
        "The square came first.": "Το τετράγωνο εμφανίστηκε πρώτο.",
        "Both came at the same time.": "Εμφανίστηκαν ταυτόχρονα.",
        "They came one after the other.": "Εμφανίστηκαν διαδοχικά.",
        "No answer recorded": "Δεν καταγράφηκε απάντηση",
        "Too early – wait for both shapes": "Πολύ νωρίς. Περίμενε να εμφανιστούν και τα δύο",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή στη διάρκεια μιας δοκιμής άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή δεν μετρά. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Βεβαιώσου ότι η γκρίζα περιοχή και τα δύο κουμπιά απάντησης φαίνονται ολόκληρα και μετά συνέχισε.",
        "Continue": "Συνέχεια",
        // "End task" and its dialog, verbatim
        "End task": "Τερματισμός δοκιμασίας",
        "End the task? Your answers so far will then not count towards the class result.": "Τερματισμός της δοκιμασίας; Οι μέχρι τώρα απαντήσεις σου δεν θα μετρήσουν στο αποτέλεσμα της τάξης.",
        "Keep going": "Συνέχεια",
        "End": "Τερματισμός",
        "The question about ending appears after this trial.": "Η ερώτηση για τον τερματισμό θα εμφανιστεί μετά από αυτή τη δοκιμή."
    }),
    summary: section({
        "Prior entry: temporal order vs simultaneity judgments": "Prior entry: κρίσεις χρονικής σειράς και κρίσεις ταυτόχρονης εμφάνισης",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "You ended the task early.": "Τερμάτισες τη δοκιμασία πριν από το τέλος.",
        "This round does not count towards the class result.": "Αυτός ο γύρος δεν μετρά στο αποτέλεσμα της τάξης.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "Σειρά: μετατόπιση προς το επισημασμένο σχήμα",
        "Simultaneity: shift towards the marked shape": "Ταυτόχρονη εμφάνιση: μετατόπιση προς το επισημασμένο σχήμα",
        "At 0 ms: marked shape chosen first": "Στα 0 ms: επιλογή του επισημασμένου ως πρώτου",
        "Order correct at 100 and 133 ms": "Σωστή σειρά στα 100 και 133 ms",
        "missing": "λείπει",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "Οι απαντήσεις σου ανά χρονική διαφορά",
        "Onset difference:": "Χρονική διαφορά:",
        "marked shape first (+) or later (−) (ms)": "επισημασμένο σχήμα πρώτο (+) ή αργότερα (−) (ms)",
        "Marked shape first": "Επισημασμένο σχήμα πρώτο",
        "Answer ‘same time’": "Απάντηση «Ταυτόχρονα»",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "Όταν τα δύο σχήματα εμφανίζονταν ταυτόχρονα, επέλεξες ως πρώτο το σχήμα στο επισημασμένο πλαίσιο στο ",
        " % of the trials.": "% των δοκιμών.",
        "Across all onset differences, you chose the marked shape as if it had come ": "Σε όλες τις χρονικές διαφορές μαζί, επέλεγες το επισημασμένο σχήμα σαν να είχε εμφανιστεί ",
        " ms earlier.": " ms νωρίτερα.",
        " ms later.": " ms αργότερα.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "Σε όλες τις χρονικές διαφορές μαζί, οι κρίσεις σου για τη σειρά δεν ήταν μετατοπισμένες ούτε προς το επισημασμένο ούτε προς το άλλο σχήμα.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "Κατά μέσο όρο, οι απαντήσεις σου «Ταυτόχρονα» είχαν το κέντρο τους περίπου εκεί όπου το επισημασμένο σχήμα εμφανιζόταν ",
        " ms later": " ms αργότερα από το άλλο",
        " ms earlier": " ms νωρίτερα από το άλλο",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "Κατά μέσο όρο, οι απαντήσεις σου «Ταυτόχρονα» είχαν το κέντρο τους περίπου εκεί όπου τα δύο σχήματα εμφανίζονταν ακριβώς ταυτόχρονα.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Για την τιμή σου στις κρίσεις σειράς χρειάζονται περισσότερες αξιοποιήσιμες απαντήσεις: τουλάχιστον 3 σε κάθε χρονική διαφορά και συνολικά τουλάχιστον 40 από τις 54.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "Η τιμή σου στις κρίσεις σειράς δεν υπολογίζεται, επειδή στις μεγάλες χρονικές διαφορές (100 και 133 ms) δεν επέλεξες αρκετά συχνά το σχήμα που εμφανίστηκε πραγματικά πρώτο (κάτω από 75%). Ίσως αντιστράφηκαν κατά λάθος οι δύο απαντήσεις.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Η τιμή σου στις κρίσεις σειράς δεν υπολογίζεται, επειδή στη διάρκεια του μέρους άλλαξε ο ρυθμός ανανέωσης της οθόνης σου και οι χρονικές διαφορές δεν είναι πια συγκρίσιμες.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Για την τιμή σου στις κρίσεις ταυτόχρονης εμφάνισης χρειάζονται περισσότερες αξιοποιήσιμες απαντήσεις: τουλάχιστον 3 σε κάθε χρονική διαφορά και συνολικά τουλάχιστον 40 από τις 54.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "Η τιμή σου στις κρίσεις ταυτόχρονης εμφάνισης δεν υπολογίζεται, επειδή επέλεξες «Ταυτόχρονα» περίπου το ίδιο συχνά στις μικρές και στις μεγάλες χρονικές διαφορές. Από τέτοιες απαντήσεις δεν προκύπτει κέντρο.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Η τιμή σου στις κρίσεις ταυτόχρονης εμφάνισης δεν υπολογίζεται, επειδή στη διάρκεια του μέρους άλλαξε ο ρυθμός ανανέωσης της οθόνης σου και οι χρονικές διαφορές δεν είναι πια συγκρίσιμες.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Αυτή ήταν επανάληψη στην ίδια συσκευή. Οι τιμές σου εμφανίζονται εδώ, αλλά στο αποτέλεσμα της τάξης μετρά μόνο ο πρώτος γύρος."
    })
} satisfies TaskRuntimeCopyEntry
