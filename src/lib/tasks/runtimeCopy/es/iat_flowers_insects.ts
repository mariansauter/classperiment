import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "Asignar palabras a categorías",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "Vas a asignar palabras a uno de los dos lados de respuesta. Arriba se indica qué categorías van en cada lado. Responde lo más rápido posible y sin equivocarte. Si te equivocas, aparece una cruz: elige el lado correcto para seguir. Entre algunos bloques cambian las categorías; lee con atención cada nueva asignación. Son siete bloques. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "Usa la F para el lado izquierdo y la J para el derecho o, en una pantalla táctil, los dos botones laterales.",
        "Total trials: 190 in 7 sections": "Ensayos en total: 190 en 7 bloques"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "En esta tarea, cada palabra pertenece a una sola de estas categorías. Asigna siempre las palabras según esta clasificación.",
        "Start the first section": "Empezar el primer bloque",
        "Back to the section": "Volver al bloque",
        "End run": "Terminar la tarea",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "¿Quieres terminar ahora? Tus respuestas hasta aquí se guardan, pero sin los siete bloques no hay puntuación D.",
        "Continue the task": "Seguir con la tarea",
        "Yes, end the run": "Sí, terminar",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "Ahora Blumen e Insekten cambian de lado. Angenehm y Unangenehm se quedan donde estaban.",
        "The sides for Flores and Insectos are now swapped. Agradable and Desagradable keep their sides.": "Ahora Flores e Insectos cambian de lado. Agradable y Desagradable se quedan donde estaban.",
        "When you are ready, start section 1 of 7.": "Cuando quieras, empieza el bloque 1 de 7.",
        "When you are ready, start section 2 of 7.": "Cuando quieras, empieza el bloque 2 de 7.",
        "When you are ready, start section 3 of 7.": "Cuando quieras, empieza el bloque 3 de 7.",
        "When you are ready, start section 4 of 7.": "Cuando quieras, empieza el bloque 4 de 7.",
        "When you are ready, start section 5 of 7.": "Cuando quieras, empieza el bloque 5 de 7.",
        "When you are ready, start section 6 of 7.": "Cuando quieras, empieza el bloque 6 de 7.",
        "When you are ready, start section 7 of 7.": "Cuando quieras, empieza el bloque 7 de 7.",
        "Start section 1": "Empezar el bloque 1",
        "Start section 2": "Empezar el bloque 2",
        "Start section 3": "Empezar el bloque 3",
        "Start section 4": "Empezar el bloque 4",
        "Start section 5": "Empezar el bloque 5",
        "Start section 6": "Empezar el bloque 6",
        "Start section 7": "Empezar el bloque 7",
        "Show the category overview": "Ver el resumen de categorías",
        "Section ": "Bloque ",
        " of 7": " de 7",
        " of ": " de ",
        "Please sort the word to one of the two sides.": "Asigna la palabra a uno de los dos lados.",
        "Wrong side": "Lado incorrecto",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque has girado el teléfono a vertical. Esta palabra no cuenta. Continúa cuando quieras.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "La tarea se ha puesto en pausa porque has girado el teléfono a vertical. Continúa cuando quieras.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano o has cambiado de ventana o de pestaña. Esta palabra no cuenta. Continúa cuando quieras.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano o has cambiado de ventana o de pestaña. Continúa cuando quieras.",
        "Continue": "Continuar",
        "Done. Thank you.": "Listo. ¡Gracias!"
    }),
    summary: section({
        "IAT: flowers and insects": "IAT: flores e insectos",
        "Your observed D score is ": "En tu caso, la puntuación D observada es de ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". En esta tarea, los valores positivos indican respuestas más rápidas con flores + agradable, y los negativos, respuestas más rápidas con insectos + agradable. El resultado puede variar de una ronda a otra.",
        "No D score could be computed for your run:": "No se ha podido calcular la puntuación D de tu ronda:",
        "The run was ended early.": "La ronda terminó antes de tiempo.",
        "Too few usable answers after an interruption.": "Muy pocas respuestas utilizables tras una interrupción.",
        "Too few usable answers because some answers took longer than 10 seconds.": "Muy pocas respuestas utilizables porque algunas tardaron más de 10 segundos.",
        "Too many answers were faster than 300 ms.": "Demasiadas respuestas duraron menos de 300 ms.",
        "Too few usable answers in at least one combined section.": "Muy pocas respuestas utilizables en al menos un bloque combinado.",
        "The answer times showed no measurable spread.": "Los tiempos de respuesta no mostraron una variabilidad medible.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "D score": "Puntuación D",
        "positive: faster for flowers + pleasant": "positiva: más rápido con flores + agradable",
        "Time A: flowers + pleasant": "Tiempo A: flores + agradable",
        "Time B: insects + pleasant": "Tiempo B: insectos + agradable",
        "mean, incl. error correction": "media, con la corrección de errores",
        "First answer wrong, A": "Primera respuesta incorrecta, A",
        "First answer wrong, B": "Primera respuesta incorrecta, B",
        "of the valid trials": "de los ensayos válidos",
        "Usable answers": "Respuestas utilizables",
        "of 120 in sections 3, 4, 6 and 7": "de 120 en los bloques 3, 4, 6 y 7",
        "Your start: insects + pleasant together in sections 3 and 4.": "Has empezado con insectos + agradable en el mismo lado (bloques 3 y 4).",
        "Your start: flowers + pleasant together in sections 3 and 4.": "Has empezado con flores + agradable en el mismo lado (bloques 3 y 4).",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "Los tiempos van desde que aparece una palabra hasta la respuesta correcta, incluida la corrección después de una cruz. No se usan las respuestas de más de 10 s ni los ensayos no válidos por motivos técnicos."
    })
} satisfies TaskRuntimeCopyEntry
