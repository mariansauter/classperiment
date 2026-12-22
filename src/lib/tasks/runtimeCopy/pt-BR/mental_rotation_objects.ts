import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "Rotação mental (objetos 3D)",
        "You will see a pair of three-dimensional shapes.": "Você vê um par de formas tridimensionais.",
        "The shape on the right will be rotated. It might be the ": "A forma da direita aparece girada. Ela pode ser ",
        " object, just turned in space, or it might be a backward ": " à da esquerda, só que girada no espaço, ou uma ",
        " of the shape on the left.": " dela.",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "Decida se as duas formas são IGUAIS ou ESPELHADAS.",
        "Respond as accurately as you can, and quickly.": "Tente não errar, mas responda sem demorar.",
        "Same Object": "Mesmo objeto",
        "Mirror Object": "Objeto espelhado"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "Igual se a forma da direita só estiver girada; Espelhada se for a imagem espelhada dela."
    }),
    summary: section({
        "3D Rotation Slope": "Inclinação da rotação 3D",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "Aumento do TR por grau de rotação (velocidade da rotação mental)",
        "ms/deg": "ms/grau",
        "RT by Disparity (ms)": "TR por diferença de ângulo (ms)",
        "Errors by Disparity (%)": "Erros por diferença de ângulo (%)"
    })
} satisfies TaskRuntimeCopyEntry
