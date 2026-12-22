import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "Simon-Aufgabe",
        "You will see a colored circle appear on either the left or right side of the screen.": "Auf der linken oder rechten Seite des Bildschirms erscheint ein farbiger Kreis.",
        "Your task is to respond to the ": "Deine Aufgabe ist es, auf die ",
        "COLOR": "FARBE",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " des Kreises so schnell und genau wie möglich zu reagieren und seinen Ort zu ignorieren.",
        " Blue": " Blau",
        " Green": " Grün"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "Blau → links, Grün → rechts, egal wo der Kreis erscheint."
    })
} satisfies TaskRuntimeCopyEntry
