import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "Tarea de decisión perceptiva",
        "You will see a cloud of moving dots.": "Verás una nube de puntos en movimiento.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "Algunos puntos saltan al azar de un lado a otro, pero otros se mueven ",
        "together": "juntos",
        " either to the LEFT or to the RIGHT.": " hacia la IZQUIERDA o hacia la DERECHA.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "Tienes que indicar hacia dónde va el movimiento principal, lo más rápido posible y sin equivocarte.",
        "Sometimes it will be very obvious.": "A veces se ve muy claro.",
        "Other times it will be very difficult to tell. Trust your gut.": "Otras veces es muy difícil saberlo. En ese caso, confía en tu intuición.",
        "← Left": "← Izquierda",
        "Right →": "Derecha →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "Responde hacia dónde se mueven juntos los puntos: izquierda o derecha."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "Precisión / unidad de coherencia",
        "Psychometric Slope (% Accuracy / % Coherence)": "Pendiente psicométrica (% de precisión / % de coherencia)",
        "5% Coherence": "5 % de coherencia",
        "15% Coherence": "15 % de coherencia",
        "30% Coherence": "30 % de coherencia"
    })
} satisfies TaskRuntimeCopyEntry
