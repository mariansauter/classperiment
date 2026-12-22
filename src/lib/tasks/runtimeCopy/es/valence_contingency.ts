import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "Clasificar palabras rápido",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "Decide lo más rápido posible y sin equivocarte si la palabra de abajo nombra algo agradable o desagradable. Antes de cada palabra aparece una cadena de letras sin significado. Responde a la palabra de abajo. Las teclas que debes usar se indican en la parte inferior de la pantalla.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "También puedes tocar los dos recuadros de abajo. Mientras aparecen las palabras, mantén esta página en primer plano. Puedes omitir la tarea en cualquier momento.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 ensayos de práctica y después 3 bloques de 48 ensayos y 4 preguntas cortas"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "Agradable",
        "Unpleasant": "Desagradable",
        "pleasant": "agradable",
        "unpleasant": "desagradable",
        "left": "izquierda",
        "right": "derecha",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F o el recuadro izquierdo: agradable. J o el recuadro derecho: desagradable.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F o el recuadro izquierdo: desagradable. J o el recuadro derecho: agradable.",
        "Left area: pleasant. Right area: unpleasant.": "Recuadro izquierdo: agradable. Recuadro derecho: desagradable.",
        "Left area: unpleasant. Right area: pleasant.": "Recuadro izquierdo: desagradable. Recuadro derecho: agradable.",
        // the start screen
        "These six words appear. Sort each one into its category:": "Aparecen estas seis palabras. Asigna cada una a su categoría:",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "Primero, 12 ensayos de práctica con el signo XXXX; después, 3 bloques de 48 ensayos y 4 preguntas cortas.",
        "Start 12 practice trials": "Empezar 12 ensayos de práctica",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "Práctica",
        "Trial ": "Ensayo ",
        " of 12": " de 12",
        "Block ": "Bloque ",
        " of 3": " de 3",
        " of 48": " de 48",
        // the specification's feedback
        "Wrong category": "Categoría incorrecta",
        "No answer": "Sin respuesta",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "Práctica terminada.",
        " of 12 correct and in time": " de 12 correctas y a tiempo",
        "For these words the answer did not fit or came too late:": "En estas palabras la respuesta fue incorrecta o llegó demasiado tarde:",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "Algunas respuestas llegaron en menos de 200 ms, demasiado rápido para contar. Responde cuando hayas leído la palabra de abajo.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "Algunos ensayos tuvieron problemas técnicos (página en segundo plano, otra ventana delante, cambios en la ventana o tiempos de presentación irregulares); aquí no cuentan.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "Si las palabras o la tarea te resultan difíciles, puedes saltarte la tarea con “Omitir la tarea”. No pasa nada.",
        "The words and their categories:": "Las palabras y sus categorías:",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "En la parte principal aparece arriba una cadena de letras en lugar de XXXX. Sigue respondiendo a la palabra de abajo. Son 3 bloques de 48 ensayos, con una pausa entre bloques.",
        "Start main task": "Empezar la tarea",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "Pausa. Cuando quieras, sigue con “Continuar”.",
        "Next: block ": "Siguiente: bloque ",
        " of 3.": " de 3.",
        "Continue": "Continuar",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "Para terminar, vienen cuatro preguntas cortas sobre las cadenas de letras; tienes como máximo 6 segundos para cada una.",
        "Question ": "Pregunta ",
        " of 4": " de 4",
        "Which kind of word followed more often?": "¿Qué tipo de palabra solía venir después?",
        "don't know": "no lo sé",
        "Keys 1 to 3, or the arrow keys and Enter.": "Teclas del 1 al 3, o las teclas de flecha y Enter.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "La tarea se ha puesto en pausa: la página quedó en segundo plano, había otra ventana delante o cambió el tamaño de la ventana o el zoom durante un ensayo. Este ensayo no cuenta. Con “Reanudar” viene el siguiente ensayo.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "La tarea se ha puesto en pausa porque la página quedó en segundo plano o había otra ventana delante. Tu última respuesta se ha guardado. Con “Reanudar” viene el siguiente ensayo.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "La tarea se ha puesto en pausa porque la página quedó en segundo plano o había otra ventana delante. Con “Reanudar” viene el siguiente ensayo.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "La tarea se ha puesto en pausa porque la página quedó en segundo plano o había otra ventana delante. Con “Reanudar” viene la siguiente pregunta.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "La tarea se ha puesto en pausa porque la página quedó en segundo plano o había otra ventana delante. Con “Reanudar” vuelve a aparecer la pregunta.",
        "Resume": "Reanudar",
        "Done. Thank you.": "Listo. Gracias.",
        // "Skip task" and its question
        "Skip task": "Omitir la tarea",
        "Skip the task? Your run is then not part of the class results.": "¿Quieres omitir la tarea? Si la omites, tu ronda no entra en los resultados de la clase.",
        "Back to the task": "Volver a la tarea",
        "The question follows after this trial.": "Al acabar este ensayo te preguntaremos si quieres omitir la tarea.",
        "You can confirm skipping after this question.": "Después de esta pregunta podrás confirmar que quieres omitir la tarea."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "Aprendizaje de contingencias de valencia: categorías de palabras predecibles",
        "You skipped the task. This run gives no values and is not part of the class results.": "Has omitido la tarea. Esta ronda no da valores y no entra en los resultados de la clase.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "Más de 7 ensayos tuvieron problemas técnicos (página en segundo plano, otra ventana delante, cambios en la ventana o tiempos de presentación irregulares). Por eso esta ronda no entra en la comparación de la clase.",
        // the specification's main value
        "Additional time for rare combinations: ": "Tiempo extra en combinaciones infrecuentes: ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "Para cada cadena de letras, la mediana de tus respuestas correctas en combinaciones infrecuentes menos la de las combinaciones frecuentes (bloques 2 y 3) y, después, la media de las cuatro diferencias. Un signo menos significa que respondiste más rápido en las combinaciones infrecuentes.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "No hay suficientes respuestas correctas en las cuatro cadenas de letras para una comparación completa del TR.",
        "Frequent combination": "Combinación frecuente",
        "Rare combination": "Combinación infrecuente",
        "mean of four medians": "media de cuatro medianas",
        "Errors, frequent": "Errores, comb. frecuente",
        "Errors, rare": "Errores, comb. infrecuente",
        "blocks 2 and 3": "bloques 2 y 3",
        "No answer in time": "Sin respuesta a tiempo",
        "blocks 2 and 3, of 96": "bloques 2 y 3, de 96",
        "Under 200 ms": "Menos de 200 ms",
        "logged, not scored": "registradas, no cuentan",
        "Rare − frequent, category named": "Infrecuente − frecuente, categoría identificada",
        "Rare − frequent, category not named": "Infrecuente − frecuente, categoría no identificada",
        " of 4 letter strings": " de 4 cadenas de letras",
        "Block 1 (lead-in, not in the main value): ": "Bloque 1 (aprendizaje inicial, no entra en el valor principal): ",
        "Block 2: ": "Bloque 2: ",
        "Block 3: ": "Bloque 3: ",
        "frequent ": "frecuente ",
        " · rare ": " · infrecuente ",
        "Your four letter strings": "Tus cuatro cadenas de letras",
        "Letter string": "Cadena de letras",
        "Mostly followed by": "Seguida sobre todo de",
        "Your answer": "Tu respuesta",
        "Fits?": "¿Coincide?",
        "pleasant words": "palabras agradables",
        "unpleasant words": "palabras desagradables",
        "pleasant": "agradable",
        "unpleasant": "desagradable",
        "don't know": "no lo sé",
        "no answer": "sin respuesta",
        "fits": "coincide",
        "does not fit": "no coincide",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "Que falten respuestas o que sean incorrectas no demuestra que hayas aprendido sin darte cuenta.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "Estos valores describen solo esta ronda. No son un diagnóstico y no dicen nada sobre si una cadena de letras te gusta más o menos."
    })
} satisfies TaskRuntimeCopyEntry
