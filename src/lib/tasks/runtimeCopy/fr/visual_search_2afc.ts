import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "Tâche de recherche visuelle",
            "You will see two boxes side-by-side filled with colored shapes.": "Vous allez voir deux cadres côte à côte, remplis de formes de couleur.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "Cherchez le ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "Un SEUL des deux cadres contient un cercle bleu. Trouvez-le le plus vite possible, en évitant les erreurs.",
            "Blue Circle": "cercle bleu",
            "The task starts with a short practice block of 6 trials.": "Vous commencez par un court bloc d’entraînement de 6 essais."
        },
        {
            "Target is on Left": "Cible à gauche",
            "Target is on Right": "Cible à droite",
            "(+6 practice)": "(+6 essais d’entraînement)"
        }
    ),
    runner: section({
        "Target is on Left": "Cible à gauche",
        "Target is on Right": "Cible à droite"
    }),
    summary: section({
        "Feature Slope": "Pente (trait)",
        "Conj. Slope": "Pente (conj.)",
        "Gap Effect": "Écart des pentes",
        "ms/item": "ms/item"
    })
} satisfies TaskRuntimeCopyEntry
