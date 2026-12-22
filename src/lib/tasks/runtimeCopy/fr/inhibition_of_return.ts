import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "Inhibition de retour",
        "▲ Up": "▲ Haut",
        "▼ Down": "▼ Bas",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "Trois cadres apparaissent à l’écran. Gardez les yeux sur le cadre du milieu.",
        "One of the outer boxes will briefly flash (the cue). ": "L’un des cadres extérieurs clignote brièvement (l’indice). ",
        "Ignore the flash": "Ne tenez pas compte de ce clignotement",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "Peu après le clignotement, un triangle (la cible) apparaît dans le cadre de gauche ou dans celui de droite, la pointe vers le haut ou vers le bas.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "Indiquez le plus vite possible la direction du triangle ; peu importe le cadre où il apparaît."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "Indiquez la direction du triangle, sans tenir compte du clignotement ni du cadre."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "Inhibition de retour (IOR)",
        "Time relative difference (Cued vs Uncued)": "Écart de TR (indicé / non indicé)",
        "Cued RT - Uncued RT": "Indicé − non indicé",
        "Uncued RT": "TR non indicé",
        "Cued RT": "TR indicé",
        "(Slower)": "(plus lent)"
    })
} satisfies TaskRuntimeCopyEntry
