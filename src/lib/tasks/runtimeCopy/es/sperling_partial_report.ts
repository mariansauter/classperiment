import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "Letras de un vistazo",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "Mira el centro. Enseguida aparecerá, durante muy poco tiempo, una matriz de tres filas. Retén todo lo que puedas de la matriz entera. Solo después una flecha te indica qué fila tienes que escribir. Escribe las",
        "four letters": "cuatro letras",
        "three letters": "tres letras",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "de esa fila, de izquierda a derecha. Si no sabes alguna, elige “No lo sé”. Confirma la fila; tienes hasta",
        "seconds for this.": "segundos.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "Toca las letras del panel o haz clic en ellas, o escríbelas con el teclado: ? significa “No lo sé”, Retroceso borra y Enter confirma. Toca una posición para corregirla.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Primero, tres ejemplos en los que la matriz sigue visible; luego, 6 ensayos de práctica. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 ejemplos, 6 ensayos de práctica y luego 36 ensayos en 3 bloques"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "Apoya el dispositivo para que no se mueva y no cambies el brillo ni la configuración de la pantalla durante la tarea.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "Primero, tres ejemplos en los que la matriz sigue visible; luego, 6 ensayos de práctica y 36 ensayos en 3 bloques.",
        "Start the examples": "Empezar los ejemplos",
        "Skip task": "Omitir la tarea",
        // the status line
        "Get ready …": "Ya empieza…",
        "Example ": "Ejemplo ",
        " of 3": " de 3",
        "Practice ": "Práctica ",
        " of 6": " de 6",
        "Block ": "Bloque ",
        "Trial ": "Ensayo ",
        " of 36": " de 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "La flecha señala la fila de arriba. Escribe sus cuatro letras de izquierda a derecha y luego confirma.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "La flecha señala la fila del medio. Escribe sus cuatro letras de izquierda a derecha y luego confirma.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "La flecha señala la fila de abajo. Escribe sus cuatro letras de izquierda a derecha y luego confirma.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "La flecha señala la fila de arriba. Escribe sus tres letras de izquierda a derecha y luego confirma.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "La flecha señala la fila del medio. Escribe sus tres letras de izquierda a derecha y luego confirma.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "La flecha señala la fila de abajo. Escribe sus tres letras de izquierda a derecha y luego confirma.",
        " of 3 letters in the right position.": " de 3 letras en la posición correcta.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "En los ejemplos la matriz sigue visible y no hay límite de tiempo. Más adelante la matriz aparecerá solo durante muy poco tiempo y la flecha vendrá después.",
        " of 4 letters in the right position.": " de 4 letras en la posición correcta.",
        "Next": "Siguiente",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "Fila de arriba",
        "Middle row": "Fila del medio",
        "Bottom row": "Fila de abajo",
        "Answer positions": "Posiciones de respuesta",
        "Position ": "Posición ",
        "empty": "vacía",
        "right position": "posición correcta",
        "not right": "incorrecta",
        // the letter pad
        "Letter pad": "Panel de letras",
        "Don’t know": "No lo sé",
        "Confirm row": "Confirmar la fila",
        // the practice feedback
        "Correct row": "Fila correcta",
        "Your answer": "Tu respuesta",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "Ahora vienen 6 ensayos de práctica con el ritmo real: la matriz aparece muy poco tiempo y luego llega la flecha. Tras cada ensayo verás un momento la fila correcta y tu respuesta.",
        "Start practice": "Empezar la práctica",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "Ahora vienen 36 ensayos. Después de cada uno escribes solo la fila marcada. En esta ronda no mostramos las respuestas correctas.",
        "Start": "Empezar",
        "Short break. Continue when you are ready.": "Pausa corta. Continúa cuando quieras.",
        "Continue": "Continuar",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "La presentación breve no se ha podido mostrar de forma fiable. Cierra otras ventanas abiertas o prueba la tarea en otro dispositivo.",
        "Turn off power-saving mode.": "Desactiva el modo de ahorro de energía.",
        "Try again": "Volver a intentarlo",
        "Skip today": "Omitir por hoy",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque ha cambiado el tamaño de la ventana, el zoom o la orientación. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Este ensayo no cuenta. Continúa cuando quieras.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Continúa cuando quieras.",
        "To continue, set the zoom back to how it was when this block began.": "Para continuar, vuelve a poner el zoom como estaba al empezar este bloque.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "Listo. Ahora se pueden ver los resultados en clase."
    }),
    summary: section({
        "Sperling partial report: cue delay": "Informe parcial de Sperling: demora de la señal",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "Letters in the right position: with the immediate cue": "Letras en la posición correcta: con la señal inmediata",
        ", with the cue after 1 second": ", con la señal tras 1 segundo",
        ". Your difference:": ". Tu diferencia:",
        "points. The values describe this run only.": "puntos. Los valores describen solo esta ronda.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "La pantalla mostró menos de 50 fotogramas por segundo, así que la matriz breve no se pudo presentar de forma fiable y la tarea terminó antes de tiempo.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "Para comparar se necesitan al menos 12 ensayos técnicamente válidos con cada momento de la señal, y al menos 3 de ellos en cada fila.",
        "The task was ended early.": "La tarea terminó antes de tiempo.",
        "Advantage of the immediate cue": "Ventaja de la señal inmediata",
        "points": "puntos",
        "immediately minus after 1 second": "inmediata menos tras 1 segundo",
        "Cue immediately": "Señal inmediata",
        "Cue after 1 second": "Señal tras 1 segundo",
        "letters in the right position; valid trials": "letras en la posición correcta; ensayos válidos",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " de ",
        "of": "de",
        "Technical failures": "Fallos técnicos",
        "Letters in the right position per row (valid trials in brackets)": "Letras en la posición correcta por fila (ensayos válidos entre paréntesis)",
        "Row": "Fila",
        "Top row": "Fila de arriba",
        "Middle row": "Fila del medio",
        "Bottom row": "Fila de abajo",
        "Of your valid trials – deadline passed:": "De tus ensayos válidos, con el tiempo agotado:",
        "; all positions empty:": "; con todas las posiciones vacías:",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "Ajustes de esta ronda: letras visibles durante",
        "ms;": "ms;",
        "letters per row;": "letras por fila;",
        "seconds to answer.": "segundos para responder.",
        "; empty positions:": "; posiciones vacías:",
        "%; “Don’t know”:": "%; “No lo sé”:",
        "A letter counts only at its original position.": "Una letra solo cuenta en su posición original."
    })
} satisfies TaskRuntimeCopyEntry
