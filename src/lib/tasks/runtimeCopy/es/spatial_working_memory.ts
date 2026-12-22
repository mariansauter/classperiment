import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "Memoria de trabajo espacial",
        "You will see a grid of squares on the screen.": "Verás una cuadrícula de cuadrados en la pantalla.",
        "On each trial, a sequence of squares will flash one by one.": "En cada ensayo se ilumina una serie de cuadrados, uno tras otro.",
        "Your task is to memorize the sequence and then ": "Tienes que memorizar la serie y después ",
        "tap the squares in the exact same order": "tocar los cuadrados exactamente en el mismo orden",
        "Wait until the GO signal before you start clicking.": "Espera a que aparezca “¡YA!” antes de empezar a hacer clic.",
        "Wait until the GO signal before you start tapping.": "Espera a que aparezca “¡YA!” antes de empezar a tocar.",
        "The sequences will range from 3 to 7 items long.": "Las series tienen entre 3 y 7 cuadrados.",
        "Response Input": "Cómo responder",
        "Use your ": "Haz ",
        "mouse or touchscreen": "clic o toca la pantalla",
        " to tap the squares.": " para marcar los cuadrados.",
        "Tap the squares directly on the screen.": "Toca los cuadrados directamente en la pantalla.",
        "You can also use the arrow keys and Enter to select squares.": "También puedes elegir los cuadrados con las flechas del teclado y Enter."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "¡YA!",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "Marca los cuadrados en el mismo orden en que se iluminaron."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "Fila ",
        ", column ": ", columna "
    }),
    summary: section({
        "Memory Span Threshold": "Amplitud de memoria (umbral)",
        "Average highest sequence length recalled successfully": "Promedio de la serie más larga recordada correctamente",
        "Items Capacity": "Capacidad (elementos)"
    })
} satisfies TaskRuntimeCopyEntry
