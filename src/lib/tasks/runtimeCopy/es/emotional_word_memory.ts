import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "Recordar una lista de palabras",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "Enseguida verás palabras sueltas. Intenta recordarlas. Después de una tarea breve, escribe todas las palabras que todavía recuerdes, en el orden que quieras.",
        "Please do not take notes.": "No anotes nada.",
        "First you practise with two words and 10 seconds of typing.": "Primero practicas con dos palabras y 10 segundos para escribirlas.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "Mantén esta página en primer plano mientras se muestran las palabras y los dígitos. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 palabras de práctica y luego 36 palabras, diez dígitos y 90 segundos para escribir"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "Palabra recordada",
        "Add": "Añadir",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "Algunas palabras se refieren a peligros o a sentimientos desagradables. Puedes omitir esta tarea o terminarla en cualquier momento.",
        "First a short practice: two words, then 10 seconds to type them.": "Primero, una práctica corta: dos palabras y luego 10 segundos para escribirlas.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        // the digits
        "Even or odd?": "¿Par o impar?",
        "even": "par",
        "odd": "impar",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "Tiempo restante: ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "Escribe una palabra cada vez y presiona Enter o toca “Añadir”. Hasta que se acabe el tiempo puedes quitar o corregir lo que hayas escrito.",
        "Remove": "Quitar",
        "Your entries": "Tus respuestas",
        "Your entries have been recorded.": "Se han guardado tus respuestas.",
        "Added: ": "Añadido: ",
        "Please enter one word per entry.": "Escribe una sola palabra en cada respuesta.",
        "At most 40 characters per entry.": "Como máximo 40 caracteres por respuesta.",
        "This word is already in your list.": "Esta palabra ya está en tu lista.",
        "Input limit reached: 40 entries.": "Límite alcanzado: 40 respuestas.",
        "Finish recall": "Terminar de escribir",
        "Finish the recall now? You cannot enter more words afterwards.": "¿Quieres terminar ya? Después no podrás escribir más palabras.",
        "Keep typing": "Seguir escribiendo",
        "Finish": "Terminar",
        "Your recall took": "Tu fase de recuerdo duró",
        " seconds": " segundos",
        " second": " segundo",
        "Time is up.": "Tiempo agotado.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "La práctica se ha puesto en pausa. Las dos palabras de práctica se mostrarán otra vez. Continúa cuando quieras.",
        "Continue": "Continuar",
        "The practice is over. The word list follows now.": "Práctica terminada. Ahora viene la lista de palabras.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "Después aparecen diez dígitos, cada uno durante 3 segundos. Decide en cada dígito si es par o impar. Luego tienes 90 segundos para escribir las palabras.",
        "Even: left button or F. Odd: right button or J.": "Par: botón izquierdo o F. Impar: botón derecho o J.",
        "Even: left button. Odd: right button.": "Par: botón izquierdo. Impar: botón derecho.",
        "Keep this page in front while the words and the digits are shown.": "Mantén esta página en primer plano mientras se muestran las palabras y los dígitos.",
        "Start the word list": "Empezar la lista",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "La lista de palabras se ha interrumpido; esta fase de recuerdo no entra en la comparación de la clase.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "La tarea de dígitos se ha interrumpido; esta fase de recuerdo no entra en la comparación de la clase.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "La lista no se vuelve a mostrar. Ahora vienen los dígitos y la fase de recuerdo; verás tu propio resultado.",
        "The remaining digits and the recall follow; you will see your own result.": "Ahora vienen los dígitos que faltan y la fase de recuerdo; verás tu propio resultado.",
        "The recall follows; you will see your own result.": "Ahora viene la fase de recuerdo; verás tu propio resultado.",
        // "End task" (the platform's EndTaskControl)
        "End task": "Terminar la tarea",
        "End the task now? Your answers so far are then not evaluated.": "¿Quieres terminar la tarea? Si sales ahora, no se evaluarán tus respuestas.",
        "Continue the task": "Seguir con la tarea",
        "End the task": "Terminar la tarea",
        "The task ends after the current word or digit.": "La tarea termina después de la palabra o el dígito actual."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "Negativas / amenaza",
        "Neutral / tools": "Neutras / herramientas",
        "Neutral / mixed": "Neutras / mixtas",
        "(recalled)": "(recordada)",
        "Emotional word memory and semantic relatedness": "Memoria emocional de palabras y relación semántica",
        "You skipped the task.": "Has omitido la tarea.",
        "You ended the task early. No result was computed.": "Has terminado la tarea antes de tiempo. No se ha calculado ningún resultado.",
        "The word list was interrupted; this recall is not part of the class comparison.": "La lista de palabras se ha interrumpido; esta fase de recuerdo no entra en la comparación de la clase.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "La tarea de dígitos se ha interrumpido; esta fase de recuerdo no entra en la comparación de la clase.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "Your difference, negative minus tool words: ": "Tu diferencia, negativas menos herramientas: ",
        " points.": " puntos.",
        "Descriptive comparisons: negative minus mixed words": "Comparaciones descriptivas: negativas menos mixtas",
        " points, tool minus mixed words": " puntos; herramientas menos mixtas",
        "With twelve words per group, each value moves in steps of about 8 points.": "Con doce palabras por grupo, cada valor cambia en pasos de unos 8 puntos.",
        " of 12": " de 12",
        "Your recall took": "Tu fase de recuerdo duró",
        " seconds": " segundos",
        " second": " segundo",
        " (finished early)": " (terminada antes de tiempo)",
        "Other entries (counted, not kept):": "Otras palabras escritas (se cuentan, no se guardan):",
        "; repeated entries of a word:": "; palabras escritas más de una vez:",
        "You did not enter any words. Your recall counts as 0 %.": "No has escrito ninguna palabra. Tu recuerdo cuenta como 0 %.",
        "The three word groups": "Los tres grupos de palabras",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "Una diferencia puede deberse al contenido emocional, a la relación entre las palabras, a lo conocidas que son o a propiedades de palabras concretas. El grupo de herramientas ofrece una comparación neutra con relación temática. Las palabras de esta versión docente todavía no tienen datos normativos para ello.",
        "Ticked and bold: the words you recalled.": "Con marca y en negrita: las palabras que has recordado.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "Esta tarea es una versión breve propia, con recuerdo inmediato. A partir de ella no se puede valorar la memoria a largo plazo, la consolidación emocional ni rasgos psicológicos individuales.",
        // the projector's panel (rendered with this section)
        "German word list": "Lista de palabras en alemán",
        "English word list": "Lista de palabras en inglés"
    })
} satisfies TaskRuntimeCopyEntry
