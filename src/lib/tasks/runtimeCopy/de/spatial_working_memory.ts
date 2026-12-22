import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "Räumliches Arbeitsgedächtnis",
        "You will see a grid of squares on the screen.": "Du siehst ein Raster aus Quadraten auf dem Bildschirm.",
        "On each trial, a sequence of squares will flash one by one.": "In jedem Durchgang blinkt eine Folge von Quadraten nacheinander auf.",
        "Your task is to memorize the sequence and then ": "Deine Aufgabe ist es, dir die Sequenz zu merken und dann ",
        "tap the squares in the exact same order": "die Quadrate in genau derselben Reihenfolge anzutippen",
        "Wait until the GO signal before you start clicking.": "Warte mit dem Antippen bis zum GO-Signal.",
        "Wait until the GO signal before you start tapping.": "Warte mit dem Antippen bis zum GO-Signal.",
        "The sequences will range from 3 to 7 items long.": "Die Sequenzen haben eine Länge von 3 bis 7 Elementen.",
        "Response Input": "Antworteingabe",
        "Use your ": "Nutze ",
        "mouse or touchscreen": "Maus oder Touchscreen",
        " to tap the squares.": ", um die Quadrate anzutippen.",
        "Tap the squares directly on the screen.": "Tippe die Quadrate direkt auf dem Bildschirm an.",
        "You can also use the arrow keys and Enter to select squares.": "Du kannst die Quadrate auch mit den Pfeiltasten und Enter auswählen."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "GO!",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "Wähle die Quadrate in derselben Reihenfolge, in der sie aufgeblinkt sind."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "Zeile ",
        ", column ": ", Spalte "
    }),
    summary: section({
        "Memory Span Threshold": "Gedächtnisspanne (Schwelle)",
        "Average highest sequence length recalled successfully": "Durchschnittlich höchste korrekt erinnerte Sequenzlänge",
        "Items Capacity": "Kapazität (Elemente)"
    })
} satisfies TaskRuntimeCopyEntry
