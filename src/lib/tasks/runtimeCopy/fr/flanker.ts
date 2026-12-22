import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "Tâche des flankers d’Eriksen",
        "You will see a row of 5 arrows on the screen.": "Vous allez voir une rangée de 5 flèches à l’écran.",
        "Your task is to identify the direction of the ": "Indiquez le plus vite possible, en évitant les erreurs, la direction de la ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": " sans tenir compte des flèches de chaque côté.",
        "CENTER arrow": "flèche du MILIEU",
        "← Left": "← Gauche",
        "Right →": "Droite →"
    }),
    runner: section({
        "← Left": "← Gauche",
        "Right →": "Droite →"
    })
} satisfies TaskRuntimeCopyEntry
