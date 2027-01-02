import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "Téri munkamemória",
        "You will see a grid of squares on the screen.": "A képernyőn egy négyzetekből álló rácsot látsz.",
        "On each trial, a sequence of squares will flash one by one.": "Minden próbában egymás után felvillan néhány négyzet.",
        "Your task is to memorize the sequence and then ": "Jegyezd meg a sorozatot, majd ",
        "tap the squares in the exact same order": "válaszd ki a négyzeteket pontosan ugyanabban a sorrendben",
        "Wait until the GO signal before you start clicking.": "Várd meg a RAJT jelet, csak utána kattints.",
        "Wait until the GO signal before you start tapping.": "Várd meg a RAJT jelet, csak utána koppints.",
        "The sequences will range from 3 to 7 items long.": "Egy sorozat 3–7 elemből áll.",
        "Response Input": "Válaszadás módja",
        "Use your ": "A négyzeteket ",
        "mouse or touchscreen": "egérrel vagy érintőképernyőn",
        " to tap the squares.": " választhatod ki.",
        "Tap the squares directly on the screen.": "Koppints közvetlenül a négyzetekre a képernyőn.",
        "You can also use the arrow keys and Enter to select squares.": "A négyzeteket a nyílbillentyűkkel és az Enter billentyűvel is kiválaszthatod."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "RAJT!",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "Válaszd ki a négyzeteket abban a sorrendben, ahogy felvillantak."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "Sor: ",
        ", column ": ", oszlop: "
    }),
    summary: section({
        "Memory Span Threshold": "Emlékezeti terjedelem",
        "Average highest sequence length recalled successfully": "A helyesen felidézett leghosszabb sorozatok átlagos hossza",
        "Items Capacity": "Megjegyzett elemek száma"
    })
} satisfies TaskRuntimeCopyEntry
