import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "Tarefa de sinal de parada",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "Na maioria das vezes, você responde à direção da seta o mais rápido possível.",
        "On some trials a ": "Em algumas tentativas, logo depois da seta, aparece o sinal ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": ". Quando isso acontecer, tente não responder.",
        " stop trials expected)": " tentativas de parada previstas)"
    }),
    summary: section(
        {
            "Approx. SSRT": "SSRT aprox.",
            "Stop Success": "Sucesso na parada"
        },
        {
            "Mean SSD: ": "SSD médio: "
        }
    )
} satisfies TaskRuntimeCopyEntry
