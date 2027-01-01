import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "Υπάρχει το πρόσωπο;",
        "You search for a given face among other faces and decide whether it is there.": "Ψάχνεις ένα συγκεκριμένο πρόσωπο ανάμεσα σε άλλα και απαντάς αν υπάρχει.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "Πριν από κάθε μπλοκ βλέπεις το πρόσωπο που ψάχνεις. Μετά εμφανίζονται αρκετά πρόσωπα σε ανοιχτόχρωμο φόντο. Απάντησε αν το πρόσωπο είναι ανάμεσά τους («Υπάρχει» ή «Δεν υπάρχει»), όσο πιο γρήγορα και σωστά μπορείς. Χρησιμοποίησε τα δύο πεδία απάντησης κάτω από τα πρόσωπα ή τα πλήκτρα F και J. Αν πατήσεις ένα πρόσωπο, δεν συμβαίνει τίποτα. Πριν από την εξάσκηση θα δεις ποια πλευρά σημαίνει «Υπάρχει».",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "Πρώτα κάνεις 8 δοκιμές εξάσκησης και βλέπεις κάθε φορά τη σωστή απάντηση. Μετά ακολουθούν 4 μπλοκ των 16 δοκιμών, με διάλειμμα ανάμεσα στα μπλοκ. Στο τέλος μπορείς να πεις πώς σου φαίνονται δύο πρόσωπα. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Για αυτή τη δοκιμασία πρέπει να βλέπεις και να ξεχωρίζεις τα σύμβολα των προσώπων. Μπορείς να παραλείψεις τη δοκιμασία.",
        "8 practice trials, then 64 trials in 4 blocks": "8 δοκιμές εξάσκησης, μετά 64 δοκιμές σε 4 μπλοκ"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "Παράδειγμα με τέσσερα πρόσωπα",
        // the answer fields and the mapping (the specification's words)
        "Present": "Υπάρχει",
        "Absent": "Δεν υπάρχει",
        ": F (left field)": ": F (αριστερό πεδίο)",
        ": J (right field)": ": J (δεξί πεδίο)",
        ": left field": ": αριστερό πεδίο",
        ": right field": ": δεξί πεδίο",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "Σε αυτό το μπλοκ ψάξε αυτό το πρόσωπο.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "Απάντησε αν αυτό το πρόσωπο υπάρχει ανάμεσα στα άλλα, όσο πιο γρήγορα και σωστά μπορείς. Επίλεξε «Υπάρχει» ή «Δεν υπάρχει». Μπορεί να εμφανιστεί το πολύ μία φορά.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "Ακούμπησε τη συσκευή σου σε σταθερή επιφάνεια και κράτα αυτή τη σελίδα στο προσκήνιο σε όλη τη δοκιμασία.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Για αυτή τη δοκιμασία πρέπει να βλέπεις και να ξεχωρίζεις τα σύμβολα των προσώπων. Μπορείς να παραλείψεις τη δοκιμασία.",
        "Start the practice": "Έναρξη εξάσκησης",
        "Skip task": "Παράλειψη δοκιμασίας",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "Εξάσκηση: 4 δοκιμές με αυτό το πρόσωπο και μετά 4 με ένα άλλο. Μετά από κάθε δοκιμή βλέπεις τη σωστή απάντηση.",
        "Practice: now 4 trials with another face.": "Εξάσκηση: τώρα 4 δοκιμές με ένα άλλο πρόσωπο.",
        "Continue the practice": "Συνέχιση εξάσκησης",
        "The practice is over. Now the main part follows. There is no feedback any more.": "Η εξάσκηση ολοκληρώθηκε. Τώρα ακολουθεί το κύριο μέρος. Από εδώ και πέρα δεν υπάρχει ανατροφοδότηση.",
        "Block ": "Το μπλοκ ",
        " of 4 done. Take a break for as long as you like.": " από 4 ολοκληρώθηκε. Κάνε διάλειμμα όσο θέλεις.",
        "Start block ": "Έναρξη: μπλοκ ",
        " of 4": " από 4",
        "Get ready …": "Ετοιμάσου…",
        // the practice solution and the timeout note
        "Correct": "Σωστό",
        "Not correct": "Λάθος",
        "No answer recorded": "Δεν καταγράφηκε απάντηση",
        "The face was there.": "Το πρόσωπο υπήρχε.",
        "The face was not there.": "Το πρόσωπο δεν υπήρχε.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή στη διάρκεια μιας δοκιμής άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή δεν μετρά. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή το πεδίο αναζήτησης και τα δύο πεδία απάντησης δεν φαίνονταν ολόκληρα. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "Τέλος, δύο προαιρετικές ερωτήσεις για τα δύο πρόσωπα που έψαχνες.",
        "Question ": "Ερώτηση ",
        " of 2": " από 2",
        "How does this face seem to you?": "Πώς σου φαίνεται αυτό το πρόσωπο;",
        "very unfriendly": "πολύ εχθρικό",
        "very friendly": "πολύ φιλικό",
        "Save": "Αποθήκευση",
        "Skip": "Παράλειψη",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "Οπτική αναζήτηση συναισθηματικών προσώπων: σχηματικά πρόσωπα",
        "You skipped the task.": "Παρέλειψες τη δοκιμασία.",
        "Your participation is counted.": "Η συμμετοχή σου καταμετράται.",
        "Your search difference friendly − angry: at 4 faces": "Η δική σου διαφορά αναζήτησης (φιλικό − θυμωμένο): με 4 πρόσωπα",
        ", at 8 faces": ", με 8 πρόσωπα",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". Θετικές τιμές σημαίνουν ότι αυτή τη φορά βρήκες πιο γρήγορα το πρόσωπο με τη θυμωμένη όψη. Οι τιμές περιγράφουν μόνο αυτή τη συμμετοχή.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "Δεν υπάρχει ακόμη πλήρης σύγκριση της αναζήτησης. Για κάθε είδος στόχου και κάθε πλήθος προσώπων χρειάζονται τουλάχιστον 5 σωστές, έγκυρες απαντήσεις σε δοκιμές όπου ο στόχος υπάρχει.",
        "The task was ended early.": "Η δοκιμασία τερματίστηκε πριν από το τέλος.",
        "Your median response times with the face present (correct, valid answers only):": "Οι διάμεσοι των χρόνων αντίδρασής σου όταν το πρόσωπο υπήρχε (μόνο σωστές, έγκυρες απαντήσεις):",
        "Searched face": "Πρόσωπο που έψαχνες",
        "4 faces": "4 πρόσωπα",
        "8 faces": "8 πρόσωπα",
        "friendly-looking": "με φιλική όψη",
        "angry-looking": "με θυμωμένη όψη",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "Οι σωστές απαντήσεις σου ανά κελί, όταν το πρόσωπο υπήρχε και όταν δεν υπήρχε (αν δεν δόθηκε απάντηση μέσα σε 3 δευτερόλεπτα, η δοκιμή μετρά ως μη σωστή, ενώ οι πρόωρες απαντήσεις και οι δοκιμές με τεχνικό πρόβλημα δεν υπολογίζονται):",
        "Trials": "Δοκιμές",
        "Present · 4 faces": "Υπάρχει · 4 πρόσωπα",
        "Present · 8 faces": "Υπάρχει · 8 πρόσωπα",
        "Absent · 4 faces": "Δεν υπάρχει · 4 πρόσωπα",
        "Absent · 8 faces": "Δεν υπάρχει · 8 πρόσωπα",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "Οι έγκυρες δοκιμές για αυτό το κελί είναι ακόμη πολύ λίγες.",
        "This device had already started the task in this session; this run is kept apart.": "Η δοκιμασία είχε ήδη ξεκινήσει μία φορά σε αυτή τη συσκευή κατά την ίδια συνεδρία. Η νέα συμμετοχή καταγράφεται χωριστά.",
        "Of the ": "Από τις ",
        " main trials: ": " κύριες δοκιμές: ",
        " without an answer within 3 s, ": " χωρίς απάντηση μέσα σε 3 s, ",
        " technically invalid, ": " με τεχνικό πρόβλημα, ",
        " premature (under 150 ms).": " με πρόωρη απάντηση (κάτω από 150 ms).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "«με φιλική όψη»",
        "“angry-looking”": "«με θυμωμένη όψη»",
        "neutral (the other faces)": "ουδέτερο (τα άλλα πρόσωπα)",
        "Corners of the mouth up": "Γωνίες του στόματος προς τα επάνω",
        "Corners of the mouth down": "Γωνίες του στόματος προς τα κάτω",
        "Mouth straight": "Στόμα ίσιο",
        "Brows higher at the inside": "Φρύδια πιο ψηλά στην εσωτερική άκρη",
        "Brows lower at the inside": "Φρύδια πιο χαμηλά στην εσωτερική άκρη",
        "Brows horizontal": "Φρύδια οριζόντια",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "Συμβατικές ονομασίες για δικά μας σχέδια: το περίγραμμα, τα μάτια, η μύτη και το πάχος της γραμμής είναι ίδια. Τα δύο πρόσωπα που αναζητούνται διαφέρουν από τα άλλα στην καμπυλότητα του στόματος και στην κατεύθυνση των φρυδιών. Τα σχέδια δεν είναι σταθμισμένα. Στην αναζήτηση κάθε πρόσωπο είχε πλάτος 40 pixel CSS."
    })
} satisfies TaskRuntimeCopyEntry
