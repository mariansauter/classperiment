import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "Visuelle Suchaufgabe",
            "You will see two boxes side-by-side filled with colored shapes.": "Du siehst zwei nebeneinanderliegende Felder mit farbigen Formen.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "Finde den ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "Genau EINES der beiden Felder enthält einen blauen Kreis. Finde ihn so schnell wie möglich, ohne Fehler zu machen.",
            "Blue Circle": "blauen Kreis",
            "The task starts with a short practice block of 6 trials.": "Die Aufgabe beginnt mit einem kurzen Übungsblock von 6 Durchgängen."
        },
        {
            "Target is on Left": "Ziel ist links",
            "Target is on Right": "Ziel ist rechts",
            "(+6 practice)": "(+6 Übungsdurchgänge)"
        }
    ),
    runner: section({
        "Target is on Left": "Ziel ist links",
        "Target is on Right": "Ziel ist rechts"
    }),
    summary: section({
        "Feature Slope": "Merkmalssteigung",
        "Conj. Slope": "Konj.-Steigung",
        "Gap Effect": "Gap-Effekt",
        "ms/item": "ms/Item"
    })
} satisfies TaskRuntimeCopyEntry
