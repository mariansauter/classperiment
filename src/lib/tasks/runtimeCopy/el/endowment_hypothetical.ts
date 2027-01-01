import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "Ένα αντικείμενο και η τιμή του"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Σχέδιο: ένα σκούρο γκρι σημειωματάριο A5 σε όρθια θέση, με πιο σκούρα ράχη αριστερά και ανοιχτό γκρι άκρο σελίδων δεξιά",
        "Amount in euros": "Ποσό σε ευρώ",
        "Or choose an alternative answer:": "Ή επίλεξε μια άλλη απάντηση:",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "Γράψε ένα ποσό από 0 έως 1000 € ή επίλεξε την απάντηση που ταιριάζει.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "Γράψε έναν αριθμό με το πολύ δύο δεκαδικά ψηφία και χωρίς διαχωριστικό χιλιάδων.",
        "After you press “Continue”, the answer can no longer be changed.": "Αφού πατήσεις «Συνέχεια», η απάντηση δεν αλλάζει πια.",
        "Your role": "Ο ρόλος σου",
        "Thank you. This run ends here; no price is recorded.": "Ευχαριστούμε. Η δοκιμασία τελειώνει εδώ και δεν καταγράφεται τιμή.",
        "The object and your role": "Το αντικείμενο και ο ρόλος σου",
        "A question about your role": "Μια ερώτηση για τον ρόλο σου",
        "Your price": "Η τιμή σου",
        "One last question": "Μια τελευταία ερώτηση",
        "Continue": "Συνέχεια",
        "Thank you. Your answers are saved.": "Ευχαριστούμε. Οι απαντήσεις σου αποθηκεύτηκαν."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Σχέδιο: ένα σκούρο γκρι σημειωματάριο A5 σε όρθια θέση, με πιο σκούρα ράχη αριστερά και ανοιχτό γκρι άκρο σελίδων δεξιά",
        "Endowment effect: hypothetical valuations": "Επίδραση της κατοχής (endowment effect): υποθετικές αποτιμήσεις",
        "“My amount is above 1000 €”": "«Το ποσό μου είναι πάνω από 1000 €»",
        "“I would not give it up for any amount of money”": "«Δεν θα το έδινα για κανένα χρηματικό ποσό»",
        "“I do not want to give an amount”": "«Δεν θέλω να αναφέρω ποσό»",
        "“I would not buy it” (a highest buying price of 0 €)": "«Δεν θα το αγόραζα» (ανώτατη τιμή αγοράς 0 €)",
        "Your imagined role": "Ο υποθετικός ρόλος σου",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "Ρόλος πώλησης: η χαμηλότερη τιμή στην οποία θα έδινες το σημειωματάριο (WTA, προθυμία αποδοχής)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "Ρόλος αγοράς: η υψηλότερη τιμή που θα πλήρωνες για το σημειωματάριο (WTP, προθυμία πληρωμής)",
        "Was it clear to you that the situation was only imagined?": "Σου ήταν σαφές ότι η κατάσταση ήταν μόνο υποθετική;",
        "not asked": "δεν τέθηκε η ερώτηση",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "Η δοκιμασία είχε ήδη γίνει μία φορά σε αυτή τη συσκευή. Η νέα συμμετοχή καταμετράται χωριστά και δεν περιλαμβάνεται στα αποτελέσματα της τάξης.",
        "The object": "Το αντικείμενο",
        "You answered in the imagined selling role: ": "Απάντησες στον υποθετικό ρόλο πώλησης: ",
        "You answered in the imagined buying role: ": "Απάντησες στον υποθετικό ρόλο αγοράς: ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". Από αυτό δεν προκύπτει ούτε αν υπάρχει σε εσένα επίδραση της κατοχής ούτε πόσο έντονη είναι σε εσένα η αποστροφή απώλειας.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Ο υποθετικός ρόλος σου ήταν ο ρόλος πώλησης. Στην ερώτηση για τον ρόλο δόθηκε δύο φορές απάντηση που δεν ταίριαζε, γι’ αυτό δεν υπάρχει τιμή. Από αυτό δεν προκύπτει ούτε αν υπάρχει σε εσένα επίδραση της κατοχής ούτε πόσο έντονη είναι σε εσένα η αποστροφή απώλειας.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Ο υποθετικός ρόλος σου ήταν ο ρόλος αγοράς. Στην ερώτηση για τον ρόλο δόθηκε δύο φορές απάντηση που δεν ταίριαζε, γι’ αυτό δεν υπάρχει τιμή. Από αυτό δεν προκύπτει ούτε αν υπάρχει σε εσένα επίδραση της κατοχής ούτε πόσο έντονη είναι σε εσένα η αποστροφή απώλειας."
    })
} satisfies TaskRuntimeCopyEntry
