import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "Χρονική προεξόφληση",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "Φαντάσου ότι μπορείς να επιλέξεις ανάμεσα σε 500 € τώρα και 1.000 € μετά από κάποιον χρόνο αναμονής. Σε αυτό το νοητικό πείραμα και οι δύο πληρωμές είναι βέβαιες και δεν υπάρχουν χρεώσεις. Τα ποσά δεν θα καταβληθούν στην πραγματικότητα.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "Επίλεξε πέντε φορές στη σειρά αυτό που θα προτιμούσες. Ο χρόνος αναμονής αλλάζει ανάλογα με τις απαντήσεις σου. Δεν υπάρχουν σωστές και λάθος απαντήσεις.",
        "How to respond": "Πώς απαντάς",
        "Choose a card, then confirm": "Επίλεξε μια κάρτα και μετά επιβεβαίωσε",
        "Total decisions: 5": "Σύνολο αποφάσεων: 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "Πριν ξεκινήσεις: θα καταβληθούν τα ποσά στην πραγματικότητα;",
        "Yes": "Ναι",
        "No": "Όχι",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "Όχι. Τα ποσά είναι υποθετικά και δεν θα καταβληθεί τίποτα. Αποφάσισε σαν να ήταν πραγματικές οι πληρωμές.",
        "What would you prefer?": "Τι θα προτιμούσες;",
        "€500 now": "500 € τώρα",
        "€1,000 in": "1.000 € σε",
        "Confirm choice": "Επιβεβαίωση επιλογής",
        "Your five decisions are complete.": "Οι πέντε αποφάσεις σου ολοκληρώθηκαν.",
        "€500 now or €1,000 later?": "500 € τώρα ή 1.000 € αργότερα;",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "ώρα", "hours": "ώρες",
        "day": "ημέρα", "days": "ημέρες",
        "week": "εβδομάδα", "weeks": "εβδομάδες",
        "month": "μήνα", "months": "μήνες",
        "year": "έτος", "years": "χρόνια"
    }, {
        "Decision ": "Απόφαση ",
        " of 5": " από 5"
    }),
    summary: section({
        "Equivalence delay": "Χρόνος ισοδυναμίας",
        "€1,000 later is worth about as much as €500 now": "1.000 € αργότερα αξίζουν περίπου όσο 500 € τώρα",
        "Lower limit of the scale": "Κάτω όριο της κλίμακας",
        "Upper limit of the scale": "Άνω όριο της κλίμακας",
        "Later chosen": "Επιλογή «αργότερα»",
        "of 5": "από 5",
        "decisions for €1,000 later": "αποφάσεις για 1.000 € αργότερα",
        "Discount Rate": "Ρυθμός προεξόφλησης",
        "/day": "/ημέρα",
        "k per day, hyperbolic model V = A / (1 + kD)": "k ανά ημέρα, μοντέλο υπερβολικής προεξόφλησης V = A / (1 + kD)",
        "hour": "ώρα", "hours": "ώρες",
        "day": "ημέρα", "days": "ημέρες",
        "week": "εβδομάδα", "weeks": "εβδομάδες",
        "month": "μήνα", "months": "μήνες",
        "year": "έτος", "years": "χρόνια"
    })
} satisfies TaskRuntimeCopyEntry
