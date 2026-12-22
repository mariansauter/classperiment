import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "Posner-Cueing-Aufgabe",
        "Keep your eyes on the center cross ": "Richte deinen Blick auf das mittlere Fixationskreuz ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "Auf dem Bildschirm erscheinen zwei Kästen. Bevor das Ziel erscheint, siehst du einen kurzen Hinweisreiz (Cue).",
        "Sometimes the left or right box will flash.": "Manchmal blinkt der linke oder rechte Kasten.",
        "Sometimes both boxes will flash at the same time.": "Manchmal blinken beide Kästen gleichzeitig.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "Kurz darauf erscheint in einem der Kästen ein Dreieck (das Ziel), das nach oben oder unten zeigt. Drücke die Taste für seine Richtung; in welchem Kasten es erscheint, spielt keine Rolle.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "Kurz darauf erscheint in einem der Kästen ein Dreieck (das Ziel), das nach oben oder unten zeigt. Tippe auf die Taste für seine Richtung; in welchem Kasten es erscheint, spielt keine Rolle.",
        "▲ Up": "▲ Oben",
        "▼ Down": "▼ Unten",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule is the
        // owner's sentence at 75 %, "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "Lass deinen Blick die ganze Zeit in der Mitte des Bildschirms, auch während der Pfeil zu sehen ist.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "Auf dem Bildschirm erscheinen zwei Kästen. Bevor das Ziel erscheint, wird das Kreuz in der Mitte zu einem Pfeil, der auf den linken oder den rechten Kasten zeigt.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "Der Pfeil zeigt in 3 von 4 Fällen auf den Kasten, in dem das Dreieck erscheint.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "Der Pfeil zeigt nur in der Hälfte der Fälle auf den Kasten mit dem Dreieck; er hilft also nicht, den Kasten vorherzusagen.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "In etwa ",
        " % of the trials, the arrow points to the box in which the triangle appears.": " % der Fälle zeigt der Pfeil auf den Kasten, in dem das Dreieck erscheint."
    }),
    summary: section({
        "Invalid - Valid": "Invalide - Valide",
        "Valid RT": "Valide RT",
        "Invalid RT": "Invalide RT",
        "Neutral RT": "Neutrale RT"
    })
} satisfies TaskRuntimeCopyEntry
