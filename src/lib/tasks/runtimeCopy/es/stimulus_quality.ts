import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "Calidad del estímulo",
        "You will see either the digit ": "Verás un ",
        " or ": " o un ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "Algunos dígitos se verán nítidos y otros degradados. Indica qué dígito es, lo más rápido posible y sin equivocarte."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "2 → izquierda, 5 → derecha, tanto si el dígito se ve nítido como si no."
    })
} satisfies TaskRuntimeCopyEntry
