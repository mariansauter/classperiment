import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "Buchstabensuche",
        "Each screen shows one T among several Ls. The T lies on its side.": "Jedes Bild zeigt ein T zwischen mehreren Ls. Das T liegt auf der Seite.",
        "Find the T and decide which way its stem points.": "Finde das T und entscheide, in welche Richtung sein Stiel zeigt.",
        "Stem points left": "Stiel zeigt nach links",
        "Press F": "Drücke F",
        "Tap the left button": "Tippe auf die linke Taste",
        "Stem points right": "Stiel zeigt nach rechts",
        "Press J": "Drücke J",
        "Tap the right button": "Tippe auf die rechte Taste",
        "Answer as quickly as you can without making mistakes.": "Antworte so schnell du kannst, ohne Fehler zu machen.",
        "A short message appears after a wrong or late answer.": "Nach einer falschen oder zu späten Antwort erscheint kurz ein Hinweis.",
        "Look at the cross in the middle before each screen.": "Schau vor jedem Bild auf das Kreuz in der Mitte.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "Lege die Daumen auf die äußere Hälfte der beiden Tasten und halte dein Handy bis zum Ende gleich.",
        "Keep your fingers on F and J.": "Lass deine Finger auf F und J.",
        "There are no breaks.": "Es gibt keine Pausen."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "Zu langsam",
        "One last question": "Eine letzte Frage",
        "In which quarter did the T appear most often?": "In welchem Viertel ist das T am häufigsten erschienen?",
        "Choose that quarter. If you are not sure, guess.": "Wähle dieses Viertel. Wenn du unsicher bist, rate.",
        "How sure are you?": "Wie sicher bist du dir?",
        "I guessed": "Ich habe geraten",
        "I had a feeling": "Ich hatte ein Gefühl",
        "I am fairly sure": "Ich bin mir ziemlich sicher",
        "Top left quarter": "Viertel oben links",
        "Top right quarter": "Viertel oben rechts",
        "Bottom left quarter": "Viertel unten links",
        "Bottom right quarter": "Viertel unten rechts",
        "Stem left": "Stiel links",
        "Stem right": "Stiel rechts"
    }),
    summary: section({
        "Your Advantage, Part 1": "Dein Vorteil, Teil 1",
        "Other quarters minus your frequent quarter": "Andere Viertel minus dein häufiges Viertel",
        "Frequent Quarter": "Häufiges Viertel",
        "Other Quarters": "Andere Viertel",
        "Part 1": "Teil 1",
        "Advantage, Part 2": "Vorteil, Teil 2",
        "All quarters equally often": "Alle Viertel gleich oft",
        "Your Frequent Quarter": "Dein häufiges Viertel",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "Deine Antwort: ",
        "No answer": "Keine Antwort",
        "Top left": "Oben links",
        "Top right": "Oben rechts",
        "Bottom left": "Unten links",
        "Bottom right": "Unten rechts",
        "Too many errors for a reliable effect": "Zu viele Fehler für einen verlässlichen Effekt"
    })
} satisfies TaskRuntimeCopyEntry
