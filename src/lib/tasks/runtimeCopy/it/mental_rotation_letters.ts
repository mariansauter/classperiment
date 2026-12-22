import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "Rotazione mentale (lettere)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "Vedrai una lettera (per es. R, F, G), che può essere ruotata di angoli diversi.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "Ruota mentalmente la lettera fino a raddrizzarla e decidi se è ",
        " letter or a backward ": " o se è la sua ",
        " letter.": ".",
        "Respond as accurately as you can, and quickly.": "Rispondi nel modo più preciso possibile, ma senza perdere tempo.",
        "Mirror": "Speculare"
    }),
    runner: section({
        "Normal": "Normale",
        "Mirror": "Speculare"
    }),
    summary: section({
        "Rotation Slope": "Pendenza di rotazione",
        "Increase in RT per degree of rotation": "Aumento del TR per grado di rotazione",
        "ms/deg": "ms/grado",
        "RT by Angle (ms)": "TR per angolo (ms)",
        "Errors by Angle (%)": "Errori per angolo (%)"
    })
} satisfies TaskRuntimeCopyEntry
