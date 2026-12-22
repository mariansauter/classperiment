import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "Tachar círculos",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Encuentra todos los círculos abiertos por arriba y tócalos o haz clic en ellos. Los círculos que marques quedan tachados. Intenta encontrarlos todos. Cuando termines, elige “Listo”. Cada tablero dura como máximo un minuto.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Cada toque o clic nuevo marca un círculo; si vuelves a tocarlo, la marca no se quita. En los dos tableros de búsqueda no hay aviso de acierto o error. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "1 tablero de práctica (hasta 30 s) y después 2 tableros de búsqueda (hasta 60 s cada uno)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Encuentra todos los círculos cerrados (los que no tienen hueco) y tócalos o haz clic en ellos. Los círculos que marques quedan tachados. Intenta encontrarlos todos. Cuando termines, elige “Listo”. Cada tablero dura como máximo un minuto.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "Los tableros de búsqueda son anchos. Si usas un teléfono, gíralo a horizontal."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "Objetivo: abierto por arriba",
        "Target: closed": "Objetivo: cerrado",
        "Not a target": "No es objetivo",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Para esta tarea necesitas hacer clic o tocar la pantalla, con el dedo o con un lápiz táctil.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "Primero, un tablero de práctica con 12 círculos (hasta 30 s); después, dos tableros de búsqueda con 60 círculos cada uno (hasta 60 s cada uno). Cada círculo que toques o en el que hagas clic queda tachado.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "El tablero de búsqueda tiene que verse entero. Agranda la ventana o gira el dispositivo.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "Los objetivos son los círculos cerrados, es decir, los que no tienen hueco.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "El tablero de búsqueda ancho necesita más espacio. Ensancha la ventana o gira el dispositivo a horizontal.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        // the field
        "Practice": "Práctica",
        "Field ": "Tablero ",
        " of 2": " de 2",
        "Done": "Listo",
        "Search field": "Tablero de búsqueda",
        "The time for this field is up.": "Se ha acabado el tiempo de este tablero.",
        // the practice resolution
        "Resolution of the practice field": "Solución del tablero de práctica",
        " of 4 targets found": " de 4 objetivos encontrados",
        "target found": "objetivo encontrado",
        "target left out": "objetivo omitido",
        "circle marked without a target": "círculo marcado que no es objetivo",
        "Continue": "Continuar",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "Ahora vienen dos tableros de búsqueda, sin aviso de acierto o error. Elige “Listo” cuando termines; a los 60 segundos, el tablero se cierra solo.",
        "Start": "Empezar",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "Pausa corta: se recomiendan unos 5 segundos. Continúa cuando quieras.",
        "Recommended pause: ": "Pausa recomendada: ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "El tablero de práctica se ha interrumpido por un motivo técnico (la página quedó en segundo plano o cambió la ventana, el zoom o la orientación). La tarea sigue sin la solución.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "Este tablero se ha interrumpido por un motivo técnico (la página quedó en segundo plano o cambió la ventana, el zoom o la orientación). No se sustituye por otro.",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        "Cancellation task: visualizing search paths": "Tarea de cancelación: visualizar los recorridos de búsqueda",
        "You skipped the task. Your participation is counted.": "Has omitido la tarea. Se ha registrado tu participación.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "Your hit share over both fields:": "Tu porcentaje de aciertos en los dos tableros:",
        "% of the targets (both fields with equal weight).": "% de los objetivos (los dos tableros con el mismo peso).",
        "Only one field ended regularly. Its hit share:": "Solo un tablero terminó con normalidad. Su porcentaje de aciertos:",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "% de los 20 objetivos de ese tablero. Para un resumen de los dos tableros hacen falta dos tableros terminados con normalidad.",
        "No field ended regularly, so there is no result for this run.": "Ningún tablero terminó con normalidad, así que esta ronda no tiene resultado.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "No dejaste ningún objetivo sin marcar en ninguno de los dos tableros. Es habitual en esta tarea (un efecto techo); lo que sigue siendo informativo es el orden en que marcaste los círculos.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "Círculos marcados que no eran objetivo:",
        "open on the left,": "abiertos por la izquierda,",
        "open on the right.": "abiertos por la derecha.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "El recorrido muestra el orden en que marcaste los círculos, no los movimientos de tus ojos. Estos tableros son de elaboración propia y no son una prueba clínica.",
        "Show larger": "Ver más grande",
        "Show smaller": "Ver más pequeño",
        // the legend of the path
        "first selection of a target": "primera marca en un objetivo",
        "circle marked without a target": "círculo marcado que no es objetivo",
        "revisit": "revisita",
        "target left out": "objetivo omitido",
        // one field
        "Field ": "Tablero ",
        "This field was not reached.": "No llegaste a este tablero.",
        "This field was interrupted for technical reasons and is not evaluated.": "Este tablero se interrumpió por un motivo técnico y no se evalúa.",
        "Targets found": "Objetivos encontrados",
        "of 20": "de 20",
        "Targets left out": "Objetivos omitidos",
        "left ": "izquierda ",
        " · right ": " · derecha ",
        "Side measure": "Asimetría lateral",
        "left out on the left − on the right": "omitidos a la izquierda − a la derecha",
        "Marked without a target": "Marcas erróneas",
        "of 40": "de 40",
        "Revisits": "Revisitas",
        "immediately ": "inmediatas ",
        " · later ": " · tardías ",
        "Presses beside the circles": "Toques en el vacío",
        "Time": "Tiempo",
        "ended with “Done”": "cerrado con “Listo”",
        "ended after 60 s (no time to completion)": "cerrado a los 60 s (sin tiempo hasta completar la búsqueda)",
        "First search side": "Lado de inicio",
        "left": "izquierda",
        "right": "derecha",
        "not determinable": "no se puede determinar",
        // the playback of the path
        "Step back": "Paso atrás",
        "Step forward": "Paso adelante",
        "Play": "Reproducir",
        "Pause": "Pausar",
        "Show all": "Mostrar todo",
        "Step ": "Paso ",
        " of ": " de ",
        "Further presses not in the record:": "Otros toques que no están en el registro:",
        "All steps as a list": "Todos los pasos en una lista",
        "Row ": "Fila ",
        ", column ": ", columna ",
        "target, first selection": "objetivo, primera marca",
        "no target, marked": "marcado sin ser objetivo",
        "revisit (immediately)": "revisita (inmediata)",
        "revisit (later)": "revisita (tardía)",
        "beside the circles": "en el vacío",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "Todavía no hay tableros de búsqueda completos.",
        "Cell map": "Mapa de casillas",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "Columna ",
        "no target": "sin objetivo",
        "For this summary, two regularly ended fields per person are needed.": "Para este resumen hacen falta dos tableros terminados con normalidad por persona.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "Porcentaje de objetivos encontrados en cada posición de la cuadrícula (%), en los dos tableros de quienes terminaron ambos con normalidad; n = objetivos que había en esa posición. Las posiciones vacías no tenían objetivo.",
        "Search paths (anonymous)": "Recorridos de búsqueda (anónimos)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "Los recorridos individuales se muestran a partir de 3 personas con un tablero terminado con normalidad.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "Recorrido",
        "Choose": "Elegir",
        "Choose a search path to show it. Nothing is shown before.": "Elige un recorrido de búsqueda para verlo. Hasta entonces no se muestra nada.",
        "This field did not end regularly.": "Este tablero no terminó con normalidad.",
        "The selection path shows the order of the selections, not eye movements.": "El recorrido muestra el orden en que se marcaron los círculos, no los movimientos de los ojos.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "No disponibles (la lista tiene un límite): "
    })
} satisfies TaskRuntimeCopyEntry
