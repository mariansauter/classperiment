import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "¿Primero o a la vez?",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "En cada ensayo verás dos casillas, a la izquierda y a la derecha de una cruz. En una casilla aparece un círculo y en la otra un cuadrado: uno justo después del otro o exactamente a la vez.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "Justo antes se marca una de las casillas: su borde se vuelve grueso un momento. La marca no dice nada sobre qué forma aparece primero: la forma de la casilla marcada aparece primero tantas veces como la otra.",
        "Keep your eyes on the cross in the middle during a trial.": "Durante cada ensayo, mira la cruz del centro.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "La tarea tiene dos partes. En una indicas qué forma apareció primero: F para el círculo, J para el cuadrado. En la otra indicas si las dos aparecieron a la vez: F para “a la vez”, J para “una tras otra”. En el teléfono, toca los dos recuadros que hay debajo de las casillas.",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "La rapidez no importa; tienes 2,5 segundos para cada respuesta. Si dudas, guíate por tu impresión.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "Antes de cada parte harás 4 ensayos de práctica con aviso de acierto o error; después vienen, en cada parte, 54 ensayos sin aviso. La tarea completa dura unos 5 minutos.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "Aparecen un círculo y un cuadrado: uno después del otro o a la vez."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "Círculo",
        "Square": "Cuadrado",
        "Same time": "A la vez",
        "In sequence": "Una tras otra",
        "A circle and a square appear – one after the other or at the same time.": "Aparecen un círculo y un cuadrado: uno después del otro o a la vez.",
        // the question line of a part
        "Which shape came first?": "¿Qué forma apareció primero?",
        "Did both come at the same time?": "¿Aparecieron las dos a la vez?",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "Parte ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " de 2: ¿Qué forma apareció primero? Presiona F si apareció primero el círculo y J si apareció primero el cuadrado, o toca el recuadro correspondiente. Si te parece que aparecieron a la vez, guíate por tu impresión.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " de 2: ¿Aparecieron las dos formas a la vez? Presiona F para “a la vez” y J para “una tras otra”, o toca el recuadro correspondiente.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "Durante cada ensayo, mira la cruz. La breve marca de una casilla no dice nada sobre el orden.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Práctica terminada: ",
        " of 4 correct. Now 54 trials follow without feedback.": " de 4 correctas. Ahora vienen 54 ensayos sin aviso de acierto o error.",
        "Start part 1": "Empezar la parte 1",
        "Start part 2": "Empezar la parte 2",
        "Repeat practice": "Repetir la práctica",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "Parte 1 terminada. Ahora cambia la pregunta.",
        "Done – thank you!": "Listo. ¡Gracias!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Ya empieza…",
        " of 2 · practice · trial ": " de 2 · práctica · ensayo ",
        " of 4": " de 4",
        " of 2 · trial ": " de 2 · ensayo ",
        " of 54": " de 54",
        // the feedback line
        "Correct": "Correcto",
        "The circle came first.": "Primero apareció el círculo.",
        "The square came first.": "Primero apareció el cuadrado.",
        "Both came at the same time.": "Aparecieron a la vez.",
        "They came one after the other.": "Aparecieron una tras otra.",
        "No answer recorded": "Sin respuesta",
        "Too early – wait for both shapes": "Demasiado pronto: espera a que aparezcan las dos formas",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página estaba en segundo plano. Este ensayo no cuenta. Continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque durante un ensayo cambió el tamaño de la ventana, el zoom o la orientación. Este ensayo no cuenta. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página estaba en segundo plano. Continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque cambió el tamaño de la ventana, el zoom o la orientación. Mantén el dispositivo quieto y continúa cuando quieras.",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Comprueba que el recuadro gris y los dos recuadros de respuesta se ven enteros y luego continúa.",
        "Continue": "Continuar",
        // "End task" and its dialog, verbatim
        "End task": "Terminar la tarea",
        "End the task? Your answers so far will then not count towards the class result.": "¿Quieres terminar la tarea? Si sales ahora, tus respuestas no cuentan para el resultado de la clase.",
        "Keep going": "Seguir",
        "End": "Terminar",
        "The question about ending appears after this trial.": "Al acabar este ensayo te preguntaremos si quieres terminar."
    }),
    summary: section({
        "Prior entry: temporal order vs simultaneity judgments": "Prior entry: juicios de orden temporal frente a juicios de simultaneidad",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "You ended the task early.": "Has terminado la tarea antes de tiempo.",
        "This round does not count towards the class result.": "Esta ronda no cuenta para el resultado de la clase.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "Orden: desplazamiento a favor de la forma marcada",
        "Simultaneity: shift towards the marked shape": "Simultaneidad: desplazamiento a favor de la forma marcada",
        "At 0 ms: marked shape chosen first": "Con 0 ms: forma marcada elegida primero",
        "Order correct at 100 and 133 ms": "Orden correcto con 100 y 133 ms",
        "missing": "sin dato",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "Tus respuestas por intervalo",
        "Onset difference:": "Intervalo:",
        "marked shape first (+) or later (−) (ms)": "forma marcada antes (+) o después (−) (ms)",
        "Marked shape first": "Forma marcada primero",
        "Answer ‘same time’": "Respuesta “a la vez”",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "Cuando las dos aparecieron a la vez, elegiste primero la forma de la casilla marcada en el ",
        " % of the trials.": " % de los ensayos.",
        "Across all onset differences, you chose the marked shape as if it had come ": "Con todos los intervalos juntos, elegiste la forma marcada como si hubiera aparecido ",
        " ms earlier.": " ms antes.",
        " ms later.": " ms después.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "Con todos los intervalos juntos, tus juicios de orden no se desplazaron ni a favor de la forma marcada ni a favor de la otra.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "En promedio, tus respuestas “a la vez” se centraron más o menos donde la forma marcada aparecía ",
        " ms later": " ms después",
        " ms earlier": " ms antes",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "En promedio, tus respuestas “a la vez” se centraron más o menos donde las dos formas aparecían exactamente a la vez.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "No hay suficientes respuestas válidas para tu valor de orden: se necesitan al menos 3 en cada intervalo y al menos 40 de 54 en total.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "Para tu valor de orden: en los intervalos grandes (100 y 133 ms) elegiste muy pocas veces la forma que de verdad apareció primero (menos del 75 %). Quizá tenías las teclas invertidas.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Para tu valor de orden: la tasa de fotogramas de tu dispositivo cambió durante la parte, así que los intervalos ya no son comparables.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "No hay suficientes respuestas válidas para tu valor de simultaneidad: se necesitan al menos 3 en cada intervalo y al menos 40 de 54 en total.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "Para tu valor de simultaneidad: elegiste “a la vez” con una frecuencia parecida en los intervalos pequeños y en los grandes; con eso no se puede calcular un punto central.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Para tu valor de simultaneidad: la tasa de fotogramas de tu dispositivo cambió durante la parte, así que los intervalos ya no son comparables.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Has repetido la tarea en este dispositivo: aquí ves tus valores, pero para el resultado de la clase solo cuenta la primera ronda."
    })
} satisfies TaskRuntimeCopyEntry
