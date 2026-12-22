import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "Mover palabras",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "Verás palabras positivas y negativas. Según la sección, tendrás que acercar unas palabras y alejar otras. Al acercar una palabra, se hace más grande; al alejarla, más pequeña. Usa las teclas o los recuadros de respuesta indicados, lo más rápido posible y sin equivocarte. Las teclas y los recuadros mantienen su significado; la regla para las palabras positivas y negativas cambia después de la primera sección. Antes de cada sección harás una práctica.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Los dos recuadros de respuesta están bajo el marco, uno encima del otro: el de arriba aleja la palabra y el de abajo la acerca. Con el teclado, usa O (alejar) y M (acercar) con la mano derecha, o E y C con la izquierda. Usa siempre la misma forma de responder: las teclas, los clics, el dedo o un lápiz táctil.",
        "2 × 8 practice words and 2 sections of 64 words": "2 × 8 palabras de práctica y 2 secciones de 64 palabras",
        // the example on the instructions page
        "Bring closer": "Acercar",
        "Move away": "Alejar"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "Acercar",
        "Move away": "Alejar",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "Acerca las palabras positivas; aleja las negativas.",
        "Move positive words away; bring negative words closer.": "Aleja las palabras positivas; acerca las negativas.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "Recuadro de arriba, tecla O o E: alejar. Recuadro de abajo, tecla M o C: acercar.",
        "Upper field: move away. Lower field: bring closer.": "Recuadro de arriba: alejar. Recuadro de abajo: acercar.",
        // the start screen
        "The explanation and the results follow after the joint release.": "La explicación y los resultados se verán en la puesta en común.",
        "Section 1 of 2 follows this rule:": "La sección 1 de 2 sigue esta regla:",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Usa siempre la misma forma de responder: las teclas, los clics, el dedo o un lápiz táctil.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "Primero practicas con 8 palabras y después viene la sección 1, con 64 palabras.",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "La regla, el marco y los dos recuadros tienen que verse enteros. Desplázate o amplía la ventana y vuelve a intentarlo.",
        "Start practice": "Empezar la práctica",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "Ya empieza…",
        "Practice": "Práctica",
        "Trial ": "Ensayo ",
        " of 8": " de 8",
        "Section ": "Sección ",
        " of 2": " de 2",
        " of 128": " de 128",
        // the specification's practice feedback
        "Correct": "Correcto",
        "Other movement": "Otro movimiento",
        "Please answer faster": "Responde más rápido",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "Menos de 6 de las 8 respuestas han sido correctas y a tiempo. Vuelve a leer la regla: la práctica se repite una vez en otro orden.",
        "Repeat practice": "Repetir la práctica",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "De nuevo, menos de 6 de las 8 respuestas han sido correctas y a tiempo. Por eso la tarea termina aquí, sin una comparación principal válida.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "Continue": "Continuar",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "Práctica terminada. Ahora viene la sección 1 de 2, con 64 palabras; a partir de aquí ya no habrá aviso de acierto o error.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "Práctica terminada. Ahora viene la sección 2 de 2, con 64 palabras; a partir de aquí ya no habrá aviso de acierto o error.",
        "Start section 1 of 2": "Empezar la sección 1 de 2",
        "Start section 2 of 2": "Empezar la sección 2 de 2",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "Sección 1 de 2 terminada. Descansa un momento si lo necesitas y sigue cuando quieras.",
        "New rule for section 2:": "Nueva regla para la sección 2:",
        "The movement fields keep their meaning; the word rule changes.": "Los recuadros de movimiento mantienen su significado; cambia la regla de las palabras.",
        "First you practise the new rule with 8 words.": "Primero practicas la nueva regla con 8 palabras.",
        "New rule read – start practice": "Regla leída: empezar la práctica",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "Has respondido de una forma distinta a la de antes. A partir de ahora, usa siempre la misma forma de responder. Continúa cuando quieras.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "Has respondido de una forma distinta a la de antes. Este ensayo no cuenta. A partir de ahora, usa siempre la misma forma de responder. Continúa cuando quieras.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "Antes:",
        ". Now:": ". Ahora:",
        "the keys": "las teclas",
        "the mouse or touchpad": "los clics",
        "your finger": "el dedo",
        "a pen": "un lápiz táctil",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "La tarea se ha puesto en pausa porque, mientras se mostraba una palabra, ha cambiado el tamaño de la ventana, el zoom o la orientación. Este ensayo de práctica cuenta como incorrecto. Continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque, mientras se mostraba una palabra, ha cambiado el tamaño de la ventana, el zoom o la orientación. Este ensayo no cuenta. Continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "La tarea se ha puesto en pausa porque ha cambiado el tamaño de la ventana, el zoom o la orientación. Continúa cuando quieras.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "La tarea se ha puesto en pausa porque, mientras se mostraba una palabra, la página ha pasado a segundo plano o has cambiado de ventana o de pestaña. Este ensayo de práctica cuenta como incorrecto. Continúa cuando quieras.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque, mientras se mostraba una palabra, la página ha pasado a segundo plano o has cambiado de ventana o de pestaña. Este ensayo no cuenta. Continúa cuando quieras.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano o has cambiado de ventana o de pestaña. Continúa cuando quieras.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "Has terminado. Espera a la puesta en común.",
        "Done. Thank you.": "Listo. ¡Gracias!"
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "Aproximación–evitación: adaptación con zoom de palabras",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "En las dos rondas de práctica antes de la sección 1, menos de 6 de 8 respuestas fueron correctas y a tiempo, así que la comparación principal no se realizó.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "En las dos rondas de práctica antes de la sección 2, menos de 6 de 8 respuestas fueron correctas y a tiempo, así que la comparación principal no se realizó.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        // the specification's personal text
        "Your observed mapping difference is ": "Tu diferencia de asignación observada es de ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "Este valor describe este intento, con estas palabras, estas reglas y tu forma de responder. No es un diagnóstico de tu tendencia a la aproximación o a la evitación.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "No se completaron los 128 ensayos principales, así que no se calcula ningún valor de comparación para tu intento.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "En al menos una de las cuatro condiciones hay menos de 16 respuestas utilizables, así que no se calcula ningún valor de comparación para tu intento.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "Diferencia I − C",
        "non-matching minus matching rule": "regla incompatible menos compatible",
        "Matching rule (C)": "Regla compatible (C)",
        "positive closer, negative away": "positivas: acercar; negativas: alejar",
        "Non-matching rule (I)": "Regla incompatible (I)",
        "positive away, negative closer": "positivas: alejar; negativas: acercar",
        "Main trials": "Ensayos principales",
        "of 128": "de 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "Tus cuatro condiciones: mediana de los tiempos utilizables, primeras respuestas correctas y ensayos por motivo",
        "Condition": "Condición",
        "Median": "Mediana",
        "Correct": "Correctas",
        "Usable": "Utilizables",
        "Other movement": "Otro movimiento",
        "Over 2000 ms": "Más de 2000 ms",
        "Under 200 ms": "Menos de 200 ms",
        "Technical": "Fallo técnico",
        "Positive · bring closer": "Positiva · acercar",
        "Positive · move away": "Positiva · alejar",
        "Negative · bring closer": "Negativa · acercar",
        "Negative · move away": "Negativa · alejar",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "Utilizables: primeras respuestas correctas de entre 200 y 2000 ms en ensayos técnicamente válidos; se necesitan al menos 16 por condición.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "Correctas: primeras respuestas correctas en los ensayos técnicamente válidos, sea cual sea su tiempo.",
        "Presses during the cross (ignored):": "Pulsaciones durante la cruz (no cuentan):",
        "Input:": "Controles:",
        "keys": "teclas",
        "touch": "toque",
        "mouse": "clics",
        "pen": "lápiz táctil",
        "mixed": "mixtos",
        "none": "ninguno"
    })
} satisfies TaskRuntimeCopyEntry
