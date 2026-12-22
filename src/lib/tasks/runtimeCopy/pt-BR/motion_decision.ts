import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "Tarefa de decisão perceptiva",
        "You will see a cloud of moving dots.": "Você vê uma nuvem de pontos em movimento.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "Alguns pontos pulam ao acaso, mas uma parte deles se move ",
        "together": "em conjunto",
        " either to the LEFT or to the RIGHT.": ", para a ESQUERDA ou para a DIREITA.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "Indique a direção principal do movimento, o mais rápido possível, tentando não errar.",
        "Sometimes it will be very obvious.": "Às vezes, a direção é bem óbvia.",
        "Other times it will be very difficult to tell. Trust your gut.": "Outras vezes, é muito difícil dizer. Confie na sua intuição.",
        "← Left": "← Esquerda",
        "Right →": "Direita →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "Indique para onde os pontos se movem em conjunto: esquerda ou direita."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "Acertos / unidade de coerência",
        "Psychometric Slope (% Accuracy / % Coherence)": "Inclinação psicométrica (% de acertos / % de coerência)",
        "5% Coherence": "5% de coerência",
        "15% Coherence": "15% de coerência",
        "30% Coherence": "30% de coerência"
    })
} satisfies TaskRuntimeCopyEntry
