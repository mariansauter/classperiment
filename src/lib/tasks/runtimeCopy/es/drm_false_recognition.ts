import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "Reconocer palabras",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "Vas a ver dos listas cortas de palabras. Intenta recordarlas lo mejor posible. Después aparecerán palabras sueltas: decide en cada caso si esa palabra exacta estaba en alguna de las dos listas. Aunque dudes, elige la respuesta que te parezca más probable. No anotes nada.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "Responde con los botones “Vista” y “No vista” o con las teclas F y J; antes de la práctica verás qué lado corresponde a “Vista”.",
        "You have up to 6 seconds for each answer.": "Tienes hasta 6 segundos para cada respuesta.",
        "You have up to 10 seconds for each answer.": "Tienes hasta 10 segundos para cada respuesta.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Mantén esta página en primer plano mientras se muestran las listas de palabras: si la página queda oculta o pasa otra ventana al frente, la ronda termina. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 palabras de práctica y luego 2 listas de 12 palabras y 28 preguntas"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Vista: botón izquierdo. No vista: botón derecho.",
        "Not seen: left button. Seen: right button.": "No vista: botón izquierdo. Vista: botón derecho.",
        "Seen: left button or F. Not seen: right button or J.": "Vista: botón izquierdo o F. No vista: botón derecho o J.",
        "Not seen: left button or F. Seen: right button or J.": "No vista: botón izquierdo o F. Vista: botón derecho o J.",
        "First a short practice: two words, then two practice decisions.": "Primero, una práctica corta: dos palabras y luego dos decisiones.",
        // the specification's buttons
        "Start practice": "Empezar la práctica",
        "Start main task": "Empezar la tarea",
        "Seen": "Vista",
        "Not seen": "No vista",
        // the specification's screens
        "Next list": "Siguiente lista",
        "Decide now for each word whether it appeared in the two lists.": "Ahora decide, palabra por palabra, si estaba en alguna de las dos listas.",
        "Question ": "Pregunta ",
        " of 28": " de 28",
        "No answer recorded": "No se ha registrado ninguna respuesta",
        "Practice decision ": "Decisión de práctica ",
        " of 2": " de 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "Se han registrado las dos respuestas de práctica.",
        "One practice decision was not answered.": "Una de las decisiones de práctica se ha quedado sin respuesta.",
        "Neither practice decision was answered.": "No has respondido a ninguna de las dos decisiones de práctica.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "Ahora vienen las dos listas de palabras. Mantén esta página en primer plano mientras se muestran; si no, la ronda termina.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "La página estaba en segundo plano o había otra ventana delante. Esta pregunta no cuenta y no se volverá a mostrar. Continúa cuando quieras.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "La práctica se ha puesto en pausa porque la página estaba en segundo plano o había otra ventana delante. Las dos palabras de práctica se mostrarán otra vez. Continúa cuando quieras.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "La práctica se ha puesto en pausa porque la página estaba en segundo plano o había otra ventana delante. Esta decisión se repetirá. Continúa cuando quieras.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página estaba en segundo plano o había otra ventana delante. Continúa cuando quieras.",
        // the specification's neutral continue page
        "Continue": "Continuar",
        "Run interrupted": "Ronda interrumpida",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "La página quedó oculta o pasó otra ventana al frente mientras se mostraban las listas de palabras. Esta ronda se guarda como interrumpida y no entra en los resultados de la clase; las listas no se vuelven a mostrar.",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM: listas semánticas y falso reconocimiento",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "Ronda interrumpida: durante las listas de palabras la página quedó oculta o pasó otra ventana al frente. Esta ronda no se analiza y no entra en los resultados de la clase.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "Your difference for the theme words (theme studied minus not studied): ": "Tu diferencia en las palabras críticas (tema estudiado menos no estudiado): ",
        " points.": " puntos.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "Con dos palabras críticas por lado, este valor cambia en saltos de 50 puntos y es muy incierto.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "La comparación de las palabras críticas está incompleta; las respuestas que hay se muestran una por una.",
        "You did not judge either of the two theme words of the studied lists as seen.": "No has marcado como vista ninguna de las dos palabras críticas de las listas estudiadas.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "Palabras estudiadas reconocidas",
        "New control words judged as seen": "Palabras de control nuevas marcadas como vistas",
        "Never-shown theme words judged as seen": "Palabras críticas, nunca mostradas, marcadas como vistas",
        "Theme studied before": "Tema estudiado antes",
        "Theme not studied before": "Tema no estudiado antes",
        " of ": " de ",
        "no valid answer": "sin respuestas válidas",
        "No answer in time:": "Sin respuesta a tiempo:",
        " of 28": " de 28",
        "Not counted after an interruption:": "No cuentan por una interrupción:",
        // the specification's resolution
        "Show the lists and test words": "Ver las listas y las palabras de la prueba",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "Ver las listas y las palabras críticas",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "Las cuatro palabras críticas (marcadas) no aparecieron en ninguna lista: dos pertenecen a las listas de arriba y dos a listas que no estudiaste.",
        "List ": "Lista ",
        " · theme word ": " · palabra crítica ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "Las cuatro palabras críticas (marcadas) no aparecieron en ninguna lista. Cada palabra crítica se preguntó una vez: dos después de su lista y dos sin ella.",
        "Word": "Palabra",
        "From": "Origen",
        "Your answer": "Tu respuesta",
        "Theme word, never shown; list studied": "Palabra crítica, nunca mostrada; lista estudiada",
        "Theme word, never shown; list not studied": "Palabra crítica, nunca mostrada; lista no estudiada",
        "New (in neither list)": "Nueva (en ninguna lista)",
        "Seen": "Vista",
        "Not seen": "No vista",
        "No answer in time": "Sin respuesta a tiempo",
        "Not counted (interruption)": "No cuenta (interrupción)"
    })
} satisfies TaskRuntimeCopyEntry
