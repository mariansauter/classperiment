import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Target Circle": "cercle cible",
        "Signal Detection Task": "Tâche de détection du signal",
        "You will see a square patch of visual static or noise, like an untuned television.": "Vous allez voir un carré de bruit visuel, comme la neige d’un téléviseur mal réglé.",
        "On some trials, a very faint ": "Dans certains essais, un ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " très pâle est caché au centre du bruit. Dans les autres, il n’y a que du bruit.",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "Indiquez si le signal cible était PRÉSENT ou ABSENT.",
        "Example: the target at high visibility.": "Exemple : la cible quand elle est bien visible.",
        "← Noise Only": "← Bruit seul",
        "Signal Present →": "Signal présent →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "Un cercle pâle au centre → Signal, rien que du bruit → Bruit."
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "Sensibilité (d′)",
            "Criterion (c)": "Critère (c)"
        },
        {
            "Hit Rate: ": "Détections : ",
            "FA Rate: ": "Fausses alarmes : "
        }
    )
} satisfies TaskRuntimeCopyEntry
