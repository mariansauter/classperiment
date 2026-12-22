import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "Mémoire de travail spatiale",
        "You will see a grid of squares on the screen.": "Vous allez voir une grille de carrés à l’écran.",
        "On each trial, a sequence of squares will flash one by one.": "À chaque essai, une série de carrés s’allume, un carré après l’autre.",
        "Your task is to memorize the sequence and then ": "Mémorisez la série, puis ",
        "tap the squares in the exact same order": "appuyez sur les carrés exactement dans le même ordre",
        "Wait until the GO signal before you start clicking.": "Attendez le signal GO avant de répondre.",
        "Wait until the GO signal before you start tapping.": "Attendez le signal GO avant de répondre.",
        "The sequences will range from 3 to 7 items long.": "Les séries comptent de 3 à 7 carrés.",
        "Response Input": "Réponse",
        "Use your ": "Utilisez la ",
        "mouse or touchscreen": "souris ou l’écran tactile",
        " to tap the squares.": " pour sélectionner les carrés.",
        "Tap the squares directly on the screen.": "Appuyez directement sur les carrés à l’écran.",
        "You can also use the arrow keys and Enter to select squares.": "Vous pouvez aussi sélectionner les carrés avec les flèches du clavier et la touche Entrée."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "GO !",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "Sélectionnez les carrés dans l’ordre où ils se sont allumés."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "Ligne ",
        ", column ": ", colonne "
    }),
    summary: section({
        "Memory Span Threshold": "Empan mnésique (seuil)",
        "Average highest sequence length recalled successfully": "Moyenne de la plus longue série restituée correctement",
        "Items Capacity": "Capacité (carrés)"
    })
} satisfies TaskRuntimeCopyEntry
