import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "Psychomotorische Vigilanzaufgabe",
        "Keep watching the center of the screen.": "Behalte die Mitte des Bildschirms im Blick.",
        "After an unpredictable delay, a bright target will appear. Press ": "Nach einer unvorhersehbaren Verzögerung erscheint ein heller Reiz. Drücke ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "Nach einer unvorhersehbaren Verzögerung erscheint ein heller Reiz. Tippe so schnell wie möglich auf eine der beiden Seitentasten.",
        " as quickly as you can.": " so schnell wie möglich.",
        "Response Key": "Reaktionstaste",
        "[J] Respond": "[J] Reagieren",
        "Tap either side button": "Tippe auf eine der beiden Seitentasten"
    }),
    runner: section({
        "Stay Ready": "Bereit bleiben",
        "Respond": "Reagieren"
    }),
    summary: section({
        "Lapses": "Aussetzer",
        "RT Variability": "RT-Variabilität",
        "Slow Trials": "Langsame Trials",
        "RT ≥ 500ms": "RT ≥ 500 ms",
        "Short-Wait RT": "RT kurze Wartezeit",
        "Wait < 2.5s": "Wartezeit < 2,5 s",
        "Long-Wait RT": "RT lange Wartezeit",
        "Wait ≥ 2.5s": "Wartezeit ≥ 2,5 s",
        "Wait-Time Effect": "Wartezeit-Effekt",
        "Short − long wait": "Kurze − lange Wartezeit",
        "Vigilance Decrement": "Vigilanzdekrement",
        "RT change per minute": "RT-Änderung pro Minute"
    })
} satisfies TaskRuntimeCopyEntry
