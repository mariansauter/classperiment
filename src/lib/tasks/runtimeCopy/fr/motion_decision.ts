import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "Tâche de décision perceptive",
        "You will see a cloud of moving dots.": "Vous allez voir un nuage de points en mouvement.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "Certains points bougent au hasard, mais une partie d’entre eux se déplacent ",
        "together": "ensemble",
        " either to the LEFT or to the RIGHT.": " vers la GAUCHE ou vers la DROITE.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "Indiquez le plus vite possible, en évitant les erreurs, dans quelle direction va le mouvement d’ensemble.",
        "Sometimes it will be very obvious.": "Parfois, la direction saute aux yeux.",
        "Other times it will be very difficult to tell. Trust your gut.": "D’autres fois, elle est très difficile à voir. Fiez-vous alors à votre intuition.",
        "← Left": "← Gauche",
        "Right →": "Droite →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "Indiquez la direction dans laquelle les points se déplacent ensemble, à gauche ou à droite."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "Précision / unité de cohérence",
        "Psychometric Slope (% Accuracy / % Coherence)": "Pente psychométrique (% de précision / % de cohérence)",
        "5% Coherence": "Cohérence 5 %",
        "15% Coherence": "Cohérence 15 %",
        "30% Coherence": "Cohérence 30 %"
    })
} satisfies TaskRuntimeCopyEntry
