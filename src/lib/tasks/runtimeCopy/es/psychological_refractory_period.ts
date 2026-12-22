import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "Forma y flecha",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "En cada ensayo aparecen dos estímulos muy seguidos: primero una forma a la izquierda y luego una flecha a la derecha. Responde a los dos, siempre primero a la forma y después a la flecha.",
        "Shape with your left hand: D for a circle, F for a square.": "La forma, con la mano izquierda: D para un círculo, F para un cuadrado.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "La flecha, con la mano derecha: J si apunta a la izquierda, K si apunta a la derecha.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "En el teléfono, sostenlo en vertical y toca la forma con el pulgar izquierdo y la flecha con el derecho. Con teclado, usa las teclas (no respondas con clics).",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "Responde a la forma en cuanto aparezca, sin esperar a la flecha. Después responde a la flecha lo más rápido posible y sin equivocarte.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "Empiezas con 8 ensayos de práctica con aviso de acierto o error. Después vienen 80 ensayos en dos bloques, con una pausa corta. La tarea completa dura unos 4 minutos."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "Práctica · ensayo ",
        " of 8": " de 8",
        "Block ": "Bloque ",
        " of 2 · trial ": " de 2 · ensayo ",
        " of 40": " de 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "Círculo (D)",
        "Square (F)": "Cuadrado (F)",
        "Arrow pointing left (J)": "Flecha a la izquierda (J)",
        "Arrow pointing right (K)": "Flecha a la derecha (K)",
        // the feedback lines, verbatim
        "Correct": "Correcto",
        "Shape: wrong key": "Forma: tecla incorrecta",
        "Arrow: wrong key": "Flecha: tecla incorrecta",
        "Shape first, then the arrow": "Primero la forma, luego la flecha",
        "Too slow": "Demasiado tarde",
        "Too early": "Demasiado pronto",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "Casi a la vez: responde a la forma enseguida, sin esperar a la flecha",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "Si respondes a las dos con el mismo dedo o puntero, no cuenta: usa las teclas D, F, J y K o dos dedos",
        // the screens, verbatim
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        "Practice is over: ": "Práctica terminada: ",
        " of 8 trials were fully correct.": " de 8 ensayos totalmente correctos.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "Ahora empieza la parte principal: 80 ensayos en dos bloques. A partir de ahora solo verás un aviso si te equivocas o si respondes casi a la vez.",
        "Start the main part": "Empezar la parte principal",
        "Repeat practice": "Repetir la práctica",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "Pausa. Bloque 1 de 2 terminado. Recuerda: responde a la forma en cuanto aparezca y después a la flecha.",
        "Continue": "Continuar",
        "The task is paused. The last trial does not count.": "La tarea está en pausa. El último ensayo no cuenta.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "La tarea está en pausa.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "La tarea está en pausa. Comprueba que el recuadro gris y los cuatro recuadros de respuesta se ven enteros.",
        "Resume": "Reanudar",
        "Done – thank you!": "Listo. ¡Gracias!",
        // "End task" and its dialog, verbatim
        "End task": "Terminar la tarea",
        "End the task? Your answers so far will then not count towards the class result.": "¿Quieres terminar la tarea? Si sales ahora, tus respuestas no cuentan para el resultado de la clase.",
        "Keep going": "Seguir",
        "End": "Terminar",
        "The question about ending appears after this trial.": "Al acabar este ensayo te preguntaremos si quieres terminar."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "Periodo refractario psicológico (PRP): dos tareas en rápida sucesión",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "You ended the task early. This round gives no PRP effect.": "Has terminado la tarea antes de tiempo. Con esta ronda no se puede calcular el efecto PRP.",
        "It does not count towards the class result.": "No cuenta para el resultado de la clase.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "Flecha con 50 ms de intervalo",
        "Arrow at a 950 ms interval": "Flecha con 950 ms de intervalo",
        "Your PRP effect": "Tu efecto PRP",
        "Shape at 50 / 950 ms": "Forma con 50 / 950 ms",
        "Correct: shape / arrow": "Correctas: forma / flecha",
        "Answered almost at the same time": "Respuestas casi simultáneas",
        "missing": "sin dato",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "Tus tiempos de respuesta (mediana) con los cuatro intervalos, cada uno medido desde su propio estímulo",
        "Shape (first)": "Forma (primero)",
        "Arrow (second)": "Flecha (después)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "No hay suficientes ensayos válidos para calcular tu efecto PRP: con cada intervalo se necesitan al menos 8 ensayos con las dos respuestas correctas, primero la forma, no a la vez y no las dos con clics o con un lápiz táctil.",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "Con un intervalo de 50 ms tardaste lo mismo en responder que con 950 ms (mediana, medida desde que aparece la flecha).",
        "At a 50 ms interval you needed ": "Con un intervalo de 50 ms tardaste ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " ms más en responder que con 950 ms (mediana, medida desde que aparece la flecha).",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " ms menos en responder que con 950 ms (mediana, medida desde que aparece la flecha).",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Has repetido la tarea en este dispositivo: aquí ves tus valores, pero para el resultado de la clase solo cuenta la primera ronda.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "Has respondido sobre todo con clics o con un lápiz táctil. Con un solo puntero para las dos tareas, la segunda respuesta se retrasa todavía más.",
        "That is why this round does not count towards the class result.": "Por eso esta ronda no cuenta para el resultado de la clase."
    })
} satisfies TaskRuntimeCopyEntry
