import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "Tâche de détection de changement",
        "You will briefly see an array of colored squares.": "Vous voyez brièvement un ensemble de carrés de couleur.",
        "Then, the screen will go blank for a short moment.": "Puis l’écran reste vide un court instant.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "Un deuxième ensemble de carrés apparaît ensuite. Indiquez s’il est exactement ",
        " as the first, or if one square has a ": " au premier, ou si l’un des carrés a une couleur ",
        " color.": " de celle qu’il avait.",
        "← Same": "← Identique",
        "Different →": "Différent →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "Identique si chaque carré a gardé sa couleur, Différent si l’un d’eux a changé."
    }),
    summary: section({
        "Visual WM Capacity": "Capacité de la MdT visuelle",
        "Cowan's K Capacity": "Capacité K de Cowan",
        "Set Size 2": "2 carrés",
        "Set Size 4": "4 carrés",
        "Set Size 6": "6 carrés",
        "items": "items",
        // established abbreviation, kept as-is in German
        "ACC": "Préc."
    })
} satisfies TaskRuntimeCopyEntry
