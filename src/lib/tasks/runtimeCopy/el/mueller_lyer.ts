import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "Οφθαλμαπάτη Müller-Lyer",
        "You will see two horizontal lines with different arrowhead patterns.": "Στην οθόνη εμφανίζονται δύο οριζόντιες γραμμές με διαφορετικές αιχμές βέλους στα άκρα.",
        "Your task is to decide which ": "Απάντησε ποια ",
        "central line looks longer": "κεντρική γραμμή φαίνεται μακρύτερη",
        ", even when they are physically similar.": ", ακόμη και όταν το πραγματικό τους μήκος είναι σχεδόν ίδιο."
    }),
    runner: section({
        "Left": "Αριστερά",
        "Right": "Δεξιά"
    }),
    summary: section({
        "Illusion Strength": "Ένταση της οφθαλμαπάτης",
        "Chose the wings-out line as longer when both were equal": "Η γραμμή με τις αιχμές ανοιχτές προς τα έξω κρίθηκε μακρύτερη, ενώ οι δύο ήταν ίσες",
        "Illusion vs. Reality": "Οφθαλμαπάτη και πραγματικότητα",
        "Chose wings-out even when the wings-in line was truly longer": "Η γραμμή με τις αιχμές ανοιχτές προς τα έξω κρίθηκε μακρύτερη, ενώ μακρύτερη ήταν στην πραγματικότητα η άλλη"
    })
} satisfies TaskRuntimeCopyEntry
