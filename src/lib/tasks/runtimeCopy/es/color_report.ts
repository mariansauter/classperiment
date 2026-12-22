import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "Colores en la memoria",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "Memoriza los colores y sus posiciones. Tras una breve pausa se resalta una posición. En la rueda de colores, elige lo mejor que puedas el color que había allí y confirma tu elección. Importa más la exactitud que la rapidez. Tienes hasta 8 segundos para hacerlo.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "Primero pruebas la rueda de colores y luego haces 6 ensayos de práctica. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "1 ejemplo de uso, 6 ensayos de práctica y luego 48 ensayos en 2 bloques"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "Para esta tarea tienes que poder distinguir colores. Puedes omitir la tarea.",
        "Start": "Empezar",
        "Skip task": "Omitir la tarea",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "Prueba la rueda de colores. Aquí el color objetivo sigue a la vista. Haz clic o toca el tono que coincida y luego elige “Confirmar el color”.",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "También puedes arrastrar a lo largo del anillo. Con el teclado, las flechas mueven la selección desde la parte superior de la rueda en pasos pequeños, y con Mayús en pasos más grandes; Enter o la barra espaciadora confirman.",
        "Get ready …": "Ya empieza…",
        "Try-out": "Ejemplo de uso",
        "Practice": "Práctica",
        "Block ": "Bloque ",
        " of 2": " de 2",
        "Colour wheel": "Rueda de colores",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "Con las flechas eliges un color; con Enter o la barra espaciadora lo confirmas.",
        "Confirm colour": "Confirmar el color",
        "Target": "Objetivo",
        "Your colour": "Tu color",
        "Deviation: ": "Desviación: ",
        "° on the colour wheel": "° en la rueda de colores",
        "No confirmed colour recorded": "No se ha confirmado ningún color",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "Elige un color en la rueda y confírmalo en menos de 8 segundos.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "Ahora vienen 6 ensayos de práctica, al mismo ritmo que la tarea. Después de cada uno verás el color objetivo, tu color y la desviación.",
        "Start practice": "Empezar la práctica",
        "Now 48 trials follow. You will get a summary only at the end.": "Ahora vienen 48 ensayos. Solo verás un resumen al final.",
        "Short break. Continue when you are ready.": "Pausa corta. Continúa cuando quieras.",
        "Continue": "Continuar",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque durante un ensayo ha cambiado el tamaño de la ventana, el zoom o la orientación. Este ensayo no cuenta. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Este ensayo no cuenta. Continúa cuando quieras.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque ha cambiado el tamaño de la ventana, el zoom o la orientación. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Continúa cuando quieras.",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "Reproducción continua del color: dos o seis colores",
        "Continuous colour report: two or four colours": "Reproducción continua del color: dos o cuatro colores",
        "You skipped the task. Your participation is counted.": "Has omitido la tarea. Se ha registrado tu participación.",
        "Your additional deviation with 6 colours is": "Tu desviación adicional con 6 colores es de",
        "Your additional deviation with 4 colours is": "Tu desviación adicional con 4 colores es de",
        ": the mean deviation on the colour wheel with six colours minus that with two.": ": la desviación media en la rueda de colores con seis colores menos la desviación con dos.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": ": la desviación media en la rueda de colores con cuatro colores menos la desviación con dos.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "Esto describe solo esta ronda; una ronda corta no muestra cuántos elementos caben en tu memoria.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "Para comparar se necesitan al menos 16 respuestas confirmadas y técnicamente válidas con dos colores y 16 con seis colores.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "Para comparar se necesitan al menos 16 respuestas confirmadas y técnicamente válidas con dos colores y 16 con cuatro colores.",
        "Additional deviation with 6 colours": "Desviación adicional con 6 colores",
        "Additional deviation with 4 colours": "Desviación adicional con 4 colores",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "tarea omitida",
        "fewer than 16 valid answers with 2 or 6 colours": "menos de 16 respuestas válidas con 2 o con 6 colores",
        "fewer than 16 valid answers with 2 or 4 colours": "menos de 16 respuestas válidas con 2 o con 4 colores",
        "6 minus 2 colours": "6 menos 2 colores",
        "4 minus 2 colours": "4 menos 2 colores",
        "2 colours": "2 colores",
        "6 colours": "6 colores",
        "4 colours": "4 colores",
        "mean deviation; valid": "desviación media; válidas",
        "of 24": "de 24",
        "Your answers by the size of the deviation (share of your valid answers)": "Tus respuestas según el tamaño de la desviación (proporción de tus respuestas válidas)",
        "Deviation": "Desviación",
        "Omissions:": "Omisiones:",
        "(2 colours),": "(2 colores),",
        "(6 colours); technically invalid:": "(6 colores); no válidas por motivos técnicos:",
        "(4 colours); technically invalid:": "(4 colores); no válidas por motivos técnicos:",
        "(6 colours).": "(6 colores).",
        "(4 colours).": "(4 colores).",
        "Degrees refer to the colour wheel, not to visual angle.": "Los grados se refieren a la rueda de colores, no al ángulo visual."
    })
} satisfies TaskRuntimeCopyEntry
