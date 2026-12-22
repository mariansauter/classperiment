import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "Tarea de detección de señales",
        "You will see a square patch of visual static or noise, like an untuned television.": "Verás un cuadrado de ruido visual, como la “nieve” de un televisor mal sintonizado.",
        "On some trials, a very faint ": "En algunos ensayos hay un ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " muy tenue escondido en el centro del ruido. En otros solo hay ruido.",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "Tienes que decidir si la señal estaba PRESENTE o AUSENTE.",
        "Example: the target at high visibility.": "Ejemplo: así se ve el objetivo cuando es muy visible.",
        "← Noise Only": "← Solo ruido",
        "Signal Present →": "Señal presente →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "Un círculo tenue en el centro → Señal, solo ruido → Ruido."
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "Sensibilidad (d′)",
            "Criterion (c)": "Criterio (c)"
        },
        {
            "Hit Rate: ": "Tasa de aciertos: ",
            "FA Rate: ": "Tasa de falsas alarmas: "
        }
    )
} satisfies TaskRuntimeCopyEntry
