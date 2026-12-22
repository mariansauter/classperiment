import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "Rotación mental (letras)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "Verás una letra (por ejemplo, R, F o G) que puede estar girada en distintos ángulos.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "Tienes que girar mentalmente la letra hasta ponerla derecha y decidir si es una letra ",
        " letter or a backward ": " o la ",
        " letter.": " de una letra.",
        "Respond as accurately as you can, and quickly.": "Procura acertar y responde sin entretenerte.",
        "Mirror": "En espejo"
    }),
    runner: section({
        "Normal": "Normal",
        "Mirror": "En espejo"
    }),
    summary: section({
        "Rotation Slope": "Pendiente de rotación",
        "Increase in RT per degree of rotation": "Aumento del TR por grado de rotación",
        "ms/deg": "ms/grado",
        "RT by Angle (ms)": "TR por ángulo (ms)",
        "Errors by Angle (%)": "Errores por ángulo (%)"
    })
} satisfies TaskRuntimeCopyEntry
