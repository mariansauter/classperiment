import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "Müller-Lyer-illúzió",
        "You will see two horizontal lines with different arrowhead patterns.": "Két vízszintes vonalat látsz, a végükön különböző nyílhegyekkel.",
        "Your task is to decide which ": "Döntsd el, melyik ",
        "central line looks longer": "középső vonal látszik hosszabbnak",
        ", even when they are physically similar.": ", akkor is, ha valójában közel egyforma hosszúak."
    }),
    runner: section({
        "Left": "Bal",
        "Right": "Jobb"
    }),
    summary: section({
        "Illusion Strength": "Az illúzió erőssége",
        "Chose the wings-out line as longer when both were equal": "A kifelé álló szárú vonal választása, ha a két vonal egyforma hosszú",
        "Illusion vs. Reality": "Illúzió és valóság",
        "Chose wings-out even when the wings-in line was truly longer": "A kifelé álló szárú vonal választása, bár valójában a befelé álló szárú volt hosszabb"
    })
} satisfies TaskRuntimeCopyEntry
