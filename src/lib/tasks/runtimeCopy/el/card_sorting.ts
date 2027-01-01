import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "Ταξινόμηση καρτών",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "Τέσσερις κάρτες αναφοράς βρίσκονται στη σειρά. Κάτω από αυτές εμφανίζεται κάθε φορά μία νέα κάρτα.",
        "Put each new card on the key card where you think it belongs.": "Βάλε κάθε νέα κάρτα στην κάρτα αναφοράς με την οποία πιστεύεις ότι ταιριάζει.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "Δεν μπορούμε να σου πούμε με ποιον τρόπο ταιριάζουν οι κάρτες. Μετά από κάθε κάρτα βλέπεις μόνο αν η απάντηση ήταν σωστή ή λάθος. Με αυτή την πληροφορία προσπάθησε να ταξινομήσεις σωστά όσο περισσότερες κάρτες μπορείς.",
        "Tap the key card.": "Πάτησε την κάρτα αναφοράς.",
        "Click the key card or press 1–4.": "Πάτησε την κάρτα αναφοράς ή ένα από τα πλήκτρα 1–4.",
        "Take your time: only correct sorting counts, not speed.": "Μη βιάζεσαι. Μετρά μόνο η σωστή ταξινόμηση, όχι η ταχύτητα.",
        "If you do not answer for ": "Αν δεν απαντήσεις μέσα σε ",
        " seconds, the next card appears.": " δευτερόλεπτα, εμφανίζεται η επόμενη κάρτα.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "Στην εξάσκηση κάθε κάρτα είναι ίδια με μία κάρτα αναφοράς. Βάλε την στην όμοιά της.",
        "At most ": "Το πολύ ",
        " cards. The task ends on its own.": " κάρτες. Η δοκιμασία τελειώνει από μόνη της."
    }),
    runner: section(
        {
            "Key cards": "Κάρτες αναφοράς",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "Σωστό",
            "Wrong": "Λάθος",
            "No response": "Χωρίς απάντηση"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "Κάρτα αναφοράς ",
            "Card to sort: ": "Κάρτα προς ταξινόμηση: ",
            "Example: key cards ": "Παράδειγμα. Κάρτες αναφοράς: ",
            "; card to sort: ": ". Κάρτα προς ταξινόμηση: ",
            // every card: number, colour and shape
            "one red triangle": "ένα κόκκινο τρίγωνο",
            "two red triangles": "δύο κόκκινα τρίγωνα",
            "three red triangles": "τρία κόκκινα τρίγωνα",
            "four red triangles": "τέσσερα κόκκινα τρίγωνα",
            "one green triangle": "ένα πράσινο τρίγωνο",
            "two green triangles": "δύο πράσινα τρίγωνα",
            "three green triangles": "τρία πράσινα τρίγωνα",
            "four green triangles": "τέσσερα πράσινα τρίγωνα",
            "one yellow triangle": "ένα κίτρινο τρίγωνο",
            "two yellow triangles": "δύο κίτρινα τρίγωνα",
            "three yellow triangles": "τρία κίτρινα τρίγωνα",
            "four yellow triangles": "τέσσερα κίτρινα τρίγωνα",
            "one blue triangle": "ένα μπλε τρίγωνο",
            "two blue triangles": "δύο μπλε τρίγωνα",
            "three blue triangles": "τρία μπλε τρίγωνα",
            "four blue triangles": "τέσσερα μπλε τρίγωνα",
            "one red star": "ένα κόκκινο αστέρι",
            "two red stars": "δύο κόκκινα αστέρια",
            "three red stars": "τρία κόκκινα αστέρια",
            "four red stars": "τέσσερα κόκκινα αστέρια",
            "one green star": "ένα πράσινο αστέρι",
            "two green stars": "δύο πράσινα αστέρια",
            "three green stars": "τρία πράσινα αστέρια",
            "four green stars": "τέσσερα πράσινα αστέρια",
            "one yellow star": "ένα κίτρινο αστέρι",
            "two yellow stars": "δύο κίτρινα αστέρια",
            "three yellow stars": "τρία κίτρινα αστέρια",
            "four yellow stars": "τέσσερα κίτρινα αστέρια",
            "one blue star": "ένα μπλε αστέρι",
            "two blue stars": "δύο μπλε αστέρια",
            "three blue stars": "τρία μπλε αστέρια",
            "four blue stars": "τέσσερα μπλε αστέρια",
            "one red cross": "ένας κόκκινος σταυρός",
            "two red crosses": "δύο κόκκινοι σταυροί",
            "three red crosses": "τρεις κόκκινοι σταυροί",
            "four red crosses": "τέσσερις κόκκινοι σταυροί",
            "one green cross": "ένας πράσινος σταυρός",
            "two green crosses": "δύο πράσινοι σταυροί",
            "three green crosses": "τρεις πράσινοι σταυροί",
            "four green crosses": "τέσσερις πράσινοι σταυροί",
            "one yellow cross": "ένας κίτρινος σταυρός",
            "two yellow crosses": "δύο κίτρινοι σταυροί",
            "three yellow crosses": "τρεις κίτρινοι σταυροί",
            "four yellow crosses": "τέσσερις κίτρινοι σταυροί",
            "one blue cross": "ένας μπλε σταυρός",
            "two blue crosses": "δύο μπλε σταυροί",
            "three blue crosses": "τρεις μπλε σταυροί",
            "four blue crosses": "τέσσερις μπλε σταυροί",
            "one red circle": "ένας κόκκινος κύκλος",
            "two red circles": "δύο κόκκινοι κύκλοι",
            "three red circles": "τρεις κόκκινοι κύκλοι",
            "four red circles": "τέσσερις κόκκινοι κύκλοι",
            "one green circle": "ένας πράσινος κύκλος",
            "two green circles": "δύο πράσινοι κύκλοι",
            "three green circles": "τρεις πράσινοι κύκλοι",
            "four green circles": "τέσσερις πράσινοι κύκλοι",
            "one yellow circle": "ένας κίτρινος κύκλος",
            "two yellow circles": "δύο κίτρινοι κύκλοι",
            "three yellow circles": "τρεις κίτρινοι κύκλοι",
            "four yellow circles": "τέσσερις κίτρινοι κύκλοι",
            "one blue circle": "ένας μπλε κύκλος",
            "two blue circles": "δύο μπλε κύκλοι",
            "three blue circles": "τρεις μπλε κύκλοι",
            "four blue circles": "τέσσερις μπλε κύκλοι"
        }
    ),
    summary: section({
        "Total Errors": "Σύνολο λαθών",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "Χωρίς απάντηση: ",
        "Perseverative Errors": "Λάθη εμμονής",
        "kept to a wrong rule": "επιμονή σε λάθος κανόνα",
        "Categories Completed": "Ολοκληρωμένες κατηγορίες",
        "Cards to 1st Category": "Κάρτες έως την 1η κατηγορία",
        "Lost the Rule": "Απώλεια του κανόνα",
        "error after a correct run": "λάθος μετά από συνεχόμενες σωστές",
        "Cards Shown": "Κάρτες που εμφανίστηκαν",
        "Errors per Category": "Λάθη ανά κατηγορία",
        "Color": "Χρώμα",
        "Shape": "Σχήμα",
        "Number": "Αριθμός",
        "Completed categories only.": "Μόνο ολοκληρωμένες κατηγορίες.",
        // results of version 1.0
        "Perseverative": "Εμμονής"
    })
} satisfies TaskRuntimeCopyEntry
