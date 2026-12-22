import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "Tarea de señal de stop",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "En la mayoría de los ensayos, indica lo más rápido posible hacia dónde apunta la flecha.",
        "On some trials a ": "En algunos ensayos, poco después de la flecha, aparece la señal ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": ". En ese caso, intenta no responder.",
        " stop trials expected)": " ensayos de stop previstos)"
    }),
    summary: section(
        {
            "Approx. SSRT": "SSRT aprox.",
            "Stop Success": "Stop con éxito"
        },
        {
            "Mean SSD: ": "SSD media: "
        }
    )
} satisfies TaskRuntimeCopyEntry
