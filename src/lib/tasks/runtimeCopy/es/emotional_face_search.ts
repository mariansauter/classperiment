import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "¿Está esa cara?",
        "You search for a given face among other faces and decide whether it is there.": "Buscas una cara determinada entre otras caras y decides si está.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "Antes de cada bloque verás la cara que tienes que buscar. Después aparecen varias caras sobre un fondo claro. Decide si la cara está entre ellas, lo más rápido posible y sin equivocarte: “Presente” o “Ausente”. Responde con los dos recuadros de respuesta que hay debajo o con las teclas F y J; tocar una cara o hacer clic en ella no hace nada. Antes de la práctica verás qué lado significa “Presente”.",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "Primero haces 8 ensayos de práctica, en los que verás la solución. Después vienen 4 bloques de 16 ensayos, con una pausa entre bloques. Al final puedes dar tu impresión sobre dos caras. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Para esta tarea tienes que ver y distinguir los símbolos de las caras. Puedes omitir la tarea.",
        "8 practice trials, then 64 trials in 4 blocks": "8 ensayos de práctica y luego 64 ensayos en 4 bloques"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "Un área de ejemplo con cuatro caras",
        // the answer fields and the mapping (the specification's words)
        "Present": "Presente",
        "Absent": "Ausente",
        ": F (left field)": ": F (recuadro izquierdo)",
        ": J (right field)": ": J (recuadro derecho)",
        ": left field": ": recuadro izquierdo",
        ": right field": ": recuadro derecho",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "En este bloque, busca esta cara.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "Decide si esta cara aparece entre las demás, lo más rápido posible y sin equivocarte. Elige “Presente” o “Ausente”. Puede aparecer como mucho una vez.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "Apoya el dispositivo en un lugar firme y mantén esta página en primer plano durante la tarea.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Para esta tarea tienes que ver y distinguir los símbolos de las caras. Puedes omitir la tarea.",
        "Start the practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "Práctica: 4 ensayos con esta cara y luego 4 con otra. Después de cada ensayo verás la solución.",
        "Practice: now 4 trials with another face.": "Práctica: ahora 4 ensayos con otra cara.",
        "Continue the practice": "Seguir con la práctica",
        "The practice is over. Now the main part follows. There is no feedback any more.": "Práctica terminada. Ahora empieza la parte principal, ya sin aviso de acierto o error.",
        "Block ": "Bloque ",
        " of 4 done. Take a break for as long as you like.": " de 4 terminado. Descansa todo lo que quieras.",
        "Start block ": "Empezar el bloque ",
        " of 4": " de 4",
        "Get ready …": "Ya empieza…",
        // the practice solution and the timeout note
        "Correct": "Correcto",
        "Not correct": "Incorrecto",
        "No answer recorded": "No se ha registrado ninguna respuesta",
        "The face was there.": "La cara estaba.",
        "The face was not there.": "La cara no estaba.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque durante un ensayo ha cambiado el tamaño de la ventana, el zoom o la orientación. Este ensayo no cuenta. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque ha cambiado el tamaño de la ventana, el zoom o la orientación. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "La tarea se ha puesto en pausa porque el área de búsqueda y los dos recuadros de respuesta no se veían enteros. Continúa cuando quieras.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Este ensayo no cuenta. Continúa cuando quieras.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Continúa cuando quieras.",
        "Continue": "Continuar",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "Para terminar, dos preguntas opcionales sobre las dos caras que has buscado.",
        "Question ": "Pregunta ",
        " of 2": " de 2",
        "How does this face seem to you?": "¿Qué impresión te da esta cara?",
        "very unfriendly": "muy poco amable",
        "very friendly": "muy amable",
        "Save": "Guardar",
        "Skip": "Omitir",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "Búsqueda visual emocional: caras esquemáticas",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "Your search difference friendly − angry: at 4 faces": "Tu diferencia de búsqueda amable − enfadada: con 4 caras",
        ", at 8 faces": ", con 8 caras",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". Los valores positivos significan que en este intento encontraste más rápido la cara de aspecto enfadado. Los valores describen solo este intento.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "Todavía no hay una comparación de búsqueda completa. Para cada tipo de cara buscada y cada tamaño del conjunto se necesitan al menos 5 respuestas correctas y válidas con la cara presente.",
        "The task was ended early.": "La tarea terminó antes de tiempo.",
        "Your median response times with the face present (correct, valid answers only):": "Tus medianas del tiempo de respuesta con la cara presente (solo respuestas correctas y válidas):",
        "Searched face": "Cara buscada",
        "4 faces": "4 caras",
        "8 faces": "8 caras",
        "friendly-looking": "de aspecto amable",
        "angry-looking": "de aspecto enfadado",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "Tus respuestas correctas por celda, con la cara presente y sin ella (no responder en 3 segundos cuenta como incorrecto; las respuestas anticipadas y los ensayos con fallo técnico no cuentan):",
        "Trials": "Ensayos",
        "Present · 4 faces": "Presente · 4 caras",
        "Present · 8 faces": "Presente · 8 caras",
        "Absent · 4 faces": "Ausente · 4 caras",
        "Absent · 8 faces": "Ausente · 8 caras",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "Todavía hay muy pocos ensayos válidos en esta celda.",
        "This device had already started the task in this session; this run is kept apart.": "Este dispositivo ya había empezado la tarea en esta sesión; este intento se cuenta aparte.",
        "Of the ": "De los ",
        " main trials: ": " ensayos principales: ",
        " without an answer within 3 s, ": " sin respuesta en 3 s, ",
        " technically invalid, ": " con fallo técnico, ",
        " premature (under 150 ms).": " con respuesta anticipada (menos de 150 ms).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "“de aspecto amable”",
        "“angry-looking”": "“de aspecto enfadado”",
        "neutral (the other faces)": "neutras (las demás caras)",
        "Corners of the mouth up": "Comisuras de la boca hacia arriba",
        "Corners of the mouth down": "Comisuras de la boca hacia abajo",
        "Mouth straight": "Boca recta",
        "Brows higher at the inside": "Cejas más altas por dentro",
        "Brows lower at the inside": "Cejas más bajas por dentro",
        "Brows horizontal": "Cejas horizontales",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "Nombres de trabajo de nuestros propios dibujos: el contorno, los ojos, la nariz y el grosor de línea son iguales; las dos caras buscadas se distinguen de las demás por la curvatura de la boca y la dirección de las cejas. Los dibujos no tienen datos normativos. En la búsqueda, cada cara medía 40 píxeles CSS de ancho."
    })
} satisfies TaskRuntimeCopyEntry
