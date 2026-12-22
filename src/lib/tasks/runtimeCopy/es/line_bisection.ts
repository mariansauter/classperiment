import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "Marcar el centro",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Marca el centro de la línea con la mayor precisión posible. Haz clic o toca una vez en ese punto. Usa la misma mano y la misma forma de responder en todas las líneas. Lo que cuenta es tu estimación; no hace falta ir especialmente rápido.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "Antes de cada línea, presiona “Listo” y suelta; la línea aparece un momento después y se queda en pantalla como máximo 10 segundos. Solo cuenta tu primer clic o toque sobre la línea, y no se puede corregir. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Marca el centro de la línea con la mayor precisión posible. Toca o haz clic en ese punto; aparece una marca. Puedes arrastrarla o volver a tocar para moverla. Después elige “Confirmar”. Usa la misma mano y la misma forma de responder en todas las líneas. Lo que cuenta es tu estimación; no hace falta ir especialmente rápido.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "Antes de cada línea, presiona “Listo” y suelta; la línea aparece un momento después y se queda en pantalla hasta tu primer toque o clic, como máximo 10 segundos. Después tienes hasta 20 segundos para confirmar. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "4 practice lines, then 24 lines": "4 líneas de práctica y después 24 líneas"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Para esta tarea necesitas poder hacer clic (también con un panel táctil) o tocar la pantalla con el dedo o con un lápiz táctil.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "Antes de cada línea, presiona “Listo” y suelta; la línea aparece un momento después. Marca su centro con un clic o un toque. Primero 4 líneas de práctica y después 24 líneas.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "Antes de cada línea, presiona “Listo” y suelta; la línea aparece un momento después. Toca o haz clic en su centro. Aparece una marca; puedes moverla y después elegir “Confirmar”. Primero 4 líneas de práctica y después 24 líneas.",
        "Start practice": "Empezar la práctica",
        "Skip task": "Omitir la tarea",
        // the status line
        "Practice ": "Práctica ",
        " of 4": " de 4",
        "Line ": "Línea ",
        " of 24": " de 24",
        "Marking recorded": "Marca guardada",
        "No marking recorded": "Ninguna marca guardada",
        "Click or tap directly on the line": "Haz clic o toca justo sobre la línea",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "Desplázate o reduce el zoom hasta ver todo el recuadro gris y luego vuelve a presionar “Listo”.",
        // the field and its button (also the preview on the instructions page)
        "Task field": "Zona de la tarea",
        "Ready": "Listo",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "Toca la línea, mueve la marca si hace falta y luego confirma.",
        "Confirm": "Confirmar",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "Ahora vienen 24 líneas, sin aviso sobre la precisión.",
        "Start": "Empezar",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque ha cambiado el tamaño de la ventana, el zoom o la orientación mientras se mostraba una línea. Esta línea no cuenta. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque ha cambiado el tamaño de la ventana, el zoom o la orientación. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano mientras se mostraba una línea. Esta línea no cuenta. Continúa cuando quieras.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página ha pasado a segundo plano. Continúa cuando quieras.",
        "Continue": "Continuar",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "Bisección de líneas: punto medio y sesgo lateral",
        "You skipped the task. Your participation is counted.": "Has omitido la tarea. Se ha registrado tu participación.",
        "Your mean deviation from the true middle:": "Tu desviación media respecto al centro real:",
        "% of the line length": "% de la longitud de la línea",
        "(a leftward deviation in this round).": "(una desviación hacia la izquierda en esta ronda).",
        "(a rightward deviation in this round).": "(una desviación hacia la derecha en esta ronda).",
        "(no lateral deviation in this round).": "(sin desviación lateral en esta ronda).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "Esto describe solo esta ronda. No indica heminegligencia (desatender un lado del espacio) ni ninguna otra característica neuropsicológica.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "No hay resultado completo para esta ronda: para cada combinación de longitud y posición de la línea se necesitan al menos 3 de 4 marcas válidas, y al menos una de ellas con “Listo” a la izquierda y otra con “Listo” a la derecha.",
        "Signed deviation": "Desviación con signo",
        "of the line length; minus = left": "de la longitud de la línea; menos = izquierda",
        "Absolute inaccuracy": "Imprecisión absoluta",
        "of the line length, without direction": "de la longitud de la línea, sin dirección",
        "120 px lines": "Líneas de 120 px",
        "180 px lines": "Líneas de 180 px",
        "240 px lines": "Líneas de 240 px",
        "signed deviation": "desviación con signo",
        "Valid markings:": "Marcas válidas:",
        "of 24; no marking within 10 s:": "de 24; sin marca en 10 s:",
        "; technically interrupted:": "; interrumpidas por motivos técnicos:",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "Los porcentajes se refieren a la longitud de cada línea en tu pantalla; los píxeles de la pantalla no son centímetros."
    })
} satisfies TaskRuntimeCopyEntry
