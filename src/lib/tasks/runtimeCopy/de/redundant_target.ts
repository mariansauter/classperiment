import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "Punkt-Reaktionsaufgabe",
        "Keep your eyes on the cross in the center of the screen.": "Schau die ganze Zeit auf das Kreuz in der Mitte des Bildschirms.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "Nach einer kurzen, unterschiedlich langen Wartezeit blitzt links oder rechts ein Punkt auf, oder es blitzen zwei Punkte zugleich auf, einer auf jeder Seite.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Tippe so schnell wie möglich auf eine Seitentaste, sobald du einen Punkt siehst – egal wo und egal wie viele.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Drücke so schnell wie möglich die Taste, sobald du einen Punkt siehst – egal wo und egal wie viele.",
        "Use your dominant hand: always the same thumb on the same side button.": "Nimm deine dominante Hand: immer derselbe Daumen auf derselben Seitentaste.",
        "Use your dominant hand, always with the same finger.": "Nimm deine dominante Hand, immer mit demselben Finger.",
        "Sometimes no dot appears. Then do not respond.": "Manchmal erscheint kein Punkt. Dann reagiere nicht.",
        "Response Key": "Reaktionstaste",
        "[J] or space bar": "[J] oder Leertaste",
        "Tap one side button": "Tippe auf eine Seitentaste"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "Bitte nur drücken, sobald ein oder zwei Punkte erscheinen.",
        "Respond as soon as a dot appears": "Reagiere, sobald ein Punkt erscheint"
    }),
    summary: section({
        "Redundancy Gain": "Redundanzgewinn",
        "One dot minus two dots": "Ein Punkt minus zwei Punkte",
        "One Dot": "Ein Punkt",
        "Two Dots": "Zwei Punkte",
        "Both sides at once": "Beide Seiten zugleich",
        "Left:": "Links:",
        "Right:": "Rechts:",
        "mean": "Mittel",
        "Too many responses without a dot or too many missed dots for a reliable result": "Zu viele Reaktionen ohne Punkt oder zu viele verpasste Punkte für ein verlässliches Ergebnis"
    }, {
        "Missed: ": "Verpasst: ",
        "False alarms: ": "Falschalarme: ",
        "Too early: ": "Zu früh: "
    })
} satisfies TaskRuntimeCopyEntry
