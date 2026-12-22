import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "Categorías y ejemplos",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Verás pares formados por una categoría y un ejemplo, como TIEMPO – Granizo. Memoriza bien los pares. Después te preguntaremos por algunos de los ejemplos: verás la categoría y el principio de la palabra, y tendrás que escribir la palabra completa. Tras una tarea corta con dígitos, habrá más preguntas sobre los pares. No anotes nada y mantén esta página en primer plano.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "Siguiente",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "Categorías y ejemplos",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Verás pares formados por una categoría y un ejemplo, como TIEMPO – Granizo. Memoriza bien los pares. Después te preguntaremos por algunos de los ejemplos: verás la categoría y el principio de la palabra, y tendrás que escribir la palabra completa. Tras una tarea corta con dígitos, habrá más preguntas sobre los pares. No anotes nada y mantén esta página en primer plano.",
        "Try the procedure": "Probar cómo funciona",
        "Skip task": "Omitir la tarea",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "La práctica se ha puesto en pausa. Continúa cuando quieras.",
        "Continue": "Continuar",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "Ahora, dos preguntas de ejemplo. Escribe la palabra completa y presiona Enter o toca “Siguiente”.",
        "Start the sample questions": "Empezar los ejemplos",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "Ahora verás 24 pares de categoría y ejemplo, cada uno durante 3 segundos. Memoriza todos los pares que puedas. No anotes nada.",
        "Start the pairs": "Empezar con los pares",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "La página ha pasado a segundo plano y los pares se han interrumpido. Esta ronda no cuenta para la comparación de la clase, pero puedes terminar la tarea.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "Ahora, algunas preguntas sobre los pares. Verás la categoría y las dos primeras letras de una palabra de los pares. Escribe la palabra completa y presiona Enter o toca “Siguiente”. Si no se te ocurre nada, elige “Siguiente”. Tienes hasta 7 segundos para cada una.",
        "Start the questions": "Empezar las preguntas",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "La página ha pasado a segundo plano y las preguntas se han interrumpido. Esta ronda no cuenta para la comparación de la clase, pero puedes terminar la tarea.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "Una tarea corta con dígitos: decide en cada dígito si es par o impar. Tecla F o “par”, tecla J o “impar”. Cada dígito se ve durante 3 segundos.",
        "Start the digits": "Empezar con los dígitos",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "Para terminar: verás una categoría y la primera letra de una palabra de los pares. Escribe la palabra completa. No sabrás si has acertado. Tienes hasta 8 segundos para cada una.",
        "Start the final questions": "Empezar las preguntas finales",
        "The page was in the background. This question does not count. The next question follows.": "La página ha pasado a segundo plano. Esta pregunta no cuenta. Ahora viene la siguiente.",
        "Done. Your answers are saved.": "Listo. Tus respuestas se han guardado.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "Práctica · par ",
        " of 2": " de 2",
        "Pair ": "Par ",
        " of 24": " de 24",
        "Practice · Question ": "Práctica · pregunta ",
        "Question ": "Pregunta ",
        " of 18": " de 18",
        "Digit ": "Dígito ",
        " of 10": " de 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "Correcto.",
        "The word was: ": "La palabra era: ",
        "word begins with": "palabra que empieza por",
        "Please type one word only.": "Escribe una sola palabra.",
        "At most 40 characters.": "Como máximo 40 caracteres.",
        "Nothing comes to mind? Just press “Next”.": "¿No se te ocurre nada? Elige “Siguiente”.",
        // the digits
        "Even or odd?": "¿Par o impar?",
        "even": "par",
        "odd": "impar",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "Terminar la tarea",
        "End the task now? Your answers so far will then not be analysed.": "¿Quieres terminar la tarea ahora? Si sales, tus respuestas no se analizarán.",
        "Continue task": "Seguir con la tarea",
        "The task stops after the current pair, question or digit.": "La tarea se detendrá al acabar el par, la pregunta o el dígito actual."
    }),
    summary: section({
        "You skipped the task.": "Has omitido la tarea.",
        "You ended the task early. No result was computed.": "Has terminado la tarea antes de tiempo. No se ha calculado ningún resultado.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "Palabras practicadas (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "Palabras de comparación de Rp+ (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "Palabras no practicadas de categorías practicadas (Rp−)",
        "Comparison words for Rp− (Nrp−)": "Palabras de comparación de Rp− (Nrp−)",
        " of ": " de ",
        "Your difference Nrp− minus Rp−: ": "Tu diferencia Nrp− menos Rp−: ",
        "Your practice benefit Rp+ minus Nrp+: ": "Tu beneficio de la práctica Rp+ menos Nrp+: ",
        "cannot be determined": "no se puede calcular",
        " points": " puntos",
        "In the first questions you practised words from: ": "En las primeras preguntas practicaste palabras de: ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "Con seis palabras en cada grupo, una sola palabra cambia tu valor unos 17 puntos. Por eso tu valor individual es muy incierto; solo la media de la clase dice algo.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "Tu ronda no entra en la comparación de la clase porque ya habías empezado la tarea en este dispositivo.",
        "Your run is not in the class comparison because the first questions were interrupted.": "Tu ronda no entra en la comparación de la clase porque las primeras preguntas se interrumpieron.",
        "Your run is not in the class comparison because the pairs were interrupted.": "Tu ronda no entra en la comparación de la clase porque los pares se interrumpieron.",
        "Your run is not in the class comparison because the first questions have no answer.": "Tu ronda no entra en la comparación de la clase porque las primeras preguntas no tienen ninguna respuesta.",
        "Your run is not in the class comparison because the final questions have no answer.": "Tu ronda no entra en la comparación de la clase porque las preguntas finales no tienen ninguna respuesta.",
        "Your run is not in the class comparison because too few questions were valid.": "Tu ronda no entra en la comparación de la clase porque hubo muy pocas preguntas válidas.",
        "Your run is not in the class comparison because it used an earlier word list.": "Tu ronda no entra en la comparación de la clase porque usó una lista de palabras anterior.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "Las categorías que practicaste se asignaron al azar. El servidor repartió cuatro versiones por turnos, así que en la clase cada categoría y cada palabra se practicó más o menos el mismo número de veces. La pregunta era cómo afecta practicar algunas palabras a las otras palabras de la misma categoría.",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "Las categorías que practicaste se asignaron al azar. Con muchas personas, cada categoría y cada palabra se practica el mismo número de veces. La pregunta era cómo afecta practicar algunas palabras a las otras palabras de la misma categoría.",
        // the projector's panel (rendered with this section)
        "German word material": "Material en alemán",
        "English word material": "Material en inglés",
        "Half": "Mitad",
        "Category": "Categoría",
        "Set 1": "Conjunto 1",
        "Set 2": "Conjunto 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "El servidor asignó a cada persona qué mitad y qué conjunto practicaba (versiones A1, A2, B1, B2)."
    })
} satisfies TaskRuntimeCopyEntry
