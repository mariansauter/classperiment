import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "Memorizar pares de palabras",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Enseguida verás pares de palabras, uno tras otro, durante cuatro segundos cada uno. Para cada primera palabra, memoriza la segunda. Son dos listas, una después de la otra. Después verás la primera palabra de un par y escribirás la segunda: primero para la primera lista y luego para la segunda. Si no lo sabes seguro, puedes adivinar. No anotes nada.",
        "First you practise with two word pairs.": "Primero practicas con dos pares de palabras.",
        "Keep this page in front while the word pairs are shown.": "Mantén esta página en primer plano mientras se muestran los pares de palabras.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "2 pares de práctica y luego dos listas de 15 pares de palabras y 20 preguntas"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Enseguida verás pares de palabras, uno tras otro, durante cuatro segundos cada uno. Para cada primera palabra, memoriza la segunda. Son dos listas, una después de la otra. Después verás la primera palabra de un par y escribirás la segunda: primero para la primera lista y luego para la segunda. Si no lo sabes seguro, puedes adivinar. No anotes nada.",
        "First you practise with two word pairs.": "Primero practicas con dos pares de palabras.",
        "Keep this page in front while the word pairs are shown.": "Mantén esta página en primer plano mientras se muestran los pares de palabras.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "Sostén el teléfono en vertical: en horizontal, el teclado en pantalla tapa las palabras.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        // the progress lines
        "Practice · Pair ": "Práctica · par ",
        " of 2": " de 2",
        "List 1 · Pair ": "Lista 1 · par ",
        "List 2 · Pair ": "Lista 2 · par ",
        " of 15": " de 15",
        "Practice · Question ": "Práctica · pregunta ",
        "First list · Question ": "Primera lista · pregunta ",
        "Second list · Question ": "Segunda lista · pregunta ",
        " of 10": " de 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "Ahora, dos preguntas de práctica. Verás la primera palabra de un par. Escribe la segunda y confirma con Enter o con “Siguiente”.",
        "Start practice questions": "Empezar las preguntas de práctica",
        "Second word": "Segunda palabra",
        "Correct.": "Correcto.",
        "The word was: ": "La palabra era: ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "Práctica terminada. Enseguida empieza la primera lista, con 15 pares de palabras.",
        "Start the first list": "Empezar la primera lista",
        "The practice was paused. Continue when you are ready.": "La práctica se ha puesto en pausa. Continúa cuando quieras.",
        "Continue": "Continuar",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "La primera lista ha terminado. Enseguida empieza la segunda lista, con 15 pares de palabras. Memoriza también estos pares; después te preguntaremos por las dos listas.",
        "Start the second list": "Empezar la segunda lista",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "La lista se ha interrumpido porque la página no estaba en primer plano. Puedes seguir, pero tus respuestas solo aparecerán en tu resultado, no en la comparación de la clase.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "Ahora te preguntamos por la primera lista. Verás la primera palabra de un par. Escribe la segunda palabra que la acompañaba en la primera lista y confirma con Enter o con “Siguiente”. Si no te acuerdas, elige “No lo sé”. Tienes doce segundos para cada pregunta.",
        "Questions about the first list": "Preguntas sobre la primera lista",
        "Word from the first list": "Palabra de la primera lista",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "Ahora te preguntamos por la segunda lista. Escribe cada vez la segunda palabra que la acompañaba en la segunda lista.",
        "Questions about the second list": "Preguntas sobre la segunda lista",
        "Word from the second list": "Palabra de la segunda lista",
        "Next": "Siguiente",
        "Don’t know": "No lo sé",
        "Type a word or choose “Don’t know”.": "Escribe una palabra o elige “No lo sé”.",
        "Only one word, please.": "Escribe una sola palabra.",
        "At most 40 characters.": "Como máximo 40 caracteres.",
        "Time is up": "Tiempo agotado",
        "This question was interrupted and is not scored.": "Esta pregunta se ha interrumpido y no cuenta.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "Una última pregunta: ¿en la segunda lista había palabras que ya estaban en la primera?",
        "Yes": "Sí",
        "No": "No",
        "Not sure": "No lo tengo claro",
        "Save answer": "Guardar la respuesta",
        "Continue without answering": "Continuar sin responder",
        "Done. Thank you!": "Listo. ¡Gracias!",
        // "End task" (the platform's EndTaskControl)
        "End task": "Terminar la tarea",
        "End the task now? Your answers will then not be analysed.": "¿Quieres terminar la tarea ahora? Si sales, tus respuestas no se analizarán.",
        "Keep going": "Seguir",
        "End": "Terminar",
        "The task will pause after this word pair.": "La tarea se pondrá en pausa al acabar este par de palabras.",
        "The task will pause after this question.": "La tarea se pondrá en pausa al acabar esta pregunta."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "Tu resultado",
        "You skipped the task.": "Has omitido la tarea.",
        "You ended the task early. Your answers were not analysed.": "Has terminado la tarea antes de tiempo. Tus respuestas no se han analizado.",
        "A study list was interrupted; your answers are not part of the class comparison.": "Se ha interrumpido una de las listas de estudio; tus respuestas no entran en la comparación de la clase.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "First list asked": "Se pregunta por la primera lista",
        "Second list asked": "Se pregunta por la segunda lista",
        "Cue word only in the first list": "Palabra clave solo en la primera lista",
        "Cue word also in the second list": "Palabra clave también en la segunda lista",
        "Cue word only in the second list": "Palabra clave solo en la segunda lista",
        "Cue word also in the first list": "Palabra clave también en la primera lista",
        " of ": " de ",
        "Retroactive interference": "Interferencia retroactiva",
        "Proactive interference": "Interferencia proactiva",
        "Answers from the other list": "Respuestas de la otra lista",
        "points": "puntos",
        "not available": "no se puede calcular",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "Así estaba construida la tarea: diez palabras clave aparecían en las dos listas, cada vez con una segunda palabra distinta. En tu caso, por ejemplo, primero “",
        "”, then “": "” y después “",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "”. Otras diez palabras clave aparecían solo en una de las dos listas. Cuando la segunda lista dificulta recordar la primera, se habla de interferencia retroactiva; cuando la primera lista dificulta recordar la segunda, de interferencia proactiva. Un valor positivo significa que, con las palabras clave de las dos listas, recuerdas menos palabras. Con cinco pares por condición, cada respuesta mueve tu valor 20 puntos o más, así que tu valor no dice nada sobre tu memoria. Después de ver 30 pares una sola vez, es normal acertar pocas.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "Palabra clave",
        "First list": "Primera lista",
        "Second list": "Segunda lista",
        "Asked about": "Se pregunta por",
        "only in the first list": "solo en la primera lista",
        "in both lists": "en las dos listas",
        "only in the second list": "solo en la segunda lista",
        "cue – word": "clave – palabra",
        "cue – word 1": "clave – palabra 1",
        "cue – word 2": "clave – palabra 2",
        "first list": "primera lista",
        "second list": "segunda lista",
        "Example of a cue word in both lists: “": "Ejemplo de palabra clave en las dos listas: “",
        "” in the first list, “": "” en la primera lista y “",
        "” in the second.": "” en la segunda.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "Cinco palabras clave en cada fila; se preguntó una vez por cada palabra clave. Interferencia retroactiva: fila 1 menos fila 2. Interferencia proactiva: fila 3 menos fila 4."
    })
} satisfies TaskRuntimeCopyEntry
