import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "Mentale Rotation (Buchstaben)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "Du siehst einen Buchstaben (z. B. R, F, G), der in verschiedenen Winkeln gedreht sein kann.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "Deine Aufgabe ist es, den Buchstaben gedanklich wieder aufzurichten und zu entscheiden, ob es ein ",
        " letter or a backward ": " Buchstabe oder ein rückwärts gespiegelter ",
        " letter.": " Buchstabe ist.",
        "Respond as accurately as you can, and quickly.": "Antworte so richtig wie möglich und dabei zügig.",
        "Mirror": "Spiegelbild"
    }),
    runner: section({
        "Normal": "Normal",
        "Mirror": "Spiegelbild"
    }),
    summary: section({
        "Rotation Slope": "Rotationssteigung",
        "Increase in RT per degree of rotation": "RT-Anstieg pro Grad Rotation",
        "ms/deg": "ms/Grad",
        "RT by Angle (ms)": "RT nach Winkel (ms)",
        "Errors by Angle (%)": "Fehler nach Winkel (%)"
    })
} satisfies TaskRuntimeCopyEntry
