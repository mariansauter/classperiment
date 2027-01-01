import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "Νοερή περιστροφή (αντικείμενα 3D)",
        "You will see a pair of three-dimensional shapes.": "Στην οθόνη εμφανίζονται δύο τρισδιάστατα σχήματα.",
        "The shape on the right will be rotated. It might be the ": "Το σχήμα στα δεξιά είναι περιστραμμένο. Μπορεί να είναι ",
        " object, just turned in space, or it might be a backward ": " αντικείμενο, απλώς γυρισμένο στον χώρο, ή το ",
        " of the shape on the left.": " είδωλο του σχήματος στα αριστερά.",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "Απάντησε αν τα δύο σχήματα είναι ΙΔΙΑ ή ΚΑΘΡΕΦΤΙΣΜΕΝΑ.",
        "Respond as accurately as you can, and quickly.": "Απάντησε όσο πιο σωστά μπορείς, αλλά και γρήγορα.",
        "Same Object": "Ίδιο αντικείμενο",
        "Mirror Object": "Καθρεφτισμένο αντικείμενο"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "«Ίδιο» αν το δεξί σχήμα είναι απλώς περιστραμμένο, «Καθρεφτισμένο» αν είναι σαν είδωλο σε καθρέφτη."
    }),
    summary: section({
        "3D Rotation Slope": "Κλίση περιστροφής 3D",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "Αύξηση του ΧΑ ανά μοίρα περιστροφής (ταχύτητα της νοερής περιστροφής)",
        "ms/deg": "ms/μοίρα",
        "RT by Disparity (ms)": "ΧΑ ανά διαφορά γωνίας (ms)",
        "Errors by Disparity (%)": "Λάθη ανά διαφορά γωνίας (%)"
    })
} satisfies TaskRuntimeCopyEntry
