import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "Változásészlelési feladat",
        "You will briefly see an array of colored squares.": "Rövid ideig színes négyzeteket látsz.",
        "Then, the screen will go blank for a short moment.": "Ezután a képernyő egy pillanatra üres lesz.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "Megjelenik egy második ábra. Döntsd el, hogy ez ",
        " as the first, or if one square has a ": " az elsővel, vagy az egyik négyzet ",
        " color.": " színű.",
        "← Same": "← Azonos",
        "Different →": "Eltérő →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "„Azonos”, ha minden négyzet színe ugyanaz maradt, „Eltérő”, ha az egyiké megváltozott."
    }),
    summary: section({
        "Visual WM Capacity": "Vizuális munkamemória-kapacitás",
        "Cowan's K Capacity": "Kapacitás Cowan szerint (K)",
        "Set Size 2": "2 elem",
        "Set Size 4": "4 elem",
        "Set Size 6": "6 elem",
        "items": "elem",
        // established abbreviation, kept as-is in German
        "ACC": "pontosság"
    })
} satisfies TaskRuntimeCopyEntry
