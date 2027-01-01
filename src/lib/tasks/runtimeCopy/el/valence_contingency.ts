import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "Γρήγορη ταξινόμηση λέξεων",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "Απάντησε όσο πιο γρήγορα και σωστά μπορείς αν η κάτω λέξη δηλώνει κάτι ευχάριστο ή δυσάρεστο. Πριν από αυτήν εμφανίζεται κάθε φορά μια σειρά γραμμάτων χωρίς νόημα. Απάντησε για την κάτω λέξη. Τα πλήκτρα φαίνονται στο κάτω μέρος της οθόνης.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "Αντί για τα πλήκτρα μπορείς να πατάς τις δύο περιοχές στο κάτω μέρος της οθόνης. Όσο εμφανίζονται οι λέξεις, κράτα αυτή τη σελίδα στο προσκήνιο. Μπορείς να παραλείψεις τη δοκιμασία οποιαδήποτε στιγμή.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 δοκιμές εξάσκησης, μετά 3 μπλοκ με 48 δοκιμές το καθένα και 4 σύντομες ερωτήσεις"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "Ευχάριστο",
        "Unpleasant": "Δυσάρεστο",
        "pleasant": "ευχάριστη",
        "unpleasant": "δυσάρεστη",
        "left": "αριστερά",
        "right": "δεξιά",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F ή αριστερή περιοχή: ευχάριστο. J ή δεξιά περιοχή: δυσάρεστο.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F ή αριστερή περιοχή: δυσάρεστο. J ή δεξιά περιοχή: ευχάριστο.",
        "Left area: pleasant. Right area: unpleasant.": "Αριστερή περιοχή: ευχάριστο. Δεξιά περιοχή: δυσάρεστο.",
        "Left area: unpleasant. Right area: pleasant.": "Αριστερή περιοχή: δυσάρεστο. Δεξιά περιοχή: ευχάριστο.",
        // the start screen
        "These six words appear. Sort each one into its category:": "Εμφανίζονται αυτές οι έξι λέξεις. Για κάθε λέξη απάντησε σε ποια κατηγορία ανήκει:",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "Πρώτα 12 δοκιμές εξάσκησης με το σύμβολο XXXX, μετά 3 μπλοκ με 48 δοκιμές το καθένα και 4 σύντομες ερωτήσεις.",
        "Start 12 practice trials": "Έναρξη 12 δοκιμών εξάσκησης",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "Εξάσκηση",
        "Trial ": "Δοκιμή ",
        " of 12": " από 12",
        "Block ": "Μπλοκ ",
        " of 3": " από 3",
        " of 48": " από 48",
        // the specification's feedback
        "Wrong category": "Λάθος κατηγορία",
        "No answer": "Χωρίς απάντηση",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "Η εξάσκηση ολοκληρώθηκε.",
        " of 12 correct and in time": " από 12 σωστά και μέσα στον χρόνο",
        "For these words the answer did not fit or came too late:": "Σε αυτές τις λέξεις η απάντηση δεν ταίριαζε ή δόθηκε πολύ αργά:",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "Μερικές απαντήσεις δόθηκαν σε λιγότερο από 200 ms, πολύ γρήγορα για να μετρήσουν. Απάντησε αφού διαβάσεις την κάτω λέξη.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "Σε μερικές δοκιμές υπήρξε τεχνικό πρόβλημα (η σελίδα ήταν στο παρασκήνιο, ένα άλλο παράθυρο ήταν στο προσκήνιο, άλλαξε το παράθυρο ή η εμφάνιση δεν είχε σταθερό ρυθμό). Οι δοκιμές αυτές δεν μετρούν εδώ.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "Αν σε δυσκολεύουν οι λέξεις ή η δοκιμασία, μπορείς να πατήσεις «Παράλειψη δοκιμασίας». Δεν υπάρχει κανένα πρόβλημα.",
        "The words and their categories:": "Οι λέξεις και οι κατηγορίες τους:",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "Στο κύριο μέρος εμφανίζεται επάνω μια σειρά γραμμάτων αντί για XXXX. Συνέχισε να απαντάς για την κάτω λέξη. 3 μπλοκ με 48 δοκιμές το καθένα και διάλειμμα ανάμεσα στα μπλοκ.",
        "Start main task": "Έναρξη κύριου μέρους",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "Διάλειμμα. Όταν θέλεις, πάτησε «Συνέχεια».",
        "Next: block ": "Ακολουθεί: μπλοκ ",
        " of 3.": " από 3.",
        "Continue": "Συνέχεια",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "Στο τέλος ακολουθούν τέσσερις σύντομες ερωτήσεις για τις σειρές γραμμάτων, έως 6 δευτερόλεπτα η καθεμία.",
        "Question ": "Ερώτηση ",
        " of 4": " από 4",
        "Which kind of word followed more often?": "Τι είδους λέξη ακολουθούσε πιο συχνά;",
        "don't know": "δεν ξέρω",
        "Keys 1 to 3, or the arrow keys and Enter.": "Πλήκτρα 1 έως 3, ή πλήκτρα βέλους και Enter.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "Η δοκιμασία σταμάτησε προσωρινά: η σελίδα ήταν στο παρασκήνιο, ένα άλλο παράθυρο ήταν στο προσκήνιο ή άλλαξε το μέγεθος του παραθύρου ή η μεγέθυνση κατά τη διάρκεια μιας δοκιμής. Αυτή η δοκιμή δεν μετρά. Πάτησε «Συνέχεια» για την επόμενη δοκιμή.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή ένα άλλο παράθυρο ήταν στο προσκήνιο. Η τελευταία απάντησή σου αποθηκεύτηκε. Πάτησε «Συνέχεια» για την επόμενη δοκιμή.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή ένα άλλο παράθυρο ήταν στο προσκήνιο. Πάτησε «Συνέχεια» για την επόμενη δοκιμή.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή ένα άλλο παράθυρο ήταν στο προσκήνιο. Πάτησε «Συνέχεια» για την επόμενη ερώτηση.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή ένα άλλο παράθυρο ήταν στο προσκήνιο. Πάτησε «Συνέχεια» για να εμφανιστεί ξανά η ερώτηση.",
        "Resume": "Συνέχεια",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε.",
        // "Skip task" and its question
        "Skip task": "Παράλειψη δοκιμασίας",
        "Skip the task? Your run is then not part of the class results.": "Παράλειψη δοκιμασίας; Αν την παραλείψεις, οι απαντήσεις σου δεν θα περιλαμβάνονται στα αποτελέσματα της τάξης.",
        "Back to the task": "Επιστροφή στη δοκιμασία",
        "The question follows after this trial.": "Η ερώτηση για την παράλειψη εμφανίζεται μετά από αυτή τη δοκιμή.",
        "You can confirm skipping after this question.": "Μπορείς να επιβεβαιώσεις την παράλειψη μετά από αυτή την ερώτηση."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "Μάθηση συνάφειας με συναισθηματικό σθένος: προβλέψιμες κατηγορίες λέξεων",
        "You skipped the task. This run gives no values and is not part of the class results.": "Παρέλειψες τη δοκιμασία. Δεν προκύπτουν τιμές και η συμμετοχή αυτή δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Η νέα συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "Σε περισσότερες από 7 δοκιμές υπήρξε τεχνικό πρόβλημα (η σελίδα ήταν στο παρασκήνιο, ένα άλλο παράθυρο ήταν στο προσκήνιο, άλλαξε το παράθυρο ή η εμφάνιση δεν είχε σταθερό ρυθμό). Γι’ αυτό οι απαντήσεις σου δεν περιλαμβάνονται στη σύγκριση με την τάξη.",
        // the specification's main value
        "Additional time for rare combinations: ": "Επιπλέον χρόνος στους σπάνιους συνδυασμούς: ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "Για κάθε σειρά γραμμάτων: η διάμεσος των σωστών απαντήσεών σου στους σπάνιους συνδυασμούς μείον τη διάμεσο στους συχνούς (μπλοκ 2 και 3). Μετά υπολογίζεται ο μέσος όρος των τεσσάρων διαφορών. Το αρνητικό πρόσημο σημαίνει πιο γρήγορες απαντήσεις στους σπάνιους συνδυασμούς.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "Για πλήρη σύγκριση των χρόνων αντίδρασης δεν υπάρχουν αρκετές σωστές απαντήσεις και στις τέσσερις σειρές γραμμάτων.",
        "Frequent combination": "Συχνός συνδυασμός",
        "Rare combination": "Σπάνιος συνδυασμός",
        "mean of four medians": "μέσος όρος τεσσάρων διαμέσων",
        "Errors, frequent": "Λάθη (συχνοί)",
        "Errors, rare": "Λάθη (σπάνιοι)",
        "blocks 2 and 3": "μπλοκ 2 και 3",
        "No answer in time": "Εκτός χρόνου",
        "blocks 2 and 3, of 96": "μπλοκ 2 και 3, από 96",
        "Under 200 ms": "Κάτω από 200 ms",
        "logged, not scored": "καταγράφονται, δεν μετρούν",
        "Rare − frequent, category named": "Σπάνιοι − συχνοί, κατηγορία που κατονομάστηκε",
        "Rare − frequent, category not named": "Σπάνιοι − συχνοί, κατηγορία που δεν κατονομάστηκε",
        " of 4 letter strings": " από 4 σειρές γραμμάτων",
        "Block 1 (lead-in, not in the main value): ": "Μπλοκ 1 (αρχή της μάθησης, δεν περιλαμβάνεται στην κύρια τιμή): ",
        "Block 2: ": "Μπλοκ 2: ",
        "Block 3: ": "Μπλοκ 3: ",
        "frequent ": "συχνοί ",
        " · rare ": " · σπάνιοι ",
        "Your four letter strings": "Οι τέσσερις σειρές γραμμάτων που είδες",
        "Letter string": "Σειρά γραμμάτων",
        "Mostly followed by": "Τι ακολουθούσε συνήθως",
        "Your answer": "Η απάντησή σου",
        "Fits?": "Ταιριάζει;",
        "pleasant words": "ευχάριστες λέξεις",
        "unpleasant words": "δυσάρεστες λέξεις",
        "pleasant": "ευχάριστη",
        "unpleasant": "δυσάρεστη",
        "don't know": "δεν ξέρω",
        "no answer": "χωρίς απάντηση",
        "fits": "ταιριάζει",
        "does not fit": "δεν ταιριάζει",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "Αν κάποιες απαντήσεις λείπουν ή είναι λανθασμένες, αυτό δεν αποδεικνύει ότι η μάθηση έγινε χωρίς επίγνωση.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "Οι τιμές αυτές περιγράφουν μόνο αυτή τη συμμετοχή. Δεν αποτελούν διάγνωση και δεν δείχνουν αν μια σειρά γραμμάτων σου αρέσει περισσότερο ή λιγότερο."
    })
} satisfies TaskRuntimeCopyEntry
