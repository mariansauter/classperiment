import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "Δοκιμασία αντιληπτικής απόφασης",
        "You will see a cloud of moving dots.": "Στην οθόνη εμφανίζεται ένα σύννεφο από κουκκίδες που κινούνται.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "Κάποιες κουκκίδες πηδούν τυχαία εδώ κι εκεί, ενώ άλλες κινούνται ",
        "together": "μαζί",
        " either to the LEFT or to the RIGHT.": " προς τα ΑΡΙΣΤΕΡΑ ή προς τα ΔΕΞΙΑ.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "Απάντησε ποια είναι η κύρια κατεύθυνση της κίνησης, όσο πιο γρήγορα και σωστά μπορείς.",
        "Sometimes it will be very obvious.": "Κάποιες φορές η κατεύθυνση φαίνεται αμέσως.",
        "Other times it will be very difficult to tell. Trust your gut.": "Άλλες φορές διακρίνεται πολύ δύσκολα. Τότε εμπιστεύσου το ένστικτό σου.",
        "← Left": "← Αριστερά",
        "Right →": "Δεξιά →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "Απάντησε προς τα πού κινούνται μαζί οι κουκκίδες: αριστερά ή δεξιά."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "Ακρίβεια ανά μονάδα συνοχής",
        "Psychometric Slope (% Accuracy / % Coherence)": "Κλίση της ψυχομετρικής συνάρτησης (% ακρίβειας / % συνοχής)",
        "5% Coherence": "Συνοχή 5%",
        "15% Coherence": "Συνοχή 15%",
        "30% Coherence": "Συνοχή 30%"
    })
} satisfies TaskRuntimeCopyEntry
