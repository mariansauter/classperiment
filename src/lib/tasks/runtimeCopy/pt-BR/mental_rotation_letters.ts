import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "Rotação mental (letras)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "Você vê uma letra (por exemplo, R, F, G) que pode estar girada em vários ângulos.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "Gire mentalmente a letra até ela ficar em pé e decida se ela está ",
        " letter or a backward ": " ou se é uma ",
        " letter.": ".",
        "Respond as accurately as you can, and quickly.": "Tente não errar, mas responda sem demorar.",
        "Mirror": "Espelhada"
    }),
    runner: section({
        "Normal": "Normal",
        "Mirror": "Espelhada"
    }),
    summary: section({
        "Rotation Slope": "Inclinação da rotação",
        "Increase in RT per degree of rotation": "Aumento do TR por grau de rotação",
        "ms/deg": "ms/grau",
        "RT by Angle (ms)": "TR por ângulo (ms)",
        "Errors by Angle (%)": "Erros por ângulo (%)"
    })
} satisfies TaskRuntimeCopyEntry
