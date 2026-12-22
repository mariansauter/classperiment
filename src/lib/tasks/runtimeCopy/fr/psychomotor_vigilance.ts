import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "Tâche de vigilance psychomotrice",
        "Keep watching the center of the screen.": "Gardez les yeux sur le centre de l’écran.",
        "After an unpredictable delay, a bright target will appear. Press ": "Après un délai imprévisible, un stimulus lumineux apparaît. Appuyez sur ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "Après un délai imprévisible, un stimulus lumineux apparaît. Appuyez le plus vite possible sur l’un des deux boutons latéraux.",
        " as quickly as you can.": " le plus vite possible.",
        "Response Key": "Touche de réponse",
        "[J] Respond": "[J] Répondre",
        "Tap either side button": "Appuyez sur l’un des boutons latéraux"
    }),
    runner: section({
        "Stay Ready": "Restez en alerte",
        "Respond": "Répondre"
    }),
    summary: section({
        "Lapses": "Décrochages",
        "RT Variability": "Variabilité du TR",
        "Slow Trials": "Réponses lentes",
        "RT ≥ 500ms": "TR ≥ 500 ms",
        "Short-Wait RT": "TR attente courte",
        "Wait < 2.5s": "Attente < 2,5 s",
        "Long-Wait RT": "TR attente longue",
        "Wait ≥ 2.5s": "Attente ≥ 2,5 s",
        "Wait-Time Effect": "Effet de l’attente",
        "Short − long wait": "Attente courte − longue",
        "Vigilance Decrement": "Baisse de vigilance",
        "RT change per minute": "Variation du TR par minute"
    })
} satisfies TaskRuntimeCopyEntry
