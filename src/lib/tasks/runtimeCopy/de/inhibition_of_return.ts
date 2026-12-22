import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "Inhibition of Return",
        "▲ Up": "▲ Oben",
        "▼ Down": "▼ Unten",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "Du siehst drei Kästen auf dem Bildschirm. Richte deinen Blick auf den mittleren Kasten.",
        "One of the outer boxes will briefly flash (the cue). ": "Einer der äußeren Kästen blinkt kurz auf (der Cue). ",
        "Ignore the flash": "Ignoriere das Blinken",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "Kurz nach dem Blinken erscheint im linken oder rechten Kasten ein Dreieck (das Ziel), das nach oben oder unten zeigt.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "Reagiere so schnell wie möglich auf die Richtung des Dreiecks; in welchem Kasten es erscheint, spielt keine Rolle."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "Antworte auf die Richtung des Dreiecks; das Blinken und der Kasten spielen keine Rolle."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "Inhibition of Return (IOR)",
        "Time relative difference (Cued vs Uncued)": "RT-Differenz (Cued vs. Uncued)",
        "Cued RT - Uncued RT": "Cued-RT - Uncued-RT",
        "Uncued RT": "Uncued-RT",
        "Cued RT": "Cued-RT",
        "(Slower)": "(langsamer)"
    })
} satisfies TaskRuntimeCopyEntry
