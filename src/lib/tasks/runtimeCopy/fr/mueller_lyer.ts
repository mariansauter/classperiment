import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "Illusion de Müller-Lyer",
        "You will see two horizontal lines with different arrowhead patterns.": "Vous allez voir deux lignes horizontales, terminées par des pointes de flèche différentes.",
        "Your task is to decide which ": "Indiquez quelle ",
        "central line looks longer": "ligne paraît la plus longue",
        ", even when they are physically similar.": ", même si leurs longueurs sont très proches."
    }),
    runner: section({
        "Left": "Gauche",
        "Right": "Droite"
    }),
    summary: section({
        "Illusion Strength": "Force de l’illusion",
        "Chose the wings-out line as longer when both were equal": "Ligne aux pointes vers l’extérieur choisie à longueur égale",
        "Illusion vs. Reality": "Illusion contre réalité",
        "Chose wings-out even when the wings-in line was truly longer": "Ligne aux pointes vers l’extérieur choisie alors que l’autre était plus longue"
    })
} satisfies TaskRuntimeCopyEntry
