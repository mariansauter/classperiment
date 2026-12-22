import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "Detectar las rayas",
        "Decide which way the stripes were tilted.": "Decide hacia qué lado estaban inclinadas las rayas.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "Mira el punto del centro. Después aparece, durante muy poco tiempo, un patrón de rayas. Indica si está inclinado hacia la izquierda o hacia la derecha. Si dudas, elige igualmente una dirección. Responde en cuanto aparezcan los dos botones de respuesta.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "Presiona F si las rayas se inclinan hacia la izquierda y J si se inclinan hacia la derecha. También puedes tocar los dos botones que hay debajo del recuadro gris o hacer clic en ellos.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Primero practicas 8 veces con aviso de acierto o error. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "8 practice trials, then 60 trials in 2 blocks": "8 ensayos de práctica y luego 60 ensayos en 2 bloques"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Apoya el dispositivo en un lugar firme. No cambies el brillo ni la configuración de la pantalla durante la tarea.",
        "Start 8 practice trials": "Practicar 8 ensayos",
        "Skip task": "Omitir la tarea",
        "Get ready …": "Ya empieza…",
        "Practice trial ": "Ensayo de práctica ",
        " of 8": " de 8",
        "Trial ": "Ensayo ",
        " of 60": " de 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "Hacia la izquierda",
        "Tilted right": "Hacia la derecha",
        "Correct": "Correcto",
        "Correct answer:": "Respuesta correcta:",
        "No answer recorded.": "No se ha registrado ninguna respuesta.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "Práctica terminada. Ahora vienen 60 ensayos sin aviso de acierto o error, con una pausa corta después de los primeros 30.",
        "Start 60 trials": "Empezar los 60 ensayos",
        "Short break. Continue when you are ready.": "Pausa corta. Continúa cuando quieras.",
        "Continue": "Continuar",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque durante un ensayo ha cambiado el tamaño de la ventana, el zoom o la orientación. Este ensayo no cuenta. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Este ensayo no cuenta. Continúa cuando quieras.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque ha cambiado el tamaño de la ventana, el zoom o la orientación. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Continúa cuando quieras.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "Para continuar, vuelve a poner el zoom como estaba al empezar este bloque.",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "Parches de Gabor: contraste y detectabilidad",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "Tu porcentaje de respuestas correctas en cada uno de los seis niveles de contraste. Con diez respuestas por nivel, los valores varían mucho; esto no es una prueba de visión.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "Para la curva de la clase se necesitan al menos 8 respuestas válidas en cada nivel de contraste.",
        "The task was ended early.": "La tarea terminó antes de tiempo.",
        "Correct answers, mean of the six levels": "Respuestas correctas, media de los seis niveles",
        "chance level: 50 %": "nivel de azar: 50 %",
        "Valid answers": "Respuestas válidas",
        "of 60": "de 60",
        "No answer in time": "Sin respuesta a tiempo",
        "Technical failures": "Fallos técnicos",
        "Your answers per nominal image contrast": "Tus respuestas según el contraste nominal de la imagen",
        "Contrast": "Contraste",
        "Correct": "Correctas",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "Los porcentajes describen el archivo de imagen (contraste nominal de la imagen), no lo que llegó a tus ojos: la pantalla, el brillo, la distancia de visión y el tiempo de presentación cambian lo que se ve."
    })
} satisfies TaskRuntimeCopyEntry
