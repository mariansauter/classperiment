import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "Valorar símbolos",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Primero verás brevemente una foto o un cuadrado gris y después un símbolo desconocido. Valora solo el símbolo: ¿te parece más bien agradable o más bien desagradable? No hay respuestas correctas ni incorrectas. Responde según tu primera impresión en cuanto aparezca el patrón en blanco y negro. La imagen anterior puede influir en tu impresión; aun así, intenta basar tu respuesta solo en el símbolo. Hay seis ensayos de práctica y luego dos partes de 30 ensayos. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "Responde con F y J o con los dos recuadros de respuesta que hay debajo del marco de la imagen. Antes de la práctica verás qué lado corresponde a “más bien agradable”.",
        "Two symbols of the kind you will judge:": "Dos símbolos como los que vas a valorar:",
        "6 practice trials, then 60 trials in 2 sections": "6 ensayos de práctica y luego 60 ensayos en 2 partes"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "F / izquierda: más bien agradable. J / derecha: más bien desagradable.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "F / izquierda: más bien desagradable. J / derecha: más bien agradable.",
        "rather pleasant": "más bien agradable",
        "rather unpleasant": "más bien desagradable",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "La tarea contiene imágenes agradables y desagradables de escenas cotidianas, animales y naturaleza.",
        "Loading the pictures …": "Cargando las imágenes…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "Las imágenes aún no se han cargado del todo. Vuelve a intentarlo.",
        "Try again": "Volver a intentarlo",
        "First six practice trials, then two sections of 30 symbols.": "Primero, seis ensayos de práctica; luego, dos partes de 30 símbolos.",
        "Start practice": "Empezar la práctica",
        "Skip today": "Omitir por hoy",
        "Get ready …": "Ya empieza…",
        "Practice": "Práctica",
        "Trial ": "Ensayo ",
        " of 6": " de 6",
        "Section ": "Parte ",
        " of 2": " de 2",
        " of 60 done": " de 60 completados",
        // the practice interval (the specification's texts)
        "Answer recorded": "Respuesta registrada",
        "Please answer once the pattern appears": "Responde cuando aparezca el patrón",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "Llegaron a tiempo menos de cuatro respuestas. Responde en cuanto aparezca el patrón en blanco y negro. La práctica se repite una vez en otro orden.",
        "Repeat practice": "Repetir la práctica",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "En la repetición de la práctica volvieron a llegar a tiempo menos de cuatro respuestas. Por eso la tarea termina aquí, sin la parte principal.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "Continue": "Continuar",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "Práctica terminada. Ahora vienen dos partes de 30 símbolos; a partir de aquí no verás ningún mensaje después de tus respuestas.",
        "Section 1 of 2 – Start": "Empezar la parte 1 de 2",
        "Short break. Continue when you are ready.": "Pausa corta. Continúa cuando quieras.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "Seguir con la parte 2 de 2",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "La tarea se ha puesto en pausa porque durante un ensayo ha cambiado el tamaño de la ventana, el zoom o la orientación. Este ensayo de práctica se repetirá. Continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque durante un ensayo ha cambiado el tamaño de la ventana, el zoom o la orientación. Este ensayo no cuenta. Continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "La tarea se ha puesto en pausa porque ha cambiado el tamaño de la ventana, el zoom o la orientación. Continúa cuando quieras.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano o has cambiado de ventana o de pestaña. Este ensayo de práctica se repetirá. Continúa cuando quieras.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano o has cambiado de ventana o de pestaña. Este ensayo no cuenta. Continúa cuando quieras.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano o has cambiado de ventana o de pestaña. Continúa cuando quieras.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "¿En qué te basaste sobre todo para responder: en los símbolos o en las imágenes anteriores?",
        "The symbols": "Los símbolos",
        "The preceding pictures": "Las imágenes anteriores",
        "Both": "Las dos cosas",
        "Unsure": "No sabría decir",
        "Prefer not to say": "Prefiero no responder",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "Has terminado. Espera a la puesta en común.",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "Procedimiento de atribución errónea del afecto (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "You skipped the task today.": "Hoy has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "En las dos rondas de práctica llegaron a tiempo menos de cuatro respuestas, así que no se hizo la parte principal.",
        "Your observed difference (positive minus negative photo): ": "Tu diferencia observada (foto positiva menos foto negativa): ",
        " points.": " puntos.",
        "The value describes this run only.": "El valor describe solo esta ronda.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "No se completaron los 60 ensayos, así que no se calcula un valor de comparación para tu ronda.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "En al menos una condición de imagen hay menos de doce valoraciones válidas. Por eso no se calcula un valor de comparación para tu ronda.",
        "Judged rather pleasant, of your valid judgements": "Símbolos valorados como más bien agradables (de tus valoraciones válidas)",
        "Before the symbol": "Antes del símbolo",
        "Rather pleasant": "Más bien agradable",
        "Share": "Porcentaje",
        "Positive photo": "Foto positiva",
        "Grey square": "Cuadrado gris",
        "Negative photo": "Foto negativa",
        " of ": " de ",
        "Difference": "Diferencia",
        "points": "puntos",
        "positive minus negative photo": "foto positiva menos foto negativa",
        "Valid judgements": "Valoraciones válidas",
        "of 60": "de 60",
        "No answer in time": "Sin respuesta a tiempo",
        "Answers under 100 ms": "Respuestas en menos de 100 ms",
        "Technically invalid trials (interruptions, display timing):": "Ensayos no válidos por motivos técnicos (interrupciones, tiempo de presentación):",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "Respuestas antes del patrón:",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "En la condición neutra se mostraba un cuadrado gris. Por eso se diferenciaba de las fotos también en el contenido de la imagen y en su complejidad visual. Para la conclusión principal comparamos las fotos positivas con las negativas."
    })
} satisfies TaskRuntimeCopyEntry
