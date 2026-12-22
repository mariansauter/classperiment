import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "Qualité du stimulus",
        "You will see either the digit ": "Vous voyez un ",
        " or ": " ou un ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "Certains chiffres sont nets, d’autres sont dégradés. Indiquez le plus vite possible, en évitant les erreurs, de quel chiffre il s’agit."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "2 → gauche, 5 → droite, que le chiffre soit net ou dégradé."
    })
} satisfies TaskRuntimeCopyEntry
