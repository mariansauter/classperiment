import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "¿Hacia dónde apunta la flecha?",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "En el centro aparece un momento una flecha pequeña. Indica hacia dónde apunta, lo más rápido posible y sin equivocarte: F para la izquierda, J para la derecha. En el teléfono o la tableta, toca el recuadro izquierdo o el derecho, debajo de la imagen. A veces aparecen formas un momento en el borde. No importan para la tarea; fíjate solo en la flecha. La tarea tiene una práctica corta y tres partes con pausas, y dura unos seis minutos.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "8 practice trials, then 3 parts with 180 trials in all": "8 ensayos de práctica y luego 3 partes con 180 ensayos en total",
        // the example on the instructions page
        "A cross in the middle": "Una cruz en el centro",
        "Then the arrow: here to the left (F)": "Luego la flecha: aquí, hacia la izquierda (F)",
        "left": "izquierda",
        "right": "derecha"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "Una cruz en el centro",
        "Then the arrow: here to the left (F)": "Luego la flecha: aquí, hacia la izquierda (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "En el centro aparece un momento una flecha pequeña. Indica hacia dónde apunta, lo más rápido posible y sin equivocarte: F para la izquierda, J para la derecha. En el teléfono o la tableta, toca el recuadro izquierdo o el derecho, debajo de la imagen. A veces aparecen formas un momento en el borde. No importan para la tarea; fíjate solo en la flecha. La tarea tiene una práctica corta y tres partes con pausas, y dura unos seis minutos.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "En la última parte aparece varias veces, durante un momento, una gran mancha oscura (un solo cambio, sin parpadeo). Puedes omitir la tarea.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        // the answer fields
        "left": "izquierda",
        "right": "derecha",
        // the status line (updated between two trials only)
        "Practice": "Práctica",
        " of 8": " de 8",
        "Part 1 of 3": "Parte 1 de 3",
        " of 96": " de 96",
        "Part 2 of 3": "Parte 2 de 3",
        " of 36": " de 36",
        "Part 3 of 3": "Parte 3 de 3",
        " of 48": " de 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "Correcto",
        "Wrong side": "Lado incorrecto",
        "Too slow": "Demasiado tarde",
        "Too early": "Demasiado pronto",
        "No answer recorded": "Sin respuesta",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "Ahora empieza la parte 1 de 3 (96 ensayos, sin aviso de acierto o error). Fíjate solo en la flecha.",
        "Start part 1": "Empezar la parte 1",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "En la práctica hubo algunas respuestas incorrectas. Recuerda: flecha a la izquierda = F (recuadro izquierdo), flecha a la derecha = J (recuadro derecho).",
        "Practise again": "Repetir la práctica",
        "Continue to part 1": "Ir a la parte 1",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "Parte 1 terminada. Descansa un momento. La parte 2 de 3 (36 ensayos) sigue igual: fíjate solo en la flecha.",
        "Start part 2": "Empezar la parte 2",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "Parte 2 terminada. La parte 3 de 3 (48 ensayos) sigue igual. De vez en cuando, entre dos flechas, aparece un momento una mancha en el centro; no tienes que responder a ella.",
        "Start part 3": "Empezar la parte 3",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "La imagen y los recuadros de respuesta no se ven enteros. Desplaza la página hasta verlos completos, gira el dispositivo a vertical o amplía la ventana. Después podrás continuar.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "La tarea se ha interrumpido un momento (página en segundo plano o cambio de ventana). Este ensayo no cuenta. Ahora viene el siguiente.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "La tarea se ha interrumpido un momento (página en segundo plano o cambio de ventana). Ahora viene el siguiente ensayo.",
        "Continue": "Continuar",
        // the end dialog (the specification's)
        "End task": "Terminar la tarea",
        "End the task? Your answers so far are saved but only partly evaluated.": "¿Quieres terminar la tarea? Tus respuestas hasta ahora se guardan, pero solo se analizan en parte.",
        "Continue the task": "Seguir con la tarea",
        "The dialog opens after this trial.": "Al acabar este ensayo te preguntaremos si quieres terminar.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "Una última pregunta: ¿habías hecho ya esta tarea (flechas con formas en el borde) antes de esta ronda, aunque fuera hoy mismo o solo para probarla?",
        "Yes": "Sí",
        "No": "No",
        "Not sure": "No lo tengo claro",
        "Done": "Listo",
        "Skip question": "Omitir la pregunta",
        "Thank you! Your answers are saved.": "¡Gracias! Tus respuestas se han guardado."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "Habituación y sensibilización: distracción por una forma repetida",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "You ended the task early.": "Has terminado la tarea antes de tiempo.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "En este dispositivo ya se había hecho esta tarea. Las rondas así se cuentan aparte y no entran en el resultado de la clase.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "Enlentecimiento por la forma al principio (tramo 1)",
        "Slowing at the end of part 1 (section 4)": "Enlentecimiento al final de la parte 1 (tramo 4)",
        "Decrease in slowing (section 1 minus 4)": "Disminución del enlentecimiento (tramo 1 menos 4)",
        "New minus familiar shape (part 2)": "Forma nueva menos conocida (parte 2)",
        "After the large minus after the small patch (part 3)": "Tras la mancha grande menos tras la pequeña (parte 3)",
        "Correct answers": "Respuestas correctas",
        "Typical response time without a shape (median)": "Tiempo de respuesta típico sin forma (mediana)",
        "not reached (task ended earlier)": "no se llegó a esta parte (la tarea terminó antes)",
        "not available (too few valid answers)": "no se puede calcular (muy pocas respuestas válidas)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "Tu enlentecimiento por la forma (tiempo de respuesta con forma menos sin forma, en ms): la parte 1 por tramos, la parte 2 con la forma conocida y con la nueva, la parte 3 tras la mancha pequeña y tras la grande. La línea discontinua es el cero.",
        "Your slowing by the shape per part (ms)": "Tu enlentecimiento por la forma en cada parte (ms)",
        "familiar": "conocida",
        "new": "nueva",
        "after small": "tras pequeña",
        "after large": "tras grande",
        "Part 1": "Parte 1",
        "Part 2": "Parte 2",
        "Part 3": "Parte 3",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "Parte 1, tramo 1",
        "Part 1, section 2": "Parte 1, tramo 2",
        "Part 1, section 3": "Parte 1, tramo 3",
        "Part 1, section 4": "Parte 1, tramo 4",
        "Part 2, familiar shape": "Parte 2, forma conocida",
        "Part 2, new shape": "Parte 2, forma nueva",
        "Part 3, after the small patch": "Parte 3, tras la mancha pequeña",
        "Part 3, after the large patch": "Parte 3, tras la mancha grande",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "Tus valores individuales se basan en pocos ensayos y varían mucho; un valor negativo no es un error."
    })
} satisfies TaskRuntimeCopyEntry
