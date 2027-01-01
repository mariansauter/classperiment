import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "Χρώματα στη μνήμη",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "Απομνημόνευσε τα χρώματα και τις θέσεις τους. Μετά από μια μικρή παύση επισημαίνεται μία θέση. Βρες στον χρωματικό κύκλο, με όσο μεγαλύτερη ακρίβεια μπορείς, το χρώμα που υπήρχε εκεί και επιβεβαίωσε την επιλογή σου. Η ακρίβεια έχει μεγαλύτερη σημασία από την ταχύτητα. Έχεις στη διάθεσή σου έως 8 δευτερόλεπτα.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "Πρώτα δοκιμάζεις τον χρωματικό κύκλο και μετά κάνεις 6 δοκιμές εξάσκησης. Σε συνεδρία της τάξης, η εξήγηση και τα αποτελέσματα εμφανίζονται μόλις παρουσιαστούν στην τάξη.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "1 παράδειγμα χειρισμού, 6 δοκιμές εξάσκησης και μετά 48 δοκιμές σε 2 μπλοκ"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "Για αυτή τη δοκιμασία χρειάζεται να ξεχωρίζεις τα χρώματα μεταξύ τους. Μπορείς να την παραλείψεις.",
        "Start": "Έναρξη",
        "Skip task": "Παράλειψη δοκιμασίας",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "Δοκίμασε τον χρωματικό κύκλο. Εδώ το χρώμα-στόχος μένει ορατό. Πάτησε στην απόχρωση που ταιριάζει και μετά επίλεξε «Επιβεβαίωση χρώματος».",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "Μπορείς και να σύρεις κατά μήκος του δακτυλίου. Με το πληκτρολόγιο, η επιλογή ξεκινά από το επάνω μέρος του κύκλου και μετακινείται με τα πλήκτρα βέλους σε μικρά βήματα ή, μαζί με το Shift, σε μεγαλύτερα. Για επιβεβαίωση πάτησε το πλήκτρο Enter ή το πλήκτρο διαστήματος.",
        "Get ready …": "Ετοιμάσου…",
        "Try-out": "Παράδειγμα χειρισμού",
        "Practice": "Εξάσκηση",
        "Block ": "Μπλοκ ",
        " of 2": " από 2",
        "Colour wheel": "Χρωματικός κύκλος",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "Με τα πλήκτρα βέλους επιλέγεις χρώμα, με το πλήκτρο Enter ή το πλήκτρο διαστήματος επιβεβαιώνεις.",
        "Confirm colour": "Επιβεβαίωση χρώματος",
        "Target": "Στόχος",
        "Your colour": "Το χρώμα σου",
        "Deviation: ": "Απόκλιση: ",
        "° on the colour wheel": "° στον χρωματικό κύκλο",
        "No confirmed colour recorded": "Δεν καταγράφηκε επιβεβαιωμένο χρώμα",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "Επίλεξε ένα χρώμα στον κύκλο και επιβεβαίωσέ το μέσα σε 8 δευτερόλεπτα.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "Ακολουθούν 6 δοκιμές εξάσκησης με τον ρυθμό της κανονικής δοκιμασίας. Μετά από κάθε δοκιμή βλέπεις το χρώμα-στόχο, το χρώμα σου και την απόκλιση.",
        "Start practice": "Έναρξη εξάσκησης",
        "Now 48 trials follow. You will get a summary only at the end.": "Ακολουθούν 48 δοκιμές. Η σύνοψη εμφανίζεται μόνο στο τέλος.",
        "Short break. Continue when you are ready.": "Σύντομο διάλειμμα. Συνέχισε όταν θέλεις.",
        "Continue": "Συνέχεια",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή στη διάρκεια μιας δοκιμής άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Αυτή η δοκιμή δεν μετρά. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Αυτή η δοκιμή δεν μετρά. Συνέχισε όταν θέλεις.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή άλλαξε το μέγεθος του παραθύρου, η μεγέθυνση ή ο προσανατολισμός. Κράτα τη συσκευή ακίνητη και συνέχισε όταν θέλεις.",
        "The task paused because the page was in the background. Continue when you are ready.": "Η δοκιμασία σταμάτησε προσωρινά, επειδή η σελίδα ήταν στο παρασκήνιο. Συνέχισε όταν θέλεις.",
        "Done. Thank you.": "Τελείωσες. Ευχαριστούμε."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "Συνεχής αναφορά χρώματος: δύο ή έξι χρώματα",
        "Continuous colour report: two or four colours": "Συνεχής αναφορά χρώματος: δύο ή τέσσερα χρώματα",
        "You skipped the task. Your participation is counted.": "Παρέλειψες τη δοκιμασία. Η συμμετοχή σου καταμετράται.",
        "Your additional deviation with 6 colours is": "Η επιπλέον απόκλισή σου με 6 χρώματα είναι",
        "Your additional deviation with 4 colours is": "Η επιπλέον απόκλισή σου με 4 χρώματα είναι",
        ": the mean deviation on the colour wheel with six colours minus that with two.": ": η μέση απόκλιση στον χρωματικό κύκλο με έξι χρώματα μείον τη μέση απόκλιση με δύο.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": ": η μέση απόκλιση στον χρωματικό κύκλο με τέσσερα χρώματα μείον τη μέση απόκλιση με δύο.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "Η τιμή αφορά μόνο αυτή τη συμμετοχή σου. Μια τόσο σύντομη δοκιμασία δεν δείχνει ότι η μνήμη έχει σταθερό αριθμό θέσεων.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "Για τη σύγκριση χρειάζονται τουλάχιστον 16 επιβεβαιωμένες και τεχνικά έγκυρες απαντήσεις με δύο χρώματα και 16 με έξι χρώματα.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "Για τη σύγκριση χρειάζονται τουλάχιστον 16 επιβεβαιωμένες και τεχνικά έγκυρες απαντήσεις με δύο χρώματα και 16 με τέσσερα χρώματα.",
        "Additional deviation with 6 colours": "Επιπλέον απόκλιση με 6 χρώματα",
        "Additional deviation with 4 colours": "Επιπλέον απόκλιση με 4 χρώματα",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "η δοκιμασία παραλείφθηκε",
        "fewer than 16 valid answers with 2 or 6 colours": "λιγότερες από 16 έγκυρες απαντήσεις με 2 ή με 6 χρώματα",
        "fewer than 16 valid answers with 2 or 4 colours": "λιγότερες από 16 έγκυρες απαντήσεις με 2 ή με 4 χρώματα",
        "6 minus 2 colours": "6 μείον 2 χρώματα",
        "4 minus 2 colours": "4 μείον 2 χρώματα",
        "2 colours": "2 χρώματα",
        "6 colours": "6 χρώματα",
        "4 colours": "4 χρώματα",
        "mean deviation; valid": "μέση απόκλιση· έγκυρες απαντήσεις:",
        "of 24": "από 24",
        "Your answers by the size of the deviation (share of your valid answers)": "Οι απαντήσεις σου ανάλογα με το μέγεθος της απόκλισης (ποσοστό των έγκυρων απαντήσεών σου)",
        "Deviation": "Απόκλιση",
        "Omissions:": "Παραλείψεις:",
        "(2 colours),": "(2 χρώματα),",
        "(6 colours); technically invalid:": "(6 χρώματα)· εξαιρέθηκαν για τεχνικούς λόγους:",
        "(4 colours); technically invalid:": "(4 χρώματα)· εξαιρέθηκαν για τεχνικούς λόγους:",
        "(6 colours).": "(6 χρώματα).",
        "(4 colours).": "(4 χρώματα).",
        "Degrees refer to the colour wheel, not to visual angle.": "Οι μοίρες αφορούν τον χρωματικό κύκλο και όχι την οπτική γωνία."
    })
} satisfies TaskRuntimeCopyEntry
