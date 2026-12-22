import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "Elegir una habitación",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "Imagina que buscas una habitación en una vivienda compartida. Vas a tomar cuatro decisiones entre habitaciones. De cada habitación hay cuatro datos: el alquiler al mes en € (gastos incluidos), el tiempo de trayecto a la universidad en minutos, el tamaño en m² y la luz, de 1 (oscura) a 5 (muy luminosa). Los datos están tapados. Toca o haz clic en una casilla para descubrirla; queda abierta hasta que abras otra. Mira todos los datos que quieras, muchos o pocos, y luego elige la habitación con la que te quedarías. No hay elecciones correctas ni incorrectas, ni límite de tiempo. Las habitaciones y las cantidades son inventadas.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "Toca o haz clic en una casilla gris para ver el dato; si la vuelves a tocar, se cierra. Luego elige abajo la letra de la habitación y toca “Guardar la elección”. Con teclado: Tab te lleva a la cuadrícula, las flechas te mueven de una casilla a otra y Enter o Espacio la abre.",
        "How to respond": "Cómo responder",
        "One practice round, then four decisions": "Una ronda de práctica y después cuatro decisiones"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "Primero practicas con dos cafeterías.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        "Practice": "Práctica",
        "Tap or click a grey field to see the detail.": "Toca o haz clic en una casilla gris para ver el dato.",
        "In practice: first open a field, then choose and save.": "En la práctica: primero abre una casilla; luego elige y guarda.",
        "Save choice": "Guardar la elección",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "Práctica terminada. Ahora vienen cuatro decisiones entre habitaciones de una vivienda compartida. Las casillas funcionan igual que en la práctica.",
        "Start the decisions": "Empezar las decisiones",
        "Decision 1 of 4": "Decisión 1 de 4",
        "Decision 2 of 4": "Decisión 2 de 4",
        "Decision 3 of 4": "Decisión 3 de 4",
        "Decision 4 of 4": "Decisión 4 de 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Cuadrícula con 2 habitaciones y cuatro datos. Con las flechas pasas de una casilla a otra; Enter o Espacio la abre.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Cuadrícula con 5 habitaciones y cuatro datos. Con las flechas pasas de una casilla a otra; Enter o Espacio la abre.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "Cuadrícula con dos cafeterías y dos datos. Con las flechas pasas de una casilla a otra; Enter o Espacio la abre.",
        "Done – thank you! Your choices have been saved.": "Listo, ¡gracias! Tus elecciones se han guardado.",
        "End task": "Terminar la tarea",
        "End the task? Your choices so far will then not count towards the class result.": "¿Quieres terminar la tarea? Si sales ahora, tus elecciones no cuentan para el resultado de la clase.",
        "Keep going": "Seguir",
        "End": "Terminar"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "Búsqueda de información (Mouselab)",
        "You skipped the task; there are no values.": "Has omitido la tarea; no hay valores.",
        "Fields opened with 2 rooms": "Casillas abiertas con 2 habitaciones",
        "Fields opened with 5 rooms": "Casillas abiertas con 5 habitaciones",
        "Difference 5 − 2 rooms": "Diferencia 5 − 2 habitaciones",
        "Search index with 2 rooms": "Índice de búsqueda con 2 habitaciones",
        "Search index with 5 rooms": "Índice de búsqueda con 5 habitaciones",
        "Openings in total": "Aperturas en total",
        "points": "puntos",
        "Your search in your first decision with five rooms": "Tu búsqueda en la primera decisión con cinco habitaciones",
        "Chosen: room A": "Elegida: habitación A",
        "Chosen: room B": "Elegida: habitación B",
        "Chosen: room C": "Elegida: habitación C",
        "Chosen: room D": "Elegida: habitación D",
        "Chosen: room E": "Elegida: habitación E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "Los números indican en qué orden abriste las casillas por primera vez. Las casillas grises no las abriste.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "En al menos una decisión has elegido sin abrir ninguna casilla. Por eso tus valores no cuentan para el valor principal de la clase; tus decisiones solo aparecen en la tabla sobre el alcance de la búsqueda.",
        "You ended the task early. Your values do not count towards the class result.": "Has terminado la tarea antes de tiempo. Tus valores no cuentan para el resultado de la clase.",
        "This was a repeat on the same device; it does not count towards the class result.": "Esta vez era una repetición en el mismo dispositivo; no cuenta para el resultado de la clase.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "En cada decisión se guardó qué casillas abriste, en qué orden, durante cuánto tiempo y cómo (con clics, con el dedo, con lápiz táctil o con el teclado), cuánto tardaste en decidir, si la página quedó oculta mientras tanto y qué habitación elegiste; de la práctica, solo el número de aperturas. Las habitaciones eran inventadas; no había una elección correcta.",
        "Board S1 (5 rooms)": "Tablero S1 (5 habitaciones)",
        "Board S2 (5 rooms)": "Tablero S2 (5 habitaciones)",
        "Board L1 (5 rooms)": "Tablero L1 (5 habitaciones)",
        "Board L2 (5 rooms)": "Tablero L2 (5 habitaciones)",
        "Room 1": "Habitación 1",
        "Room 2": "Habitación 2",
        "Room 3": "Habitación 3",
        "Room 4": "Habitación 4",
        "Room 5": "Habitación 5",
        "chosen": "elegida",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "Proporción de personas que abrieron la casilla al menos una vez; las posiciones se mezclaron para cada persona.",
        "No data yet.": "Todavía no hay datos."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "orden aleatorio: "
    })
} satisfies TaskRuntimeCopyEntry
