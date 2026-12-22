import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "Qualidade do estímulo",
        "You will see either the digit ": "Você vai ver um ",
        " or ": " ou um ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "Alguns dígitos aparecem nítidos e outros, degradados. Indique qual é o dígito, o mais rápido possível, tentando não errar."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "2 → esquerda, 5 → direita, não importa se o dígito está nítido."
    })
} satisfies TaskRuntimeCopyEntry
