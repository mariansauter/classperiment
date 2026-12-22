import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "Inibição de retorno",
        "▲ Up": "▲ Para cima",
        "▼ Down": "▼ Para baixo",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "Você vê três quadros na tela. Mantenha o olhar no quadro do centro.",
        "One of the outer boxes will briefly flash (the cue). ": "Um dos quadros de fora pisca rapidamente (a pista). ",
        "Ignore the flash": "Ignore a piscada",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "Logo depois da piscada, um triângulo (o alvo) aparece no quadro da esquerda ou no da direita, apontando para cima ou para baixo.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "Responda o mais rápido possível à direção do triângulo; não importa em que quadro ele aparece."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "Responda à direção do triângulo; ignore a piscada e o quadro."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "Inibição de retorno (IOR)",
        "Time relative difference (Cued vs Uncued)": "Diferença de TR (local da pista vs. outro local)",
        "Cued RT - Uncued RT": "TR no local da pista - TR no outro local",
        "Uncued RT": "TR no outro local",
        "Cued RT": "TR no local da pista",
        "(Slower)": "(mais lento)"
    })
} satisfies TaskRuntimeCopyEntry
