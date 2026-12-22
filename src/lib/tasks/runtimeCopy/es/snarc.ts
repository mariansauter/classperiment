import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "¿Par o impar?",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "En cada ensayo aparece un dígito en el centro. Decide si es par o impar, lo más rápido posible y sin equivocarte.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "Una de las dos respuestas va a la izquierda y la otra a la derecha. La tarea tiene dos partes y, después de la primera, la asignación cambia. Antes de cada parte verás la asignación y harás 8 ensayos de práctica con aviso de acierto o error.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "Con teclado: el índice izquierdo en la F y el derecho en la J (no respondas con clics). En el teléfono: sostenlo en vertical con las dos manos y toca el recuadro izquierdo con el pulgar izquierdo y el derecho con el pulgar derecho.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "Son 160 ensayos en total. La tarea completa dura unos 5 minutos."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "izquierda (F)",
        "right (J)": "derecha (J)",
        "Which side is even and which is odd is shown before each part.": "Antes de cada parte verás qué lado es par y cuál impar.",
        // the progress line
        "Get ready …": "Ya empieza…",
        "Practice · trial ": "Práctica · ensayo ",
        " of 8": " de 8",
        "Part ": "Parte ",
        " of 2 · trial ": " de 2 · ensayo ",
        " of 80": " de 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "par",
        "odd": "impar",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "Izquierda (tecla F): par · Derecha (tecla J): impar",
        "Left side – key F: odd · Right side – key J: even": "Izquierda (tecla F): impar · Derecha (tecla J): par",
        "Left field – left thumb: even · Right field – right thumb: odd": "Izquierda (pulgar izquierdo): par · Derecha (pulgar derecho): impar",
        "Left field – left thumb: odd · Right field – right thumb: even": "Izquierda (pulgar izquierdo): impar · Derecha (pulgar derecho): par",
        // the screens, verbatim
        "Part 1 of 2": "Parte 1 de 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "Responde lo más rápido posible y sin equivocarte. Primero harás 8 ensayos de práctica con aviso de acierto o error.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        "Practice is over: ": "Práctica terminada: ",
        " of 8 correct. Part ": " de 8 correctas. Ahora empieza la parte ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " de 2: 80 ensayos con esta asignación. A partir de ahora solo verás un aviso si te equivocas.",
        "Please answer with the keys F and J, not with the mouse.": "Responde con las teclas F y J, sin hacer clic.",
        "Start part 1": "Empezar la parte 1",
        "Start part 2": "Empezar la parte 2",
        "Repeat practice": "Repetir la práctica",
        "Part 1 is done – take a short break. Now the assignment switches:": "Parte 1 terminada: descansa un momento. Ahora cambia la asignación:",
        "You first practise 8 trials with feedback again.": "Primero vuelves a hacer 8 ensayos de práctica con aviso de acierto o error.",
        "Done – thank you!": "Listo. ¡Gracias!",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "Correcto",
        "Wrong": "Incorrecto",
        "Too slow": "Demasiado tarde",
        "Too early": "Demasiado pronto",
        "Left: even · Right: odd": "Izquierda: par · Derecha: impar",
        "Left: odd · Right: even": "Izquierda: impar · Derecha: par",
        "Too early – wait until the digit appears.": "Demasiado pronto: espera a que aparezca el dígito.",
        // the pause page, verbatim
        "The task is paused.": "La tarea está en pausa.",
        "The last trial does not count.": "El último ensayo no cuenta.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "Comprueba que el recuadro gris claro del dígito y los dos recuadros de respuesta se ven enteros y luego elige “Reanudar”.",
        "Resume": "Reanudar",
        // "End task" and its dialog, verbatim
        "End task": "Terminar la tarea",
        "End the task? Your answers so far will then not count towards the class result.": "¿Quieres terminar la tarea? Si sales ahora, tus respuestas no cuentan para el resultado de la clase.",
        "Keep going": "Seguir",
        "End": "Terminar",
        "The question about ending appears after this trial.": "Al acabar este ensayo te preguntaremos si quieres terminar."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "Efecto SNARC: números y espacio en el juicio de paridad",
            "You skipped the task.": "Has omitido la tarea.",
            "Your participation is counted.": "Se ha registrado tu participación.",
            "You ended the task early. This round gives no slope.": "Has terminado la tarea antes de tiempo. Con esta ronda no se puede calcular la pendiente.",
            "It does not count towards the class result.": "No cuenta para el resultado de la clase.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "Tu pendiente",
            "per number step": "por paso numérico",
            "Large minus small digits": "Dígitos grandes menos pequeños",
            "Correct": "Correctas",
            "Response time (median)": "Tiempo de respuesta (mediana)",
            "missing": "sin dato",
            // the personal figure
            "right minus left (ms)": "derecha menos izquierda (ms)",
            "Digit": "Dígito",
            "Above 0: faster on the left · below 0: faster on the right": "Por encima de 0: más rápido a la izquierda · por debajo de 0: más rápido a la derecha",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "En tu caso, con cada unidad que crecía el número, el lado derecho ganaba en promedio ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " ms de ventaja sobre el izquierdo: respondiste relativamente más rápido a los números pequeños con la izquierda y a los grandes con la derecha.",
            "With every number one step larger, the left side gained ": "En tu caso, con cada unidad que crecía el número, el lado izquierdo ganaba en promedio ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " ms de ventaja sobre el derecho: es el patrón inverso al típico en quienes leen de izquierda a derecha.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "En tu caso, la diferencia entre derecha e izquierda no dependió del tamaño del número (pendiente 0,0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "Un solo valor obtenido con 160 ensayos es muy incierto: en una segunda ronda probablemente saldría un valor bastante distinto, y aunque el efecto sea real, muchas personas muestran por azar la dirección contraria.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "No hay suficientes respuestas válidas para calcular tu pendiente: para cada dígito y en cada lado se necesitan al menos 5 respuestas correctas de entre 200 y 1500 ms.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Has repetido la tarea en este dispositivo: aquí ves tus valores, pero para el resultado de la clase solo cuenta la primera ronda.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "Has respondido sobre todo con clics o con un lápiz táctil. Si el puntero tiene que desplazarse entre los recuadros, cambian los tiempos de respuesta de cada lado.",
            "That is why this round does not count towards the class result.": "Por eso esta ronda no cuenta para el resultado de la clase."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "Diferencia derecha menos izquierda por dígito con la recta de ajuste, pendiente ",
            " ms per number step": " ms por paso numérico"
        }
    )
} satisfies TaskRuntimeCopyEntry
