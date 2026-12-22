import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "Palabras en color",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "Presiona la tecla o toca el recuadro del color de la tinta. Responde lo más rápido posible y sin equivocarte. No importa lo que signifique la palabra.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "Cuatro recuadros fijos, de izquierda a derecha: azul, verde, naranja y violeta (teclas F, G, H, J). No cambian de lugar en ningún momento.",
        "Blue": "Azul",
        "Green": "Verde",
        "Orange": "Naranja",
        "Violet": "Violeta",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "Primero, 12 ensayos de práctica con ####; después, cuatro bloques con palabras, con una pausa corta automática después de cada uno de los tres primeros.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "Ensayos en total: 12 de práctica y después 96 en 4 bloques"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "Azul",
        "Green": "Verde",
        "Orange": "Naranja",
        "Violet": "Violeta",
        "Font colour": "Color de la tinta",
        // the progress lines
        "Block ": "Bloque ",
        " of 4": " de 4",
        "Practice": "Práctica",
        "Trial ": "Ensayo ",
        " of 12": " de 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "En esta tarea también aparecen palabras desagradables, por ejemplo sobre peligro y pérdida. Puedes dejar de participar en cualquier momento.",
        "First 12 practice trials with ####, then four blocks with words.": "Primero, 12 ensayos de práctica con ####; después, cuatro bloques con palabras.",
        "Can you tell the four font colours apart here?": "¿Distingues bien aquí los cuatro colores de la tinta?",
        "Yes, start practice": "Sí, empezar la práctica",
        "Skip today": "Omitir por hoy",
        // the specification's practice feedback
        "Correct": "Correcto",
        "Other colour": "Otro color",
        "Please answer faster": "Responde más rápido",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " de 4 terminado",
        "The next block starts in": "El siguiente bloque empieza en",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "La tarea se ha interrumpido porque la página quedó en segundo plano o había otra ventana delante. Continúa cuando quieras.",
        "Continue": "Continuar",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "Práctica terminada. Ahora aparecen palabras. Sigue respondiendo solo al color de la tinta. En la parte principal no hay aviso de acierto o error.",
        "Start main part": "Empezar la parte principal",
        "Please check the colour keys again. You can repeat the practice once.": "Vuelve a comprobar las teclas de colores. Puedes repetir la práctica una vez.",
        "Repeat practice": "Repetir la práctica",
        "Please check the colour keys again before you start.": "Vuelve a comprobar las teclas de colores antes de empezar.",
        "Done. Thank you.": "Listo. Gracias.",
        // "End task" and its question
        "End task": "Terminar la tarea",
        "The run will remain incomplete and is not part of the comparison. End the task?": "La ronda quedará incompleta y no entrará en la comparación. ¿Quieres terminar la tarea?",
        "The question about ending follows after this trial.": "Al acabar este ensayo te preguntaremos si quieres terminar."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "Tarea de Stroop emocional: nombrar colores",
        "You skipped the task today. You can still take part in the discussion.": "Hoy has omitido la tarea. Aun así, puedes participar cuando se comente en clase.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "Has terminado la tarea antes de tiempo. Esta ronda está incompleta y no entra en la comparación.",
        "Your observed difference is": "En tu caso, la diferencia observada es",
        ": negative minus neutral words.": ": palabras negativas menos neutras.",
        "A single run varies a lot; it is not a test result.": "Una sola ronda varía mucho; no es el resultado de un test.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "No hay suficientes respuestas correctas y a tiempo para esta comparación.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "Difference": "Diferencia",
        "negative minus neutral words": "palabras negativas menos neutras",
        "Negative words": "Palabras negativas",
        "Neutral words": "Palabras neutras",
        "Errors:": "Errores:",
        "Your four blocks in the order shown": "Tus cuatro bloques en el orden en que aparecieron",
        "Block": "Bloque",
        "Words": "Palabras",
        "Median": "Mediana",
        "Correct of 24": "Correctas de 24",
        "Usable times": "Tiempos válidos",
        "Not shown": "No se mostró",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "Los tiempos válidos son respuestas correctas de entre 200 y 1800 ms en ensayos sin interrupción. Un bloque cuenta si tiene al menos 18 de 24 respuestas correctas y al menos 12 tiempos válidos; para tus valores hacen falta los cuatro bloques.",
        "Errors: another colour or no answer in time.": "Errores: otro color o sin respuesta a tiempo."
    })
} satisfies TaskRuntimeCopyEntry
