import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "Tâche du signal stop",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "La plupart du temps, indiquez le plus vite possible la direction de la flèche.",
        "On some trials a ": "Dans certains essais, un signal ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": " apparaît peu après la flèche. Dans ce cas, essayez de retenir votre réponse.",
        " stop trials expected)": " essais stop prévus)"
    }),
    summary: section(
        {
            "Approx. SSRT": "SSRT approx.",
            "Stop Success": "Arrêts réussis"
        },
        {
            "Mean SSD: ": "SSD moyen : "
        }
    )
} satisfies TaskRuntimeCopyEntry
