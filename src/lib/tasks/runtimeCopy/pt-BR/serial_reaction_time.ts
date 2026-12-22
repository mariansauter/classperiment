import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "Tarefa de tempo de reação serial (SRT)",
        "One of four locations will light up on each trial.": "Em cada tentativa, uma de quatro posições se acende.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "Durante toda a tarefa, pressione a tecla ou toque na faixa correspondente, o mais rápido possível, tentando não errar.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "Durante toda a tarefa, toque no botão da faixa correspondente, embaixo do estímulo, o mais rápido possível, tentando não errar.",
        "Lane 1": "Faixa 1",
        "Lane 2": "Faixa 2",
        "Lane 3": "Faixa 3",
        "Lane 4": "Faixa 4"
    }),
    runner: section({
        "Lane 1": "Faixa 1",
        "Lane 2": "Faixa 2",
        "Lane 3": "Faixa 3",
        "Lane 4": "Faixa 4",
        " of ": " de "
    }),
    summary: section(
        {
            "Disruption Cost": "Custo da ruptura",
            "Sequence RT": "TR sequência",
            "Random RT": "TR aleatório"
        },
        {
            "ACC: ": "Acertos: "
        }
    )
} satisfies TaskRuntimeCopyEntry
