import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "Tarefa de busca visual",
            "You will see two boxes side-by-side filled with colored shapes.": "Você vê dois quadros lado a lado, cheios de formas coloridas.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "Encontre o ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "Exatamente UM dos quadros tem um círculo azul. Ache esse círculo o mais rápido possível, tentando não errar.",
            "Blue Circle": "círculo azul",
            "The task starts with a short practice block of 6 trials.": "A tarefa começa com um treino curto de 6 tentativas."
        },
        {
            "Target is on Left": "Alvo à esquerda",
            "Target is on Right": "Alvo à direita",
            "(+6 practice)": "(+6 de treino)"
        }
    ),
    runner: section({
        "Target is on Left": "Alvo à esquerda",
        "Target is on Right": "Alvo à direita"
    }),
    summary: section({
        "Feature Slope": "Inclinação (caract.)",
        "Conj. Slope": "Inclinação (conj.)",
        "Gap Effect": "Dif. de inclinação",
        "ms/item": "ms/item"
    })
} satisfies TaskRuntimeCopyEntry
