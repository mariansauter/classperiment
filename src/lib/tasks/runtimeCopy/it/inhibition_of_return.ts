import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "Inibizione di ritorno",
        "▲ Up": "▲ Su",
        "▼ Down": "▼ Giù",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "Sullo schermo vedrai tre riquadri. Tieni lo sguardo su quello centrale.",
        "One of the outer boxes will briefly flash (the cue). ": "Uno dei riquadri esterni lampeggia per un attimo (l’indizio). ",
        "Ignore the flash": "Ignora il lampo",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "Poco dopo il lampo, nel riquadro di sinistra o in quello di destra compare un triangolo (il bersaglio) con la punta in su o in giù.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "Indica il più velocemente possibile la direzione del triangolo; non conta in quale riquadro compare."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "Indica la direzione del triangolo; ignora il lampo e il riquadro."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "Inibizione di ritorno (IOR)",
        "Time relative difference (Cued vs Uncued)": "Differenza di TR (stesso lato dell’indizio vs lato opposto)",
        "Cued RT - Uncued RT": "TR stesso lato - opposto",
        "Uncued RT": "TR lato opposto",
        "Cued RT": "TR stesso lato",
        "(Slower)": "(più lento)"
    })
} satisfies TaskRuntimeCopyEntry
