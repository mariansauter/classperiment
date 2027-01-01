import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "Ταξινόμηση λέξεων",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "Ταξινόμησε κάθε λέξη στη μία από τις δύο πλευρές. Οι ονομασίες των κατηγοριών στο επάνω μέρος δείχνουν ποια πλευρά αντιστοιχεί σε κάθε κατηγορία. Απάντησε όσο πιο γρήγορα και σωστά μπορείς. Αν εμφανιστεί ένα X, διόρθωσε την απάντησή σου για να συνεχίσεις. Διάβασε προσεκτικά τις οδηγίες όταν αλλάζουν οι κατηγορίες. Τα μέρη είναι επτά. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "Πάτησε F για την αριστερή πλευρά και J για τη δεξιά ή, σε οθόνη αφής, τα δύο πλαϊνά κουμπιά.",
        "Total trials: 190 in 7 sections": "Σύνολο δοκιμών: 190 σε 7 μέρη"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "Σε αυτή τη δοκιμασία κάθε λέξη ανήκει σε μία μόνο από αυτές τις κατηγορίες. Ταξινόμησε τις λέξεις πάντα με βάση αυτή την αντιστοίχιση.",
        "Start the first section": "Έναρξη του πρώτου μέρους",
        "Back to the section": "Επιστροφή στο μέρος",
        "End run": "Τερματισμός δοκιμασίας",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "Τερματισμός της δοκιμασίας τώρα; Οι μέχρι τώρα απαντήσεις σου αποθηκεύονται, αλλά αν δεν ολοκληρωθούν και τα επτά μέρη, δεν υπολογίζεται δείκτης D.",
        "Continue the task": "Συνέχεια της δοκιμασίας",
        "Yes, end the run": "Ναι, τερματισμός",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "Οι κατηγορίες Blumen και Insekten άλλαξαν πλευρά. Οι κατηγορίες Angenehm και Unangenehm μένουν στην ίδια πλευρά.",
        "The sides for Λουλούδια and Έντομα are now swapped. Ευχάριστο and Δυσάρεστο keep their sides.": "Οι κατηγορίες Λουλούδια και Έντομα άλλαξαν πλευρά. Οι κατηγορίες Ευχάριστο και Δυσάρεστο μένουν στην ίδια πλευρά.",
        "When you are ready, start section 1 of 7.": "Ξεκίνησε το μέρος 1 από 7 όταν θέλεις.",
        "When you are ready, start section 2 of 7.": "Ξεκίνησε το μέρος 2 από 7 όταν θέλεις.",
        "When you are ready, start section 3 of 7.": "Ξεκίνησε το μέρος 3 από 7 όταν θέλεις.",
        "When you are ready, start section 4 of 7.": "Ξεκίνησε το μέρος 4 από 7 όταν θέλεις.",
        "When you are ready, start section 5 of 7.": "Ξεκίνησε το μέρος 5 από 7 όταν θέλεις.",
        "When you are ready, start section 6 of 7.": "Ξεκίνησε το μέρος 6 από 7 όταν θέλεις.",
        "When you are ready, start section 7 of 7.": "Ξεκίνησε το μέρος 7 από 7 όταν θέλεις.",
        "Start section 1": "Έναρξη μέρους 1",
        "Start section 2": "Έναρξη μέρους 2",
        "Start section 3": "Έναρξη μέρους 3",
        "Start section 4": "Έναρξη μέρους 4",
        "Start section 5": "Έναρξη μέρους 5",
        "Start section 6": "Έναρξη μέρους 6",
        "Start section 7": "Έναρξη μέρους 7",
        "Show the category overview": "Εμφάνιση όλων των κατηγοριών",
        "Section ": "Μέρος ",
        " of 7": " από 7",
        " of ": " από ",
        "Please sort the word to one of the two sides.": "Ταξινόμησε τη λέξη σε μία από τις δύο πλευρές.",
        "Wrong side": "Λάθος πλευρά",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή το κινητό βρέθηκε σε κατακόρυφη θέση. Αυτή η λέξη δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή το κινητό βρέθηκε σε κατακόρυφη θέση. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή δεν ήταν ενεργή. Αυτή η λέξη δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο ή δεν ήταν ενεργή. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "IAT: flowers and insects": "IAT: λουλούδια και έντομα",
        "Your observed D score is ": "Ο δείκτης D που προέκυψε από τις απαντήσεις σου είναι ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". Σε αυτή τη δοκιμασία, θετικές τιμές σημαίνουν πιο γρήγορες απαντήσεις για λουλούδια + ευχάριστο, αρνητικές τιμές πιο γρήγορες απαντήσεις για έντομα + ευχάριστο. Το αποτέλεσμα μπορεί να διαφέρει από τη μία φορά στην άλλη.",
        "No D score could be computed for your run:": "Δεν ήταν δυνατός ο υπολογισμός του δείκτη D για τη δοκιμασία σου:",
        "The run was ended early.": "Η δοκιμασία τερματίστηκε πριν από το τέλος.",
        "Too few usable answers after an interruption.": "Πολύ λίγες αξιοποιήσιμες απαντήσεις μετά από διακοπή.",
        "Too few usable answers because some answers took longer than 10 seconds.": "Πολύ λίγες αξιοποιήσιμες απαντήσεις, επειδή κάποιες χρειάστηκαν περισσότερα από 10 δευτερόλεπτα.",
        "Too many answers were faster than 300 ms.": "Πάρα πολλές απαντήσεις δόθηκαν σε λιγότερο από 300 ms.",
        "Too few usable answers in at least one combined section.": "Πολύ λίγες αξιοποιήσιμες απαντήσεις σε τουλάχιστον ένα συνδυαστικό μέρος.",
        "The answer times showed no measurable spread.": "Οι χρόνοι των απαντήσεων δεν είχαν μετρήσιμες διαφορές μεταξύ τους.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή. Αυτή η συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "D score": "Δείκτης D",
        "positive: faster for flowers + pleasant": "θετικός: πιο γρήγορα για λουλούδια + ευχάριστο",
        "Time A: flowers + pleasant": "Χρόνος A: λουλούδια + ευχάριστο",
        "Time B: insects + pleasant": "Χρόνος B: έντομα + ευχάριστο",
        "mean, incl. error correction": "μέσος όρος, με τη διόρθωση λαθών",
        "First answer wrong, A": "Πρώτη απάντηση λάθος, A",
        "First answer wrong, B": "Πρώτη απάντηση λάθος, B",
        "of the valid trials": "των έγκυρων δοκιμών",
        "Usable answers": "Αξιοποιήσιμες απαντήσεις",
        "of 120 in sections 3, 4, 6 and 7": "από 120 στα μέρη 3, 4, 6 και 7",
        "Your start: insects + pleasant together in sections 3 and 4.": "Στην αρχή: έντομα + ευχάριστο στην ίδια πλευρά, στα μέρη 3 και 4.",
        "Your start: flowers + pleasant together in sections 3 and 4.": "Στην αρχή: λουλούδια + ευχάριστο στην ίδια πλευρά, στα μέρη 3 και 4.",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "Οι χρόνοι μετρούν από την εμφάνιση της λέξης μέχρι τη σωστή απάντηση και περιλαμβάνουν τη διόρθωση μετά το X που δηλώνει λάθος. Απαντήσεις πάνω από 10 s και δοκιμές που εξαιρέθηκαν για τεχνικούς λόγους δεν υπολογίζονται."
    })
} satisfies TaskRuntimeCopyEntry
