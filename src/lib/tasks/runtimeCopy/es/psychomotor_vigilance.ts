import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "Tarea de vigilancia psicomotora",
        "Keep watching the center of the screen.": "No apartes la vista del centro de la pantalla.",
        "After an unpredictable delay, a bright target will appear. Press ": "Tras una espera imprevisible aparece un estímulo brillante. Presiona ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "Tras una espera imprevisible aparece un estímulo brillante. Toca uno de los dos botones laterales lo más rápido posible.",
        " as quickly as you can.": " lo más rápido posible.",
        "Response Key": "Tecla de respuesta",
        "[J] Respond": "[J] Responder",
        "Tap either side button": "Toca uno de los dos botones laterales"
    }),
    runner: section({
        "Stay Ready": "Mantén la atención",
        "Respond": "Responder"
    }),
    summary: section({
        "Lapses": "Lapsus",
        "RT Variability": "Variabilidad del TR",
        "Slow Trials": "Ensayos lentos",
        "RT ≥ 500ms": "TR ≥ 500 ms",
        "Short-Wait RT": "TR con espera corta",
        "Wait < 2.5s": "Espera < 2,5 s",
        "Long-Wait RT": "TR con espera larga",
        "Wait ≥ 2.5s": "Espera ≥ 2,5 s",
        "Wait-Time Effect": "Efecto del tiempo de espera",
        "Short − long wait": "Espera corta − larga",
        "Vigilance Decrement": "Decremento de la vigilancia",
        "RT change per minute": "Cambio del TR por minuto"
    })
} satisfies TaskRuntimeCopyEntry
