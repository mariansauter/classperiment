import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "Predecir sol o lluvia con pistas",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "En cada pantalla verás algunas tarjetas. Predice si después hará sol o lloverá. Aprenderás las relaciones con el aviso de acierto o error. Las mismas tarjetas pueden ir seguidas unas veces de sol y otras de lluvia. Por eso, intenta encontrar la predicción que a la larga es más probable. No anotes nada.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "La F es la respuesta de la izquierda y la J, la de la derecha. También puedes tocar una respuesta. Decide aunque tengas dudas.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 ensayos de práctica y después 112 predicciones en 4 bloques, con una pausa tras cada uno de los tres primeros"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "Sol",
        "Rain": "Lluvia",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "Primero, cuatro ensayos de práctica con una tarjeta de estrella. No cuentan.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "La F es la respuesta de la izquierda y la J, la de la derecha. También puedes tocar o hacer clic en una respuesta.",
        "Tap the answer Sun or Rain.": "Toca la respuesta Sol o Lluvia.",
        // the specification's buttons
        "Start 4 practice trials": "Practicar 4 ensayos",
        "Start 112 predictions": "Empezar las 112 predicciones",
        "Continue": "Continuar",
        "End task": "Terminar la tarea",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "Ensayo de práctica ",
        " of 4": " de 4",
        "Prediction ": "Predicción ",
        " of 112": " de 112",
        // the specification's feedback
        "Today: Sun": "Hoy: sol",
        "Today: Rain": "Hoy: lluvia",
        "Your prediction was right": "Predicción correcta",
        "It turned out differently today": "Hoy ha sido al revés",
        "No prediction made": "Sin predicción",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "Práctica terminada. Ahora vienen 112 predicciones con otras cuatro tarjetas.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "Después de cada predicción verás qué tiempo hizo ese día. Tras 28, 56 y 84 predicciones hay una pausa.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "Pausa. Cuando quieras, presiona “Continuar”.",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "La práctica se ha puesto en pausa porque la página estaba en segundo plano o había otra ventana delante. Este ensayo de práctica se repetirá.",
        "Run interrupted": "Ronda interrumpida",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "La página estaba en segundo plano, había otra ventana delante o cambió el tamaño de la ventana o el zoom durante una predicción. Por eso esta ronda termina aquí y no entra en los resultados de la clase.",
        "The run will remain incomplete and will give no learning curve. End the task?": "La ronda quedará incompleta y no dará una curva de aprendizaje. ¿Quieres terminar la tarea?",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "Aprendizaje probabilístico de categorías: predicción meteorológica",
        "You ended the task early. This run gives no learning curve.": "Has terminado la tarea antes de tiempo. Esta ronda no da una curva de aprendizaje.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "La ronda se interrumpió: la página estaba en segundo plano, había otra ventana delante o cambió el tamaño de la ventana o el zoom durante una predicción. No entra en los resultados de la clase; tus valores describen solo esta ronda.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo (una experiencia de aprendizaje repetida). Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        // the specification's figure title
        "Choice of the more frequent category": "Elección de la categoría más frecuente",
        "Your choices of the more frequent category per block": "Tus elecciones de la categoría más frecuente por bloque",
        "Block ": "Bloque ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        " of ": " de ",
        "no value": "sin valor",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "Todavía no hay curva de aprendizaje completa: en cada bloque hacen falta al menos 18 ensayos respondidos, sin contar las combinaciones 50/50.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "Se cuentan las doce combinaciones que tienen una categoría más frecuente: una predicción es adecuada cuando nombra la categoría más frecuente para esas tarjetas, sea cual sea el tiempo que hizo ese día.",
        "Block 4 minus block 1": "Bloque 4 menos bloque 1",
        "points": "puntos",
        "choice of the more frequent category": "elección de la categoría más frecuente",
        "Hits on the actual weather": "Aciertos respecto al tiempo real",
        " answered predictions": " predicciones respondidas",
        "only for a complete run with at least 84 answered predictions": "solo en una ronda completa con al menos 84 predicciones respondidas",
        "No prediction in time": "Sin predicción a tiempo",
        "of ": "de ",
        " predictions shown": " predicciones mostradas",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "Si eliges siempre la categoría más frecuente (y en las dos combinaciones 50/50 eliges siempre lo mismo), aciertas exactamente 76 de los 112 días, ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": " %, con cualquiera de las secuencias preparadas: una buena predicción puede fallar en un día concreto.",
        "On the two 50/50 combinations (16 predictions): Sun ": "En las dos combinaciones 50/50 (16 predicciones): sol ",
        ", Rain ": ", lluvia ",
        ", no prediction ": ", sin predicción ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "Estos valores describen solo esta ronda. No son un diagnóstico ni una nota, y no miden la capacidad de memoria.",
        // the specification's button and the table
        "View the probability table": "Ver la tabla de probabilidades",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "Cada combinación apareció 8 veces. La tabla muestra cuántas veces le siguió sol, qué tiempo fue más frecuente y qué predijiste tú. Las tarjetas están en el mismo lugar que en tu pantalla.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "Cada combinación estaba prevista 8 veces. La tabla muestra cuántas veces le tocaba sol, qué tiempo era más frecuente y cómo respondiste en las predicciones que se mostraron antes del final. Las tarjetas están en el mismo lugar que en tu pantalla.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "círculo",
        "triangle": "triángulo",
        "square": "cuadrado",
        "plus": "cruz",
        "Your symbols for cues 1 to 4:": "Tus símbolos para las pistas 1 a 4:",
        "Cards": "Tarjetas",
        "Sun of 8": "Sol (de 8)",
        "More frequent": "Más frecuente",
        "Your predictions": "Tus predicciones",
        "Sun": "Sol",
        "Rain": "Lluvia",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "En esta combinación, el sol y la lluvia son igual de frecuentes.",
        "Sun ": "Sol ",
        " · Rain ": " · Lluvia ",
        " · none ": " · ninguna ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "Cada estudiante tenía sus propios símbolos para las pistas 1 a 4 (24 asignaciones equilibradas); su resultado personal muestra los suyos. Cada combinación apareció 8 veces; 56 días fueron de sol y 56 de lluvia.",
        "Cues present": "Pistas presentes",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "Pista ",
        "Cues ": "Pistas ",
        "P(sun)": "P(sol)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "Las pistas 1 y 2 apuntan a lluvia, las pistas 3 y 4 a sol, y las pistas 1 y 4 son las más fuertes. Los pesos −2, −1, +1 y +2 solo se usaron para construir la tabla: P(sol) = (4 + la suma de los pesos) / 8."
    })
} satisfies TaskRuntimeCopyEntry
