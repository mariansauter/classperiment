import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "Tâche de Simon",
        "You will see a colored circle appear on either the left or right side of the screen.": "Un cercle de couleur apparaît à gauche ou à droite de l’écran.",
        "Your task is to respond to the ": "Répondez le plus vite possible, en évitant les erreurs, selon la ",
        "COLOR": "COULEUR",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " du cercle, sans tenir compte de l’endroit où il apparaît.",
        " Blue": " Bleu",
        " Green": " Vert"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "Bleu → gauche, vert → droite, quel que soit l’endroit où apparaît le cercle."
    })
} satisfies TaskRuntimeCopyEntry
