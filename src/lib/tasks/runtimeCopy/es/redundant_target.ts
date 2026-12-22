import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "Tarea de reacción a puntos",
        "Keep your eyes on the cross in the center of the screen.": "Mira todo el tiempo la cruz del centro de la pantalla.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "Tras una espera corta de duración variable, aparece por un instante un punto a la izquierda o a la derecha, o dos puntos a la vez, uno a cada lado.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "En cuanto veas un punto, toca un botón lateral lo más rápido posible, da igual dónde esté o cuántos haya.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "En cuanto veas un punto, presiona la tecla lo más rápido posible, da igual dónde esté o cuántos haya.",
        "Use your dominant hand: always the same thumb on the same side button.": "Usa la mano dominante: siempre el mismo pulgar sobre el mismo botón lateral.",
        "Use your dominant hand, always with the same finger.": "Usa la mano dominante, siempre con el mismo dedo.",
        "Sometimes no dot appears. Then do not respond.": "A veces no aparece ningún punto. En ese caso, no respondas.",
        "Response Key": "Tecla de respuesta",
        "[J] or space bar": "[J] o barra espaciadora",
        "Tap one side button": "Toca un botón lateral"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "Responde solo cuando aparezcan uno o dos puntos.",
        "Respond as soon as a dot appears": "Responde en cuanto aparezca un punto"
    }),
    summary: section({
        "Redundancy Gain": "Ganancia por redundancia",
        "One dot minus two dots": "Un punto menos dos puntos",
        "One Dot": "Un punto",
        "Two Dots": "Dos puntos",
        "Both sides at once": "Los dos lados a la vez",
        "Left:": "Izquierda:",
        "Right:": "Derecha:",
        "mean": "media",
        "Too many responses without a dot or too many missed dots for a reliable result": "Demasiadas respuestas sin punto o demasiados puntos sin respuesta para un resultado fiable"
    }, {
        "Missed: ": "Sin respuesta: ",
        "False alarms: ": "Falsas alarmas: ",
        "Too early: ": "Demasiado pronto: "
    })
} satisfies TaskRuntimeCopyEntry
