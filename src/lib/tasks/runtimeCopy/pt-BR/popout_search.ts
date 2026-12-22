import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "Tarefa de busca visual",
        "You will see a grid containing several shapes.": "Você vê uma grade com várias formas.",
        "Your task is to determine whether a ": "Decida se um ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " está PRESENTE ou AUSENTE, o mais rápido possível, tentando não errar.",
        "Blue Circle": "círculo azul",
        "← Absent": "← Ausente",
        "Present →": "Presente →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "Presente se houver um círculo azul; se não houver, Ausente."
    }),
    summary: section(
        {
            "Feature Slope": "Inclinação (caract.)",
            "Conjunction Slope": "Inclinação (conjunção)",
            "ms / item": "ms / item",
            "Reaction time increase per additional item": "Aumento do tempo de reação por item a mais"
        },
        {
            "Error Rate: ": "Taxa de erros: ",
            "Conjunction: ": "Conjunção: ",
            "Feature: ": "Característica: "
        }
    )
} satisfies TaskRuntimeCopyEntry
