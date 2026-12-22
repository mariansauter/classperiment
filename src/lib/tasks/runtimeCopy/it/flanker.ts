import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "Compito flanker di Eriksen",
        "You will see a row of 5 arrows on the screen.": "Sullo schermo vedrai una fila di 5 frecce.",
        "Your task is to identify the direction of the ": "Indica dove punta la ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": ", il più velocemente possibile, cercando di non sbagliare. Non badare alle frecce ai lati.",
        "CENTER arrow": "freccia CENTRALE",
        "← Left": "← Sinistra",
        "Right →": "Destra →"
    }),
    runner: section({
        "← Left": "← Sinistra",
        "Right →": "Destra →"
    })
} satisfies TaskRuntimeCopyEntry
