import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "Illusione di Müller-Lyer",
        "You will see two horizontal lines with different arrowhead patterns.": "Vedrai due linee orizzontali con punte di freccia diverse alle estremità.",
        "Your task is to decide which ": "Decidi quale ",
        "central line looks longer": "linea centrale sembra più lunga",
        ", even when they are physically similar.": ", anche quando in realtà le due linee hanno una lunghezza simile."
    }),
    runner: section({
        "Left": "Sinistra",
        "Right": "Destra"
    }),
    summary: section({
        "Illusion Strength": "Forza dell’illusione",
        "Chose the wings-out line as longer when both were equal": "Scelta come più lunga la linea con le alette verso l’esterno, a parità di lunghezza",
        "Illusion vs. Reality": "Illusione vs realtà",
        "Chose wings-out even when the wings-in line was truly longer": "Scelta la linea con le alette verso l’esterno anche quando quella con le alette verso l’interno era davvero più lunga"
    })
} satisfies TaskRuntimeCopyEntry
