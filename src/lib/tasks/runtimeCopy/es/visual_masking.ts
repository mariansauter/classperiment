import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "Reconocer formas fugaces",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "Mira el punto del centro. Enseguida aparecerá una T durante un instante. Fíjate hacia dónde apunta su barra. Después pueden aparecer unas líneas. Luego elige la T que corresponda. Decide aunque tengas dudas.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "Cuatro recuadros de respuesta muestran la T en sus cuatro direcciones: 1 arriba, 2 derecha, 3 abajo, 4 izquierda. Presiona la tecla del número o toca el recuadro; tienes hasta 2 segundos y cuenta la primera elección.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Primero practicas 8 veces con aviso de acierto o error. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "8 practice trials, then 64 trials in 2 blocks": "8 ensayos de práctica y después 64 ensayos en 2 bloques"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "Una T (barra arriba)",
        "Lines that may follow": "Líneas que pueden aparecer después",
        // the answer fields (the specification's labels)
        "up": "arriba",
        "right": "derecha",
        "down": "abajo",
        "left": "izquierda",
        "Answer fields": "Recuadros de respuesta",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Apoya el dispositivo en un lugar firme. No cambies el brillo ni la configuración de la pantalla durante la tarea.",
        "Start 8 practice trials": "Practicar 8 ensayos",
        "Skip task": "Omitir la tarea",
        "Get ready …": "Ya empieza…",
        "Practice trial ": "Ensayo de práctica ",
        " of 8": " de 8",
        "Trial ": "Ensayo ",
        " of 64": " de 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "Coincide",
        "This T was shown": "Esta era la T",
        "This T was shown:": "Esta era la T:",
        "No answer recorded": "No se ha registrado ninguna respuesta",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "Práctica terminada. Ahora vienen 64 ensayos sin aviso de acierto o error, con una pausa corta después de los primeros 32.",
        "Start 64 trials": "Empezar los 64 ensayos",
        "Short break. Continue when you are ready.": "Pausa corta. Continúa cuando quieras.",
        "Continue": "Continuar",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "La presentación breve no se ha podido mostrar de forma fiable. Cierra otras ventanas abiertas o prueba la tarea en otro dispositivo.",
        "Turn off power-saving mode.": "Desactiva el modo de ahorro de energía.",
        "Try again": "Volver a intentarlo",
        "Skip today": "Omitir por hoy",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "La presentación breve ha funcionado de forma irregular. Cierra otras ventanas, desactiva el modo de ahorro de energía y mantén esta página en primer plano.",
        "Continue when you are ready.": "Continúa cuando quieras.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque durante un ensayo ha cambiado el tamaño de la ventana, el zoom o la orientación. Este ensayo no cuenta. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Este ensayo no cuenta. Continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque ha cambiado el tamaño de la ventana, el zoom o la orientación. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Continúa cuando quieras.",
        "To continue, set the zoom back to how it was when this block began.": "Para continuar, vuelve a poner el zoom como estaba al empezar este bloque.",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "Enmascaramiento visual: máscara de patrón retroactiva",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "Correct identifications without a mask:": "Identificaciones correctas sin máscara:",
        ", with the mask right after the T (ISI 0):": ", con la máscara justo después de la T (ISI 0):",
        ". Your difference:": ". Tu diferencia:",
        "points. The values describe this run only.": "puntos. Los valores describen solo esta ronda.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "La pantalla mostró menos de 50 imágenes por segundo, así que la T breve no se pudo mostrar de forma fiable y la tarea terminó antes de tiempo.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "Para comparar se necesitan al menos 12 respuestas válidas en cada condición, y al menos 2 para cada dirección.",
        "The task was ended early.": "La tarea terminó antes de tiempo.",
        "Difference": "Diferencia",
        "points": "puntos",
        "without a mask minus ISI 0": "sin máscara menos ISI 0",
        "Valid answers": "Respuestas válidas",
        "of": "de",
        "No answer in time": "Sin respuesta a tiempo",
        "Technical failures": "Fallos técnicos",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "Tus respuestas por condición: porcentaje de correctas, respuestas válidas de los ensayos mostrados, sin respuesta en 2 segundos y ensayos con fallos técnicos (ISI: el intervalo entre el final de la T y la máscara).",
        "Condition": "Condición",
        "Correct": "Correctas",
        "Valid": "Válidas",
        "No answer": "Sin contestar",
        "Technical": "Fallo técnico",
        "No mask": "Sin máscara",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "Con cuatro opciones de respuesta, solo adivinando se acierta alrededor del 25 % de las veces. El porcentaje de una condición es la media de sus cuatro direcciones; no cuentan las respuestas dadas después de 2 segundos ni los ensayos con fallos técnicos."
    })
} satisfies TaskRuntimeCopyEntry
