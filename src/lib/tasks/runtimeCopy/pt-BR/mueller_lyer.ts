import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "Ilusão de Müller-Lyer",
        "You will see two horizontal lines with different arrowhead patterns.": "Você vê duas linhas horizontais com pontas de seta diferentes.",
        "Your task is to decide which ": "Decida qual ",
        "central line looks longer": "linha central parece mais longa",
        ", even when they are physically similar.": ", mesmo quando, na realidade, as duas têm comprimentos parecidos."
    }),
    runner: section({
        "Left": "Esquerda",
        "Right": "Direita"
    }),
    summary: section({
        "Illusion Strength": "Força da ilusão",
        "Chose the wings-out line as longer when both were equal": "Linha com pontas para fora escolhida como mais longa quando as duas eram iguais",
        "Illusion vs. Reality": "Ilusão vs. realidade",
        "Chose wings-out even when the wings-in line was truly longer": "Linha com pontas para fora escolhida mesmo quando a de pontas para dentro era mais longa"
    })
} satisfies TaskRuntimeCopyEntry
