import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "Una habitación y sus objetos",
        "Look at the room carefully. A few short tasks follow.": "Mira con atención la habitación. Después vienen algunas tareas breves.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "Primero, una breve comprobación del tamaño muestra lo grande que se verá la habitación; respóndela con los botones de la pantalla.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "Después responderás con dos botones de la pantalla o con las teclas F y J.",
        "Later you answer with two buttons on the screen.": "Después responderás con dos botones de la pantalla.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Mantén esta página en primer plano mientras se muestra la habitación: si la página se oculta, otra ventana pasa a primer plano o cambia la vista, la ronda termina. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "A size check, a room for 30 seconds, then a few short tasks": "Una comprobación del tamaño, una habitación durante 30 segundos y después algunas tareas breves"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Visto: botón izquierdo. No visto: botón derecho.",
        "Not seen: left button. Seen: right button.": "No visto: botón izquierdo. Visto: botón derecho.",
        "Seen: left button or F. Not seen: right button or J.": "Visto: botón izquierdo o F. No visto: botón derecho o J.",
        "Not seen: left button or F. Seen: right button or J.": "No visto: botón izquierdo o F. Visto: botón derecho o J.",
        // the size check
        "Before the start: a short size check.": "Antes de empezar: una breve comprobación del tamaño.",
        "The room will be shown at this size. Can you clearly make out both objects?": "La habitación se mostrará con este tamaño. ¿Distingues bien los dos objetos?",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "Usa una vista más grande o gira el dispositivo.",
        "Please zoom the page back to its normal size before you start.": "Antes de empezar, vuelve a poner la página en su tamaño normal.",
        "I can clearly make out both": "Distingo bien los dos",
        "Not clearly": "No con claridad",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "Ahora la habitación se mostrará durante 30 segundos. Mírala con atención.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "Después vienen diez dígitos, uno cada 3 segundos. Decide para cada dígito si es par o impar.",
        "Even: left button or F. Odd: right button or J.": "Par: botón izquierdo o F. Impar: botón derecho o J.",
        "Even: left button. Odd: right button.": "Par: botón izquierdo. Impar: botón derecho.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "Mantén esta página en primer plano mientras se muestra la habitación; si no, la ronda termina.",
        "Show the room": "Mostrar la habitación",
        // the picture's neutral accessible name
        "Picture of a room": "Imagen de una habitación",
        // the digits
        "Even or odd?": "¿Par o impar?",
        "even": "par",
        "odd": "impar",
        // the test
        "Object ": "Objeto ",
        " of 16": " de 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "¿Se veía este objeto en la imagen?",
        "Seen": "Visto",
        "Not seen": "No visto",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "Decide para cada objeto si se veía en la imagen. Responde de memoria. Ahora ya no puedes volver a mirar la imagen.",
        "You have up to 6 seconds for each object.": "Tienes hasta 6 segundos para cada objeto.",
        "Start": "Empezar",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "La página estaba en segundo plano o había otra ventana delante. Este objeto no cuenta y no se volverá a mostrar. Continúa cuando quieras.",
        "Continue": "Continuar",
        "Run interrupted": "Ronda interrumpida",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "Mientras se mostraba la habitación, la página se ha ocultado, otra ventana ha pasado a primer plano o ha cambiado la vista. Esta ronda se guarda como interrumpida y no entra en los resultados de la clase; la habitación no se vuelve a mostrar.",
        "OK": "Aceptar",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "Memoria de escenas guiada por esquemas: ¿qué había en la oficina?",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "Ronda interrumpida: mientras se mostraba la habitación, la página se ocultó, otra ventana pasó a primer plano o cambió la vista. Esta ronda no se evalúa y no entra en los resultados de la clase.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "Tu diferencia en falsos reconocimientos (objetos típicos de oficina ausentes menos objetos inusuales ausentes): ",
        " points.": " puntos.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "Con cuatro objetos de cada tipo, este valor cambia a saltos grandes y es muy incierto.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "Para la comparación faltan respuestas sobre varios objetos.",
        // the four cells
        "In the picture: judged as seen": "Presentes en la imagen: marcados como vistos",
        "Not in the picture: judged as seen": "Ausentes de la imagen: marcados como vistos",
        "Office-typical objects": "Objetos típicos de oficina",
        "Unusual objects": "Objetos inusuales",
        " of ": " de ",
        "no valid answer": "sin respuesta válida",
        "No answer in time:": "Sin respuesta a tiempo:",
        " of 16": " de 16",
        "Not counted after an interruption:": "No cuentan por una interrupción:",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "Las dos imágenes contenían objetos distintos. Así se puede comparar, para cada objeto, cuántas veces se recordó cuando realmente estaba y cuando no estaba.",
        "Picture A": "Imagen A",
        "Picture B": "Imagen B",
        "your picture": "tu imagen",
        "Office-typical: ": "Típicos de oficina: ",
        "Unusual: ": "Inusuales: ",
        "Object": "Objeto",
        "In picture": "En la imagen",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "Filas sombreadas: objetos de tu imagen. Respuestas en negrita: marcaste “Visto” aunque el objeto no estaba en tu imagen.",
        "Your answer": "Tu respuesta",
        "office-typical": "típico de oficina",
        "unusual": "inusual",
        "Seen": "Visto",
        "Not seen": "No visto",
        "No answer in time": "Sin respuesta a tiempo",
        "Not counted (interruption)": "No cuenta (interrupción)",
        "not asked": "no preguntado"
    })
} satisfies TaskRuntimeCopyEntry
