import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "Ilusión de Müller-Lyer",
        "You will see two horizontal lines with different arrowhead patterns.": "Verás dos líneas horizontales con puntas de flecha distintas en los extremos.",
        "Your task is to decide which ": "Tienes que decidir qué ",
        "central line looks longer": "línea central parece más larga",
        ", even when they are physically similar.": ", aunque en realidad midan casi lo mismo."
    }),
    runner: section({
        "Left": "Izquierda",
        "Right": "Derecha"
    }),
    summary: section({
        "Illusion Strength": "Intensidad de la ilusión",
        "Chose the wings-out line as longer when both were equal": "Línea con puntas hacia afuera elegida como más larga cuando las dos medían lo mismo",
        "Illusion vs. Reality": "Ilusión frente a realidad",
        "Chose wings-out even when the wings-in line was truly longer": "Línea con puntas hacia afuera elegida aunque la de puntas hacia adentro era más larga"
    })
} satisfies TaskRuntimeCopyEntry
