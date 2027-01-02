import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "Vizuális keresési feladat",
        "You will see a grid containing several shapes.": "Egy rácsot látsz, benne több alakzattal.",
        "Your task is to determine whether a ": "Döntsd el minél gyorsabban és pontosabban, hogy ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " VAN a képen, vagy NINCS.",
        "Blue Circle": "kék kör",
        "← Absent": "← Nincs",
        "Present →": "Van →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "„Van”, ha látsz kék kört, „Nincs”, ha nem."
    }),
    summary: section(
        {
            "Feature Slope": "Meredekség, vonás",
            "Conjunction Slope": "Meredekség, konjunkció",
            "ms / item": "ms / elem",
            "Reaction time increase per additional item": "A reakcióidő növekedése minden további elemnél"
        },
        {
            "Error Rate: ": "Hibaarány: ",
            "Conjunction: ": "Konjunkció: ",
            "Feature: ": "Vonás: "
        }
    )
} satisfies TaskRuntimeCopyEntry
