import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "Νοερή περιστροφή (γράμματα)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "Στην οθόνη εμφανίζεται ένα γράμμα (π.χ. R, F, G), που μπορεί να είναι περιστραμμένο σε διάφορες γωνίες.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "Περίστρεψε νοερά το γράμμα ώσπου να σταθεί όρθιο και απάντησε αν είναι ",
        " letter or a backward ": " ή ",
        " letter.": " γράμμα.",
        "Respond as accurately as you can, and quickly.": "Απάντησε όσο πιο σωστά μπορείς, αλλά και γρήγορα.",
        "Mirror": "Καθρεφτισμένο"
    }),
    runner: section({
        "Normal": "Κανονικό",
        "Mirror": "Καθρεφτισμένο"
    }),
    summary: section({
        "Rotation Slope": "Κλίση περιστροφής",
        "Increase in RT per degree of rotation": "Αύξηση του ΧΑ ανά μοίρα περιστροφής",
        "ms/deg": "ms/μοίρα",
        "RT by Angle (ms)": "ΧΑ ανά γωνία (ms)",
        "Errors by Angle (%)": "Λάθη ανά γωνία (%)"
    })
} satisfies TaskRuntimeCopyEntry
