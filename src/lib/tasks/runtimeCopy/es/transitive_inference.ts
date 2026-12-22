import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "Averiguar una jerarquía",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "Seis nombres inventados forman una jerarquía fija. En cada par, elige el nombre que está más arriba en esa jerarquía. Al principio puedes adivinar. En la fase de aprendizaje, después de cada respuesta verás qué nombre está más arriba. Más adelante se te preguntarán pares conocidos y pares nuevos, sin aviso de acierto o error. La jerarquía es siempre la misma. No anotes nada.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "Responde con la tarjeta izquierda o la derecha, o con las teclas F (izquierda) y J (derecha). Cada par se ve como máximo 4 segundos. No hay opción “No lo sé” y no se puede saltar ningún par; puedes terminar la tarea en cualquier momento con “Terminar la tarea”.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 comparaciones de práctica, de 2 a 4 bloques de aprendizaje de 20 comparaciones y luego 48 comparaciones de prueba"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "Primero, cuatro comparaciones de práctica con otros dos nombres. No cuentan.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "Elige el nombre que está más arriba: tarjeta izquierda o F, tarjeta derecha o J.",
        "Choose the name that ranks higher: tap its card.": "Elige el nombre que está más arriba: toca su tarjeta.",
        // the specification's buttons
        "Start practice": "Empezar la práctica",
        "Start learning": "Empezar el aprendizaje",
        "Start test": "Empezar la prueba",
        // the specification's counters
        "Practice comparison ": "Comparación de práctica ",
        " of 4": " de 4",
        "Learning block ": "Bloque de aprendizaje ",
        " of at most 4": " de 4 como máximo",
        "Comparison ": "Comparación ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · Comparación ",
        " of 20": " de 20",
        " of 48": " de 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "Correcto: ",
        " ranks higher.": " está más arriba.",
        "No answer. ": "Sin respuesta. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "Pausa corta. Enseguida empieza el bloque de aprendizaje ",
        " of at most 4 follows in a moment.": " de 4 como máximo.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "Práctica terminada. Ahora empieza la fase de aprendizaje con los seis nombres de la jerarquía.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "Después de cada respuesta verás qué nombre está más arriba. Hay de 2 a 4 bloques de aprendizaje de 20 comparaciones.",
        // the end of learning, called neutrally
        "The learning phase is over.": "Fase de aprendizaje terminada.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "Ahora vienen 48 comparaciones sin aviso de acierto o error. Algunos pares ya los conoces de la fase de aprendizaje; otros son nuevos. Igual que antes, elige el nombre que está más arriba; la jerarquía es la misma. Si dudas, decide lo mejor que puedas.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "La práctica se ha puesto en pausa porque la página estaba en segundo plano o había otra ventana delante. Esta comparación de práctica se repetirá. Continúa cuando quieras.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "La práctica se ha puesto en pausa porque la página estaba en segundo plano o había otra ventana delante. Ahora viene la siguiente comparación de práctica. Continúa cuando quieras.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "La práctica se ha puesto en pausa porque la página estaba en segundo plano o había otra ventana delante. La práctica ha terminado. Continúa cuando quieras.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "La página estaba en segundo plano o había otra ventana delante. Por eso esta ronda no entra en los resultados de la clase; aun así, verás tu propio resultado. Continúa cuando quieras.",
        "Continue": "Continuar",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "La ronda quedará incompleta. ¿Quieres terminar la tarea?",
        "End task": "Terminar la tarea",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "Inferencia transitiva: aprender un orden oculto",
        "You ended the task early. This run gives no transfer value.": "Has terminado la tarea antes de tiempo. Con esta ronda no se obtiene un valor de transferencia.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "La ronda se interrumpió: la página estaba en segundo plano, había otra ventana delante o se abrió el diálogo para terminar durante una comparación. No entra en los resultados de la clase; tus valores describen solo esta ronda.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo (exposición previa). Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "Has alcanzado el criterio de aprendizaje.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "No se alcanzó el criterio de aprendizaje en los bloques disponibles. Por eso el valor de la prueba describe una jerarquía que quizá aún no estaba bien aprendida.",
        "Learning blocks completed:": "Bloques de aprendizaje completados:",
        "Block ": "Bloque ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": ": ",
        " of 20 correct": " de 20 correctas",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "Faltan demasiadas decisiones:",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " de 48 comparaciones de prueba quedaron sin respuesta. Los valores de la prueba solo se te muestran a ti, de forma descriptiva.",
        "Untrained inner pairs": "Pares internos no entrenados",
        "correct: ": "correctas: ",
        " of 24": " de 24",
        "Trained neighbouring pairs": "Pares contiguos entrenados",
        " of 10": " de 10",
        "Untrained pairs with an endpoint": "Pares no entrenados con un extremo",
        " of 14": " de 14",
        "First encounter with each inner pair": "Primera vez con cada par interno",
        "correct out of 3 – very few comparisons, very uncertain": "correctas de 3: muy pocas comparaciones, muy incierto",
        "Rank distance": "Distancia en la jerarquía",
        "Distance 2: ": "Distancia 2: ",
        "Distance 3: ": "Distancia 3: ",
        "Accuracy at distance 3 minus distance 2:": "Precisión con distancia 3 menos distancia 2:",
        " points": " puntos",
        "Time of correct answers (median): distance 2 ": "Tiempo de las respuestas correctas (mediana): distancia 2 ",
        " ms, distance 3 ": " ms, distancia 3 ",
        " ms; distance 2 minus distance 3: ": " ms; distancia 2 menos distancia 3: ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "No hay suficientes respuestas correctas en los tres pares internos para comparar los tiempos.",
        "No answer within 4 s:": "Sin respuesta en 4 s:",
        " of 48": " de 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "Estos valores describen solo esta ronda. No son un diagnóstico ni una nota; con esta tarea sola no se puede saber cómo se aprendió la jerarquía.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "Ver la jerarquía",
        "highest rank": "puesto más alto",
        "lowest rank": "puesto más bajo"
    })
} satisfies TaskRuntimeCopyEntry
