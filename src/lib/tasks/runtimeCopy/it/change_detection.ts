import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "Rilevazione di cambiamenti",
        "You will briefly see an array of colored squares.": "Per un attimo vedrai una serie di quadrati colorati.",
        "Then, the screen will go blank for a short moment.": "Poi lo schermo resta vuoto per un breve momento.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "Compare quindi un’altra serie di quadrati. Decidi se questa seconda serie è esattamente ",
        " as the first, or if one square has a ": " alla prima o se un quadrato ha un colore ",
        " color.": ".",
        "← Same": "← Uguale",
        "Different →": "Diverso →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "Uguale se ogni quadrato ha mantenuto il suo colore, Diverso se uno è cambiato."
    }),
    summary: section({
        "Visual WM Capacity": "Memoria di lavoro visiva",
        "Cowan's K Capacity": "Capacità K di Cowan",
        "Set Size 2": "2 quadrati",
        "Set Size 4": "4 quadrati",
        "Set Size 6": "6 quadrati",
        "items": "elementi",
        // established abbreviation, kept as-is in German
        "ACC": "Acc."
    })
} satisfies TaskRuntimeCopyEntry
