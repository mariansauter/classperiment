import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "Tarefa de detecção de sinal",
        "You will see a square patch of visual static or noise, like an untuned television.": "Você vê um quadrado cheio de ruído visual, como o chuvisco de uma TV fora de sintonia.",
        "On some trials, a very faint ": "Em algumas tentativas, um ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " bem fraco fica escondido no centro do ruído. Nas outras, há só ruído.",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "Decida se o sinal-alvo estava PRESENTE ou AUSENTE.",
        "Example: the target at high visibility.": "Exemplo: o alvo bem visível.",
        "← Noise Only": "← Só ruído",
        "Signal Present →": "Sinal presente →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "Um círculo fraco no centro → Sinal, só ruído → Ruído."
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "Sensibilidade (d′)",
            "Criterion (c)": "Critério (c)"
        },
        {
            "Hit Rate: ": "Taxa de detecções: ",
            "FA Rate: ": "Taxa de alarmes falsos: "
        }
    )
} satisfies TaskRuntimeCopyEntry
