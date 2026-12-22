import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "Memoria di lavoro spaziale",
        "You will see a grid of squares on the screen.": "Sullo schermo vedrai una griglia di quadrati.",
        "On each trial, a sequence of squares will flash one by one.": "In ogni prova alcuni quadrati si illuminano uno dopo l’altro.",
        "Your task is to memorize the sequence and then ": "Memorizza la sequenza e poi ",
        "tap the squares in the exact same order": "tocca i quadrati esattamente nello stesso ordine",
        "Wait until the GO signal before you start clicking.": "Aspetta il segnale VIA prima di iniziare a selezionare i quadrati.",
        "Wait until the GO signal before you start tapping.": "Aspetta il segnale VIA prima di iniziare a toccare i quadrati.",
        "The sequences will range from 3 to 7 items long.": "Le sequenze vanno da 3 a 7 quadrati.",
        "Response Input": "Come rispondere",
        "Use your ": "Usa il ",
        "mouse or touchscreen": "mouse o il touchscreen",
        " to tap the squares.": " per selezionare i quadrati.",
        "Tap the squares directly on the screen.": "Tocca i quadrati direttamente sullo schermo.",
        "You can also use the arrow keys and Enter to select squares.": "Puoi anche selezionare i quadrati con i tasti freccia e Invio."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "VIA!",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "Seleziona i quadrati nello stesso ordine in cui si sono illuminati."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "Riga ",
        ", column ": ", colonna "
    }),
    summary: section({
        "Memory Span Threshold": "Span di memoria (soglia)",
        "Average highest sequence length recalled successfully": "Lunghezza massima ricordata correttamente, in media",
        "Items Capacity": "Capacità (elementi)"
    })
} satisfies TaskRuntimeCopyEntry
