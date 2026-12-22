import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "¿Qué cambia?",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Verás imágenes de escenas cotidianas. Cada imagen se alterna una y otra vez con una segunda versión en la que hay exactamente una cosa distinta: un objeto aparece y desaparece. A veces, entre las dos versiones aparece un instante una pantalla gris, y por eso la imagen parpadea.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Busca el cambio. En cuanto lo hayas visto con claridad, presiona “Encontrado” (el botón que hay debajo de la imagen, o la barra espaciadora). Después elige la casilla donde está el cambio y confirma. Tienes un solo intento por imagen. No intentes adivinar: si no encuentras nada, a los 30 segundos aparece sola la siguiente imagen.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Primero practicas con 2 imágenes. Después vienen 12 imágenes. La tarea completa dura entre 3 y 5 minutos.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "Encontrado",
        "Space": "Espacio",
        "Each picture alternates with a changed version.": "Cada imagen se alterna con una versión modificada."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Verás imágenes de escenas cotidianas. Cada imagen se alterna una y otra vez con una segunda versión en la que hay exactamente una cosa distinta: un objeto aparece y desaparece. A veces, entre las dos versiones aparece un instante una pantalla gris, y por eso la imagen parpadea.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Busca el cambio. En cuanto lo hayas visto con claridad, presiona “Encontrado” (el botón que hay debajo de la imagen, o la barra espaciadora). Después elige la casilla donde está el cambio y confirma. Tienes un solo intento por imagen. No intentes adivinar: si no encuentras nada, a los 30 segundos aparece sola la siguiente imagen.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Primero practicas con 2 imágenes. Después vienen 12 imágenes. La tarea completa dura entre 3 y 5 minutos.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "En esta tarea, las imágenes se alternan con una pantalla gris unas dos veces y media por segundo, así que parpadean. Si las imágenes que parpadean te molestan o eres sensible a la luz parpadeante, omite la tarea. Puedes elegir “Terminar la tarea” en cualquier momento; el parpadeo se detiene enseguida.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "Tu dispositivo tiene activada la opción de reducir el movimiento. Esta tarea parpadea; puedes omitirla.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        // the status row (the numbers in their own text nodes)
        "One moment …": "Un momento…",
        "Practice · picture ": "Práctica · imagen ",
        " of 2": " de 2",
        "Picture ": "Imagen ",
        " of 12": " de 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "Presiona “Encontrado” en cuanto veas el cambio.",
        "Where did something change? Choose the box.": "¿Dónde estaba el cambio? Elige la casilla.",
        "Correct – this is where something changed.": "Correcto: aquí ha cambiado algo.",
        "Not quite – the change was here.": "Casi: el cambio estaba aquí.",
        "Time is up – the change was here.": "Tiempo agotado: el cambio estaba aquí.",
        // the picture, the grid and the action button
        "Picture": "Imagen",
        "Box of the change": "Casilla del cambio",
        "Found it": "Encontrado",
        "Space": "Espacio",
        "Confirm choice": "Confirmar la elección",
        "Next picture": "Siguiente imagen",
        "Continue": "Continuar",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "Práctica terminada. Ahora vienen 12 imágenes. En cada una, busca el cambio, presiona “Encontrado” y luego elige la casilla. Tienes un intento por imagen y 30 segundos como máximo. No le cuentes a nadie lo que has encontrado.",
        "Start the pictures": "Ir a las imágenes",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "Ahora la imagen no cabe entera en la ventana. Agranda la ventana o gira el dispositivo y luego toca “Reanudar”.",
        "The task is paused. The last picture does not count.": "La tarea está en pausa. La última imagen no cuenta.",
        "The task is paused. The picture starts again when you continue.": "La tarea está en pausa. Al reanudarla, la imagen empieza de nuevo.",
        "Resume": "Reanudar",
        "Done – thank you!": "Listo. ¡Gracias!",
        // "End task" and its dialog, verbatim
        "End task": "Terminar la tarea",
        "End the task? Your answers so far will then not count towards the class result.": "¿Quieres terminar la tarea? Si sales ahora, tus respuestas no cuentan para el resultado de la clase.",
        "Keep going": "Seguir",
        "End": "Terminar"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "Fila ",
        ", column ": ", columna "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "Ceguera al cambio: paradigma de parpadeo con y sin pantalla en blanco",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "You ended the task early. This round gives no comparison.": "Has terminado la tarea antes de tiempo. Con esta ronda no se puede hacer la comparación.",
        "It does not count towards the class result.": "No cuenta para el resultado de la clase.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "Con pantalla en blanco (mediana)",
        "Without the blank (median)": "Sin pantalla en blanco (mediana)",
        "Your difference": "Tu diferencia",
        "Found with / without the blank": "Encontrados con / sin pantalla en blanco",
        "With the blank: central object / marginal detail": "Con pantalla en blanco: objeto central / detalle marginal",
        "30 s (time limit)": "30 s (tiempo límite)",
        " of 6": " de 6",
        "missing": "sin dato",
        "Blank = the brief grey field between the two versions.": "Pantalla en blanco = la breve pantalla gris entre las dos versiones.",
        // the personal figure
        "Your 12 searches": "Tus 12 búsquedas",
        "with the blank": "con pantalla en blanco",
        "without the blank": "sin pantalla en blanco",
        "found": "encontrado",
        "wrong box (counts as 30 s)": "casilla equivocada (cuenta como 30 s)",
        "not found (30 s)": "no encontrado (30 s)",
        "median": "mediana",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "Con pantalla en blanco, la mediana de tu tiempo de búsqueda fue de ",
        " s; without it, ": " s; sin ella, de ",
        " s, that is ": " s, es decir, ",
        " s longer.": " s más.",
        " s shorter.": " s menos.",
        " s, the same.": " s, el mismo tiempo.",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "Con pantalla en blanco no encontraste bien la mayoría de los cambios en 30 s (la mediana queda en el tiempo límite); sin ella, la mediana fue de ",
        " s, that is at least ": " s, es decir, al menos ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "No hay suficientes imágenes válidas para tu comparación: se necesitan al menos 4 imágenes válidas con pantalla en blanco y 4 sin ella, y al menos 4 cambios bien encontrados sin pantalla en blanco.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "En este dispositivo ya se habían visto estas imágenes en una ronda anterior. Aquí ves tus valores, pero no cuentan para el resultado de la clase.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "Objetos centrales",
        "Marginal details": "Detalles marginales",
        "with the blank: ": "con pantalla en blanco: ",
        "without the blank: ": "sin pantalla en blanco: ",
        " s · ": " s · ",
        " % found (n = ": " % encontrados (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "Las escenas son muy distintas entre sí; la comparación entre objetos centrales y detalles marginales se basa solo en estos doce dibujos.",
        "Play with the blank": "Reproducir con pantalla en blanco",
        "Play without the blank": "Reproducir sin pantalla en blanco",
        "Stop": "Detener",
        "Show the change": "Mostrar el cambio",
        "Back to all scenes": "Volver a las escenas",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "La reproducción con pantalla en blanco parpadea unas dos veces y media por segundo. Conviene avisar antes; quien sea sensible puede apartar la vista.",
        // the scenes' names (the material table)
        "Kitchen": "Cocina",
        "Harbour": "Puerto",
        "Street": "Calle",
        "Market": "Mercado",
        "Living room": "Sala de estar",
        "Farm": "Granja",
        "Workshop": "Taller",
        "Station": "Estación",
        "Beach": "Playa",
        "Playground": "Parque infantil"
    })
} satisfies TaskRuntimeCopyEntry
