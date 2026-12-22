import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "¿Cuadrado o rombo?",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "En el centro aparece una y otra vez una forma: un cuadrado o un rombo (un cuadrado apoyado sobre una punta). Indica qué forma ves, lo más rápido posible y sin equivocarte: F para el cuadrado, J para el rombo. Deja un índice sobre la F y el otro sobre la J, y no respondas con clics. En el teléfono o la tableta, toca el recuadro izquierdo o el derecho, debajo de la imagen; deja un dedo preparado sobre cada recuadro (en el teléfono, los dos pulgares). La forma se queda en pantalla hasta que respondas, como máximo 1,5 segundos; cuenta la primera respuesta.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Primero harás 8 ensayos de práctica con aviso de acierto o error. Después vienen dos partes de 84 ensayos cada una, con una pausa corta entre ellas. La tarea completa dura unos 4 minutos.",
        "8 practice trials, then 2 parts of 84 trials each": "8 ensayos de práctica y después 2 partes de 84 ensayos cada una"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "Cuadrado: tecla F o recuadro izquierdo",
        "Diamond: key J or right field": "Rombo: tecla J o recuadro derecho",
        // the answer fields
        "Square": "Cuadrado",
        "Diamond": "Rombo",
        // the progress line
        "Get ready …": "Ya empieza…",
        "Practice · trial ": "Práctica · ensayo ",
        " of 8": " de 8",
        "Part ": "Parte ",
        " of 2 · trial ": " de 2 · ensayo ",
        " of 84": " de 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "En el centro aparece una y otra vez una forma: un cuadrado o un rombo (un cuadrado apoyado sobre una punta). Indica qué forma ves, lo más rápido posible y sin equivocarte: F para el cuadrado, J para el rombo. Deja un índice sobre la F y el otro sobre la J, y no respondas con clics. En el teléfono o la tableta, toca el recuadro izquierdo o el derecho, debajo de la imagen; deja un dedo preparado sobre cada recuadro (en el teléfono, los dos pulgares). La forma se queda en pantalla hasta que respondas, como máximo 1,5 segundos; cuenta la primera respuesta.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Primero harás 8 ensayos de práctica con aviso de acierto o error. Después vienen dos partes de 84 ensayos cada una, con una pausa corta entre ellas. La tarea completa dura unos 4 minutos.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "Práctica terminada: ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " de 8 ensayos correctos. Ahora empieza la parte 1, con 84 ensayos. A partir de ahora solo verás un aviso si presionas la tecla incorrecta o respondes demasiado pronto o demasiado tarde.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "En la parte principal no respondas con clics ni con un lápiz táctil: con teclado, usa F y J (un índice en cada tecla); en el teléfono o la tableta, deja un dedo sobre cada recuadro.",
        "Start part 1": "Empezar la parte 1",
        "Repeat practice": "Repetir la práctica",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "Pausa. Parte 1 de 2 terminada. Continúa cuando quieras.",
        "Start part 2": "Empezar la parte 2",
        "Done – thank you!": "Listo. ¡Gracias!",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "Correcto",
        "Wrong key – that was the square (F)": "Tecla incorrecta: era el cuadrado (F)",
        "Wrong key – that was the diamond (J)": "Tecla incorrecta: era el rombo (J)",
        "Wrong key": "Tecla incorrecta",
        "Too slow": "Demasiado tarde",
        "Too early": "Demasiado pronto",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "La tarea está en pausa.",
        "The last trial does not count.": "El último ensayo no cuenta.",
        "Resume": "Reanudar",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Comprueba que el recuadro gris y los dos recuadros de respuesta se ven enteros y luego continúa.",
        "Continue": "Continuar",
        // "End task" and its dialog, verbatim
        "End task": "Terminar la tarea",
        "End the task? Your answers so far will then not count towards the class result.": "¿Quieres terminar la tarea? Si sales ahora, tus respuestas no cuentan para el resultado de la clase.",
        "Keep going": "Seguir",
        "End": "Terminar",
        "The question about ending appears after this trial.": "Al acabar este ensayo te preguntaremos si quieres terminar."
    }),
    summary: section({
        "Oddball task: rare and frequent shapes": "Tarea oddball: formas infrecuentes y frecuentes",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "You ended the task early. This round gives no difference value.": "Has terminado la tarea antes de tiempo. Con esta ronda no se puede calcular la diferencia.",
        "It does not count towards the class result.": "No cuenta para el resultado de la clase.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "Forma frecuente",
        "Rare shape": "Forma infrecuente",
        "Your difference": "Tu diferencia",
        "Right after a change of shape": "Justo después de un cambio de forma",
        "varies a lot: fewer trials": "varía mucho: menos ensayos",
        "Wrong key: frequent / rare": "Tecla incorrecta: frecuente / infrecuente",
        "Too slow / too early": "Demasiado tarde / demasiado pronto",
        "missing": "sin dato",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "No hay suficientes respuestas válidas para calcular tu diferencia: en cada parte se necesitan al menos 10 respuestas correctas a la forma infrecuente y 40 a la frecuente, todas de entre 150 ms y 1,5 s.",
        "Averaged over both parts, you answered the same shape ": "En promedio, en las dos partes respondiste a la misma forma ",
        " ms more slowly when it was rare than when it was frequent.": " ms más despacio cuando era infrecuente que cuando era frecuente.",
        " ms faster when it was rare than when it was frequent.": " ms más rápido cuando era infrecuente que cuando era frecuente.",
        "You answered the same shape just as fast whether it was rare or frequent.": "Respondiste a la misma forma igual de rápido tanto si era infrecuente como si era frecuente.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "Diste más de una de cada diez respuestas con clics o con un lápiz táctil. En ese caso, cada cambio de forma exige mover el puntero al otro recuadro, y la forma infrecuente casi siempre viene después de la otra forma: por eso tu diferencia incluye también ese tiempo de movimiento.",
        "That is why it does not count towards the class result.": "Por eso no cuenta para el resultado de la clase.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "En la parte 1 la forma infrecuente era el cuadrado; en la parte 2, el rombo.",
        "In part 1 the diamond was rare, in part 2 the square.": "En la parte 1 la forma infrecuente era el rombo; en la parte 2, el cuadrado.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Has repetido la tarea en este dispositivo: aquí ves tus valores, pero para el resultado de la clase solo cuenta la primera ronda."
    })
} satisfies TaskRuntimeCopyEntry
