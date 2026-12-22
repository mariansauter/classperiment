import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "Perzeptuelle Entscheidungsaufgabe",
        "You will see a cloud of moving dots.": "Du siehst eine Wolke aus bewegten Punkten.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "Einige Punkte springen zufällig umher, aber ein Teil bewegt sich ",
        "together": "gemeinsam",
        " either to the LEFT or to the RIGHT.": " entweder nach LINKS oder nach RECHTS.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "Deine Aufgabe ist es, die Hauptrichtung der Bewegung so schnell und genau wie möglich zu bestimmen.",
        "Sometimes it will be very obvious.": "Manchmal ist die Richtung sehr offensichtlich.",
        "Other times it will be very difficult to tell. Trust your gut.": "Manchmal ist sie sehr schwer zu erkennen. Verlass dich dann auf dein Gefühl.",
        "← Left": "← Links",
        "Right →": "Rechts →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "Antworte mit der Richtung, in die sich die Punkte gemeinsam bewegen: links oder rechts."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "Genauigkeit / Kohärenzeinheit",
        "Psychometric Slope (% Accuracy / % Coherence)": "Psychometrische Steigung (% Genauigkeit / % Kohärenz)",
        "5% Coherence": "5 % Kohärenz",
        "15% Coherence": "15 % Kohärenz",
        "30% Coherence": "30 % Kohärenz"
    })
} satisfies TaskRuntimeCopyEntry
