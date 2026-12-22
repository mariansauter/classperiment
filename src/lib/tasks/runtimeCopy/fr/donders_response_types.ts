import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "Types de réaction de Donders",
        "You will complete three short blocks:": "La tâche comporte trois blocs courts :",
        "Simple RT:": "TR simple :",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " appuyez sur J (ou sur la barre d’espace) dès que le cercle bleu apparaît. Les autres touches sont sans effet.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " appuyez sur le bouton de droite (Go) dès que le cercle bleu apparaît. Le bouton de gauche est sans effet.",
        "Go / No-Go:": "Go / No-Go :",
        " press J for the blue circle. Do not press anything for the orange circle.": " appuyez sur J quand le cercle est bleu. Quand il est orange, n’appuyez sur rien.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " appuyez sur le bouton de droite (Go) quand le cercle est bleu. Quand il est orange, n’appuyez sur rien.",
        "Choice RT:": "TR de choix :",
        " press F for a left arrow (<) and J for a right arrow (>).": " appuyez sur F pour une flèche vers la gauche (<) et sur J pour une flèche vers la droite (>).",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " appuyez sur le bouton de gauche pour une flèche vers la gauche (<) et sur celui de droite pour une flèche vers la droite (>).",
        "Each block starts with a short practice round that is not scored.": "Chaque bloc commence par un court entraînement, qui ne compte pas."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "Cercle bleu → Go. Cercle orange → n’appuyez sur rien.",
        "< → left, > → right.": "< → gauche, > → droite."
    }),
    summary: section(
        {
            "Choice: ": "Choix : ",
            "No-Go: ": "No-Go : "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "Coût : "
        }
    )
} satisfies TaskRuntimeCopyEntry
