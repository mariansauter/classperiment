import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "Rotation mentale (lettres)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "Vous allez voir une lettre (par exemple R, F ou G), qui peut être tournée selon différents angles.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "Redressez mentalement la lettre, puis indiquez s’il s’agit d’une lettre ",
        " letter or a backward ": " ou d’une ",
        " letter.": " de cette lettre.",
        "Respond as accurately as you can, and quickly.": "Répondez avant tout sans erreur, mais sans traîner.",
        "Mirror": "Miroir"
    }),
    runner: section({
        "Normal": "Normale",
        "Mirror": "Miroir"
    }),
    summary: section({
        "Rotation Slope": "Pente de rotation",
        "Increase in RT per degree of rotation": "Hausse du TR par degré de rotation",
        "ms/deg": "ms/degré",
        "RT by Angle (ms)": "TR par angle (ms)",
        "Errors by Angle (%)": "Erreurs par angle (%)"
    })
} satisfies TaskRuntimeCopyEntry
