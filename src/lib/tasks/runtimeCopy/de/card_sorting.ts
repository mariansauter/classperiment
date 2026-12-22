import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "Karten-Sortieren",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "Vier Schlüsselkarten liegen in einer Reihe. Darunter erscheint jeweils eine neue Karte.",
        "Put each new card on the key card where you think it belongs.": "Lege jede neue Karte auf die Schlüsselkarte, zu der sie deiner Meinung nach gehört.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "Wir können dir nicht sagen, wie die Karten zuzuordnen sind. Nach jeder Karte siehst du nur, ob es richtig oder falsch war. Nutze das, um möglichst viele Karten richtig zuzuordnen.",
        "Tap the key card.": "Tippe auf die Schlüsselkarte.",
        "Click the key card or press 1–4.": "Klicke auf die Schlüsselkarte oder drücke 1–4.",
        "Take your time: only correct sorting counts, not speed.": "Lass dir Zeit: Es zählt nur richtiges Zuordnen, nicht das Tempo.",
        "If you do not answer for ": "Wenn du ",
        " seconds, the next card appears.": " Sekunden lang nicht antwortest, erscheint die nächste Karte.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "In der Übungsrunde gleicht jede Karte genau einer Schlüsselkarte. Lege sie auf ihren Zwilling.",
        "At most ": "Höchstens ",
        " cards. The task ends on its own.": " Karten. Die Aufgabe endet von selbst."
    }),
    runner: section(
        {
            "Key cards": "Schlüsselkarten",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "Richtig",
            "Wrong": "Falsch",
            "No response": "Keine Antwort"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "Schlüsselkarte ",
            "Card to sort: ": "Zu sortierende Karte: ",
            "Example: key cards ": "Beispiel: Schlüsselkarten ",
            "; card to sort: ": "; zu sortierende Karte: ",
            // every card: number, colour and shape
            "one red triangle": "ein rotes Dreieck",
            "two red triangles": "zwei rote Dreiecke",
            "three red triangles": "drei rote Dreiecke",
            "four red triangles": "vier rote Dreiecke",
            "one green triangle": "ein grünes Dreieck",
            "two green triangles": "zwei grüne Dreiecke",
            "three green triangles": "drei grüne Dreiecke",
            "four green triangles": "vier grüne Dreiecke",
            "one yellow triangle": "ein gelbes Dreieck",
            "two yellow triangles": "zwei gelbe Dreiecke",
            "three yellow triangles": "drei gelbe Dreiecke",
            "four yellow triangles": "vier gelbe Dreiecke",
            "one blue triangle": "ein blaues Dreieck",
            "two blue triangles": "zwei blaue Dreiecke",
            "three blue triangles": "drei blaue Dreiecke",
            "four blue triangles": "vier blaue Dreiecke",
            "one red star": "ein roter Stern",
            "two red stars": "zwei rote Sterne",
            "three red stars": "drei rote Sterne",
            "four red stars": "vier rote Sterne",
            "one green star": "ein grüner Stern",
            "two green stars": "zwei grüne Sterne",
            "three green stars": "drei grüne Sterne",
            "four green stars": "vier grüne Sterne",
            "one yellow star": "ein gelber Stern",
            "two yellow stars": "zwei gelbe Sterne",
            "three yellow stars": "drei gelbe Sterne",
            "four yellow stars": "vier gelbe Sterne",
            "one blue star": "ein blauer Stern",
            "two blue stars": "zwei blaue Sterne",
            "three blue stars": "drei blaue Sterne",
            "four blue stars": "vier blaue Sterne",
            "one red cross": "ein rotes Kreuz",
            "two red crosses": "zwei rote Kreuze",
            "three red crosses": "drei rote Kreuze",
            "four red crosses": "vier rote Kreuze",
            "one green cross": "ein grünes Kreuz",
            "two green crosses": "zwei grüne Kreuze",
            "three green crosses": "drei grüne Kreuze",
            "four green crosses": "vier grüne Kreuze",
            "one yellow cross": "ein gelbes Kreuz",
            "two yellow crosses": "zwei gelbe Kreuze",
            "three yellow crosses": "drei gelbe Kreuze",
            "four yellow crosses": "vier gelbe Kreuze",
            "one blue cross": "ein blaues Kreuz",
            "two blue crosses": "zwei blaue Kreuze",
            "three blue crosses": "drei blaue Kreuze",
            "four blue crosses": "vier blaue Kreuze",
            "one red circle": "ein roter Kreis",
            "two red circles": "zwei rote Kreise",
            "three red circles": "drei rote Kreise",
            "four red circles": "vier rote Kreise",
            "one green circle": "ein grüner Kreis",
            "two green circles": "zwei grüne Kreise",
            "three green circles": "drei grüne Kreise",
            "four green circles": "vier grüne Kreise",
            "one yellow circle": "ein gelber Kreis",
            "two yellow circles": "zwei gelbe Kreise",
            "three yellow circles": "drei gelbe Kreise",
            "four yellow circles": "vier gelbe Kreise",
            "one blue circle": "ein blauer Kreis",
            "two blue circles": "zwei blaue Kreise",
            "three blue circles": "drei blaue Kreise",
            "four blue circles": "vier blaue Kreise"
        }
    ),
    summary: section({
        "Total Errors": "Fehler gesamt",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "Keine Antwort: ",
        "Perseverative Errors": "Perseverative Fehler",
        "kept to a wrong rule": "an falscher Regel festgehalten",
        "Categories Completed": "Kategorien abgeschlossen",
        "Cards to 1st Category": "Karten bis zur 1. Kategorie",
        "Lost the Rule": "Regel verloren",
        "error after a correct run": "Fehler nach richtiger Serie",
        "Cards Shown": "Gezeigte Karten",
        "Errors per Category": "Fehler pro Kategorie",
        "Color": "Farbe",
        "Shape": "Form",
        "Number": "Anzahl",
        "Completed categories only.": "Nur abgeschlossene Kategorien.",
        // results of version 1.0
        "Perseverative": "Perseverativ"
    })
} satisfies TaskRuntimeCopyEntry
