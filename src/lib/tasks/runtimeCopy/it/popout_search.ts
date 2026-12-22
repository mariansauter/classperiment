import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "Ricerca visiva",
        "You will see a grid containing several shapes.": "Vedrai una griglia con diverse forme.",
        "Your task is to determine whether a ": "Indica se un ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " è PRESENTE o ASSENTE, il più velocemente possibile, cercando di non sbagliare.",
        "Blue Circle": "cerchio blu",
        "← Absent": "← Assente",
        "Present →": "Presente →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "Presente se vedi un cerchio blu, altrimenti Assente."
    }),
    summary: section(
        {
            "Feature Slope": "Pendenza caratteristica",
            "Conjunction Slope": "Pendenza congiunzione",
            "ms / item": "ms / elemento",
            "Reaction time increase per additional item": "Aumento del tempo di reazione per ogni elemento in più"
        },
        {
            "Error Rate: ": "Tasso di errore: ",
            "Conjunction: ": "Congiunzione: ",
            "Feature: ": "Caratteristica: "
        }
    )
} satisfies TaskRuntimeCopyEntry
