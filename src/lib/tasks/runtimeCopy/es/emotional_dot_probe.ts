import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "Dos palabras y un punto",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Mira la marca del centro. Después aparecen dos palabras. En cuanto aparezca el punto, indica si está a la izquierda o a la derecha, lo más rápido posible y sin equivocarte. No tienes que valorar las palabras.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "Presiona F o toca la zona izquierda si el punto está a la izquierda, y J o la zona derecha si está a la derecha. Tienes hasta 1,5 segundos; cuenta la primera respuesta.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Primero practicas 8 veces con aviso de acierto o error. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "8 practice trials, then 96 trials in 2 blocks": "8 ensayos de práctica y luego 96 ensayos en 2 bloques",
        // the example on the instructions page
        "Two words": "Dos palabras",
        "Then a dot: here on the left": "Luego, un punto: aquí a la izquierda",
        "left": "izquierda",
        "right": "derecha"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "Dos palabras",
        "Then a dot: here on the left": "Luego, un punto: aquí a la izquierda",
        // the answer areas (the specification's sides)
        "left": "izquierda",
        "right": "derecha",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Mira la marca del centro. Después aparecen dos palabras. En cuanto aparezca el punto, indica si está a la izquierda o a la derecha, lo más rápido posible y sin equivocarte. No tienes que valorar las palabras.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "Presiona F o toca la zona izquierda si el punto está a la izquierda, y J o la zona derecha si está a la derecha.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "Algunas palabras tienen que ver con el miedo, los conflictos y el dolor. Puedes omitir la tarea.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        // the status line
        "Get ready …": "Ya empieza…",
        "Practice trial ": "Ensayo de práctica ",
        " of 8": " de 8",
        "Trial ": "Ensayo ",
        " of 96": " de 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "Correcto",
        "The dot was on the left.": "El punto estaba a la izquierda.",
        "The dot was on the right.": "El punto estaba a la derecha.",
        "No answer recorded": "No se ha registrado ninguna respuesta",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "Práctica terminada. Ahora vienen 96 ensayos en dos bloques sin aviso de acierto o error, con una pausa corta después de los primeros 48.",
        "Start 96 trials": "Empezar los 96 ensayos",
        "Short break. Continue when you are ready.": "Pausa corta. Continúa cuando quieras.",
        "Continue": "Continuar",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "Terminar aquí",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "¿Quieres terminar la tarea aquí? Tus respuestas se guardan, pero con esta ronda no se podrá calcular la diferencia.",
        "Continue the task": "Seguir con la tarea",
        "End the task": "Terminar la tarea",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "Comprueba que el recuadro gris con las dos zonas de respuesta se ve entero y luego continúa.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque durante un ensayo ha cambiado el tamaño de la ventana, el zoom o la orientación. Este ensayo no cuenta. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Este ensayo no cuenta. Continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque ha cambiado el tamaño de la ventana, el zoom o la orientación. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Continúa cuando quieras.",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "Tarea dot-probe emocional: una demostración metodológica",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "You ended the task early. This round gives no difference value.": "Has terminado la tarea antes de tiempo. Con esta ronda no se puede calcular la diferencia.",
        "Your difference in this round:": "Tu diferencia en esta ronda:",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(punto en la palabra neutra menos punto en la palabra emocional). Describe solo esta ronda y no dice nada sobre tu nivel de ansiedad.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "No se puede hacer la comparación: en una de las cuatro combinaciones hay menos de 16 respuestas correctas válidas.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "Para los dos valores por bloque se necesitan al menos 8 respuestas correctas válidas por combinación y bloque.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "En cada par, una palabra era emocional (negativa) y la otra neutra. Congruente: el punto aparecía donde había estado la palabra emocional. Incongruente: aparecía donde había estado la palabra neutra. Los dos tipos eran igual de frecuentes. Una diferencia positiva significa que en esta ronda respondiste más rápido a los puntos que aparecían en el lugar de la palabra emocional; los valores cero y negativos son igual de válidos.",
        "Difference": "Diferencia",
        "incongruent minus congruent": "incongruente menos congruente",
        "Block 1": "Bloque 1",
        "Block 2": "Bloque 2",
        "Block 1 (ms)": "Bloque 1 (ms)",
        "Block 2 (ms)": "Bloque 2 (ms)",
        "difference in block 1": "diferencia en el bloque 1",
        "difference in block 2": "diferencia en el bloque 2",
        "Correct answers": "Respuestas correctas",
        "of": "de",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "Tu mediana del tiempo de respuesta por combinación (respuestas correctas de entre 150 y 1500 ms), con las respuestas válidas sobre los ensayos mostrados y las medianas de los dos bloques. Congruente es la media de las dos primeras filas; incongruente, la de las dos últimas.",
        "Combination": "Combinación",
        "Median": "Mediana",
        "Valid": "Válidas",
        "Emotional left, dot left": "Emocional a la izquierda, punto a la izquierda",
        "Emotional right, dot right": "Emocional a la derecha, punto a la derecha",
        "Emotional left, dot right": "Emocional a la izquierda, punto a la derecha",
        "Emotional right, dot left": "Emocional a la derecha, punto a la izquierda",
        "congruent": "congruente",
        "incongruent": "incongruente",
        "Correct answers when the dot was at the emotional word:": "Respuestas correctas cuando el punto estaba en la palabra emocional:",
        ", at the neutral word:": ", en la palabra neutra:",
        ". Errors:": ". Errores:",
        ", no answer within 1.5 seconds:": ", sin respuesta en 1,5 segundos:",
        ", too early (under 150 ms):": ", demasiado pronto (menos de 150 ms):",
        ", technically disturbed:": ", con fallo técnico:"
    })
} satisfies TaskRuntimeCopyEntry
