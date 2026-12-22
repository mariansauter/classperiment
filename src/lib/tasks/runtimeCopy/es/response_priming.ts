import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "Flechas y patrones",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "En cada ensayo aparece una flecha grande por encima o por debajo del centro. Indica hacia dónde apunta, lo más rápido posible y sin equivocarte: F para izquierda, J para derecha. En el teléfono, toca el recuadro izquierdo o el derecho, debajo de la imagen.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "No apartes la vista del centro. Justo antes de la flecha grande aparece ahí siempre, durante un instante, una flecha pequeña, y a menudo después un patrón de líneas. La flecha pequeña no indica hacia dónde apunta la grande: responde solo a la flecha grande.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "Primero harás 12 ensayos de práctica con aviso de acierto o error. Después vienen 168 ensayos en dos bloques, con una pausa corta, y al final una parte breve de 24 ensayos sobre la flecha pequeña. La tarea completa dura unos 6 minutos.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 ensayos de práctica; después, 168 ensayos en 2 bloques y 24 ensayos sobre la flecha pequeña",
        // the preview's captions and the fields' words
        "small arrow": "flecha pequeña",
        "pattern": "patrón",
        "large arrow (above or below)": "flecha grande (arriba o abajo)",
        "left": "izquierda",
        "right": "derecha"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "flecha pequeña",
        "pattern": "patrón",
        "large arrow (above or below)": "flecha grande (arriba o abajo)",
        "left": "izquierda",
        "right": "derecha",
        // the fields' accessible names
        "Left (F)": "Izquierda (F)",
        "Right (J)": "Derecha (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "¿Hacia dónde apuntaba la flecha pequeña?",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "Apoya el dispositivo en un lugar firme o sostenlo quieto. No pongas el brillo demasiado bajo y no lo cambies durante la tarea.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "La presentación breve no se ha podido mostrar con fiabilidad. Cierra otras ventanas activas o prueba la tarea en otro dispositivo.",
        "Turn off power-saving mode.": "Desactiva el modo de ahorro de energía.",
        "Try again": "Volver a intentarlo",
        "Skip today": "Omitir por hoy",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "La presentación breve no se ha mostrado con regularidad. Cierra otras ventanas, desactiva el modo de ahorro de energía y mantén esta página en primer plano.",
        "Continue when you are ready.": "Continúa cuando quieras.",
        "Continue": "Continuar",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Práctica terminada: ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " de 12 ensayos correctos. Ahora vienen 168 ensayos en dos bloques, con una pausa corta. A partir de ahora solo verás un aviso si te equivocas.",
        "Start the main part": "Empezar la parte principal",
        "Repeat practice": "Repetir la práctica",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "Pausa. Bloque 1 de 2 terminado. Sigue respondiendo solo a la flecha grande, lo más rápido posible y sin equivocarte.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "Ya casi está. Para terminar, 24 ensayos con otra tarea. La flecha pequeña estaba en todos los ensayos, también cuando aparecía el patrón. Ahora fíjate en la flecha pequeña del centro: después de cada ensayo te preguntaremos hacia dónde apuntaba. Si no la has visto, responde al azar. Tienes hasta 4 segundos para cada respuesta; aquí no hace falta ser rápido. No tienes que responder a la flecha grande.",
        "Start the identification part": "Empezar la identificación",
        "Done – thank you!": "Listo. ¡Gracias!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Ya empieza…",
        "Practice · trial ": "Práctica · ensayo ",
        " of 12": " de 12",
        "Identification · trial ": "Identificación · ensayo ",
        " of 24": " de 24",
        "Block ": "Bloque ",
        " of 2 · trial ": " de 2 · ensayo ",
        " of 84": " de 84",
        // the feedback line
        "Correct": "Correcto",
        "Wrong direction": "Dirección incorrecta",
        "Too early": "Demasiado pronto",
        "Too slow": "Demasiado tarde",
        "No answer recorded": "Sin respuesta",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "La tarea está en pausa.",
        "The last trial does not count.": "El último ensayo no cuenta.",
        "To continue, set the zoom back to how it was when this block began.": "Para continuar, vuelve a poner el zoom como estaba al empezar este bloque.",
        "Resume": "Reanudar",
        // "End task" and its two dialogs, verbatim
        "End task": "Terminar la tarea",
        "End the task? Your answers so far will then not count towards the class result.": "¿Quieres terminar la tarea? Si sales ahora, tus respuestas no cuentan para el resultado de la clase.",
        "End the identification part? Your answers from the main part stay saved.": "¿Quieres terminar la parte de identificación? Tus respuestas de la parte principal quedan guardadas.",
        "Keep going": "Seguir",
        "End": "Terminar",
        "The question about ending appears after this trial.": "Al acabar este ensayo te preguntaremos si quieres terminar."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "Priming de respuesta con flechas: primes visibles y enmascarados",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "La pantalla mostró menos de 50 fotogramas por segundo, así que las flechas breves no se pudieron presentar con fiabilidad.",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "You ended the task early. This round gives no priming effect.": "Has terminado la tarea antes de tiempo. Con esta ronda no se puede calcular el efecto de priming.",
        "It does not count towards the class result.": "No cuenta para el resultado de la clase.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "Sin patrón",
        "Pattern with the large arrow": "Patrón junto con la flecha grande",
        "Pattern before the large arrow": "Patrón antes de la flecha grande",
        "opposite minus same direction": "dirección contraria menos misma",
        "Small arrow identified – with pattern": "Flecha pequeña identificada: con patrón",
        "Small arrow identified – without pattern": "Flecha pequeña identificada: sin patrón",
        "Large arrow correct": "Flecha grande: correctas",
        " of ": " de ",
        // the table
        "Your response times (median, ms)": "Tus tiempos de respuesta (mediana, ms)",
        "Condition": "Condición",
        "same direction": "misma dirección",
        "opposite direction": "dirección contraria",
        "difference": "diferencia",
        "no pattern": "sin patrón",
        "pattern with the large arrow": "patrón junto con la flecha grande",
        "pattern before the large arrow": "patrón antes de la flecha grande",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "No hay suficientes ensayos válidos para tus valores: en cada una de las dos condiciones con patrón se necesitan al menos 22 respuestas correctas de 36 en menos de 1,5 s, tanto en la misma dirección como en la contraria.",
        "When the pattern came together with the large arrow, your median answer was ": "Cuando el patrón aparecía junto con la flecha grande, la mediana de tu tiempo de respuesta fue ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " ms mayor si la flecha pequeña apuntaba en la dirección contraria que si apuntaba en la misma.",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " ms menor si la flecha pequeña apuntaba en la dirección contraria que si apuntaba en la misma.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "Cuando el patrón aparecía junto con la flecha grande, la mediana de tu tiempo de respuesta fue la misma tanto si la flecha pequeña apuntaba en la misma dirección como si apuntaba en la contraria.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "No hay suficientes ensayos válidos para tu valor sin patrón (se necesitan al menos 6 de 12 en cada dirección).",
        "You identified the small arrow with the pattern correctly in ": "Identificaste bien la flecha pequeña con patrón en ",
        " trials (": " ensayos (",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": " %). Al azar se acierta, en promedio, la mitad. Menos aciertos no demuestran que no hayas visto la flecha pequeña: ",
        " trials are too few for that.": " ensayos son muy pocos para eso.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Has repetido la tarea en este dispositivo: aquí ves tus valores, pero para el resultado de la clase solo cuenta la primera ronda.",
        "You ended the part about the small arrow; there are no values for it.": "Has terminado la parte de la flecha pequeña; de esa parte no hay valores."
    })
} satisfies TaskRuntimeCopyEntry
