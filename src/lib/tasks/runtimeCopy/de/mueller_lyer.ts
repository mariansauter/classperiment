import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "Mueller-Lyer-Illusion",
        "You will see two horizontal lines with different arrowhead patterns.": "Du siehst zwei horizontale Linien mit unterschiedlichen Pfeilspitzenmustern.",
        "Your task is to decide which ": "Deine Aufgabe ist es zu entscheiden, welche ",
        "central line looks longer": "mittlere Linie länger aussieht",
        ", even when they are physically similar.": ", auch wenn sie physisch ähnlich lang sind."
    }),
    runner: section({
        "Left": "Links",
        "Right": "Rechts"
    }),
    summary: section({
        "Illusion Strength": "Illusionsstärke",
        "Chose the wings-out line as longer when both were equal": "Linie mit Außenpfeilen bei gleicher Länge als länger gewählt",
        "Illusion vs. Reality": "Illusion vs. Realität",
        "Chose wings-out even when the wings-in line was truly longer": "Außenpfeil-Linie gewählt, obwohl die Innenpfeil-Linie tatsächlich länger war"
    })
} satisfies TaskRuntimeCopyEntry
