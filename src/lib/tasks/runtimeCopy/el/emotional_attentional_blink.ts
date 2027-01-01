import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "Δύο λέξεις που ξεχωρίζουν",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "Κράτα στη μνήμη σου τις δύο φωτεινές λέξεις με τη σειρά που εμφανίζονται. Στο τέλος κάθε σειράς επίλεξε πρώτα την πρώτη και μετά τη δεύτερη φωτεινή λέξη. Αν δεν αναγνώρισες κάποια λέξη, επίλεξε «Δεν ξέρω». Πρόσεχε και τις δύο λέξεις.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "Στο κέντρο ενός γκρι πεδίου εμφανίζονται λέξεις πολύ γρήγορα η μία μετά την άλλη. Οι περισσότερες είναι μαύρες και δύο είναι φωτεινές (λευκές). Μετά από κάθε σειρά εμφανίζονται τέσσερις λέξεις για κάθε ερώτηση: πάτησε το ψηφίο 1–4 ή την ίδια τη λέξη. Το 5 ή το κουμπί από κάτω σημαίνει «Δεν ξέρω». Έχεις έως 3 δευτερόλεπτα για κάθε ερώτηση και μετρά η πρώτη επιλογή.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "Πρώτα κάνεις 8 δοκιμές εξάσκησης. Μετά από κάθε δοκιμή βλέπεις για λίγο τις δύο φωτεινές λέξεις και τις επιλογές σου. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "8 practice trials, then 48 trials in 2 blocks": "8 δοκιμές εξάσκησης, μετά 48 δοκιμές σε 2 μπλοκ"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "Οι περισσότερες λέξεις: μαύρες",
        "The two words to remember: bright": "Οι δύο λέξεις που πρέπει να θυμάσαι: φωτεινές",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Ακούμπησε τη συσκευή σου σε σταθερή επιφάνεια. Μην αλλάξεις τη φωτεινότητα και τις ρυθμίσεις της οθόνης κατά τη διάρκεια της δοκιμασίας.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "Η δοκιμασία περιέχει λέξεις σχετικές με φόβο, συγκρούσεις και πόνο. Μπορείς να την παραλείψεις.",
        "Start 8 practice trials": "Έναρξη 8 δοκιμών εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        "Get ready …": "Ετοιμάσου…",
        "Practice trial ": "Δοκιμή εξάσκησης ",
        " of 8": " από 8",
        "Trial ": "Δοκιμή ",
        " of 48": " από 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "Ποια ήταν η πρώτη φωτεινή λέξη;",
        "Which was the second bright word?": "Ποια ήταν η δεύτερη φωτεινή λέξη;",
        "Don’t know": "Δεν ξέρω",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "Πρώτη φωτεινή λέξη",
        "Second bright word": "Δεύτερη φωτεινή λέξη",
        "Your choice: ": "Η επιλογή σου: ",
        "no answer": "χωρίς απάντηση",
        "First bright word: ": "Πρώτη φωτεινή λέξη: ",
        "Second bright word: ": "Δεύτερη φωτεινή λέξη: ",
        ". Your choice: ": ". Η επιλογή σου: ",
        "No answer recorded": "Δεν καταγράφηκε απάντηση",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "Η εξάσκηση ολοκληρώθηκε. Ακολουθούν 48 δοκιμές, με ένα σύντομο διάλειμμα μετά τις πρώτες 24. Από εδώ και πέρα δεν εμφανίζεται η λύση.",
        "Start 48 trials": "Έναρξη 48 δοκιμών",
        "Short break. Continue when you are ready.": "Σύντομο διάλειμμα. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "Η γρήγορη σειρά λέξεων δεν μπόρεσε να εμφανιστεί με ακρίβεια. Κλείσε άλλα ανοιχτά παράθυρα ή δοκίμασε σε άλλη συσκευή.",
        "Turn off power-saving mode.": "Απενεργοποίησε τη λειτουργία εξοικονόμησης ενέργειας.",
        "Try again": "Δοκίμασε ξανά",
        "Skip today": "Παράλειψη για σήμερα",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Η γρήγορη σειρά λέξεων δεν εμφανίστηκε με σταθερό ρυθμό. Κλείσε άλλα παράθυρα, απενεργοποίησε τη λειτουργία εξοικονόμησης ενέργειας και κράτα αυτή τη σελίδα στο προσκήνιο.",
        "Continue when you are ready.": "Συνέχισε όταν θέλεις.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή κατά τη σειρά λέξεων άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή δεν μετρά. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή κατά τη σειρά λέξεων άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή εξάσκησης θα εμφανιστεί ξανά. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Αυτή η δοκιμή εξάσκησης θα εμφανιστεί ξανά. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Συνέχισε όταν θέλεις.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή το γκρι πεδίο δεν φαινόταν ολόκληρο. Κλείσε ό,τι το καλύπτει και συνέχισε όταν θέλεις.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "Μίκρυνε πρώτα τη σελίδα στο κανονικό της μέγεθος, ώστε να χωρά στην οθόνη ολόκληρο το γκρι πεδίο.",
        "To continue, set the zoom back to how it was when this block began.": "Για να συνεχίσεις, επανάφερε τη μεγέθυνση όπως ήταν στην αρχή αυτού του μπλοκ.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "Συναισθηματικός βλεφαρισμός της προσοχής (attentional blink): δεύτερη λέξη-στόχος",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "Αναγνώριση της δεύτερης λέξης όταν η πρώτη ήταν σωστή, αρνητικές μείον ουδέτερες: στο Lag 3",
        "points, at Lag 8": "ποσοστιαίες μονάδες, στο Lag 8",
        "points. The values describe this run only.": "ποσοστιαίες μονάδες. Οι τιμές αφορούν μόνο αυτή τη συμμετοχή σου.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "Η οθόνη έδειχνε λιγότερα από 50 καρέ το δευτερόλεπτο. Η γρήγορη σειρά λέξεων δεν μπορούσε να εμφανιστεί με ακρίβεια και γι’ αυτό η δοκιμασία τελείωσε νωρίτερα.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "Η σύγκριση δεν είναι ακόμη πλήρης. Σε καθεμία από τις τέσσερις συνθήκες χρειάζονται τουλάχιστον 8 δοκιμές με σωστή την πρώτη λέξη.",
        "The task was ended early.": "Η δοκιμασία τερματίστηκε πριν από το τέλος.",
        "Lag 3: negative − neutral": "Lag 3: αρνητικές − ουδέτερες",
        "Lag 8: negative − neutral": "Lag 8: αρνητικές − ουδέτερες",
        "Difference of the two": "Διαφορά των δύο",
        "points": "ποσ. μονάδες",
        "second word given a correct first word": "δεύτερη λέξη με σωστή την πρώτη",
        "Lag 3 minus Lag 8": "Lag 3 μείον Lag 8",
        "Technical failures": "Τεχνικά σφάλματα",
        "of": "από",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "Οι απαντήσεις σου ανά συνθήκη: η δεύτερη λέξη σωστή στις δοκιμές με σωστή την πρώτη (με το πλήθος αυτών των δοκιμών), η πρώτη λέξη σωστή και η δεύτερη λέξη σωστή σε όλες τις δοκιμές που μετρούν.",
        "Condition": "Συνθήκη",
        "2nd | 1st correct": "2η | 1η σωστή",
        "1st word": "1η λέξη",
        "2nd word": "2η λέξη",
        "Negative, Lag 3": "Αρνητική, Lag 3",
        "Negative, Lag 8": "Αρνητική, Lag 8",
        "Neutral, Lag 3": "Ουδέτερη, Lag 3",
        "Neutral, Lag 8": "Ουδέτερη, Lag 8",
        "“Don’t know”: first word": "«Δεν ξέρω»: πρώτη λέξη",
        ", second word": ", δεύτερη λέξη",
        ". No answer within 3 s: first word": ". Χωρίς απάντηση μέσα σε 3 s: πρώτη λέξη",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "Με τέσσερις επιλογές, οι απαντήσεις στην τύχη είναι σωστές περίπου στο 25% των περιπτώσεων. Το ποσοστό αυτό είναι σημείο αναφοράς και όχι εκτίμηση για το πόσο απάντησες εσύ στην τύχη. Μια δοκιμή με λανθασμένη πρώτη λέξη λείπει μόνο από τη στήλη «2η | 1η σωστή». Οι δοκιμές που εξαιρέθηκαν για τεχνικούς λόγους δεν μετρούν."
    })
} satisfies TaskRuntimeCopyEntry
