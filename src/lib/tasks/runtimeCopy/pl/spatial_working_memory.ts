import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "Przestrzenna pamięć robocza",
        "You will see a grid of squares on the screen.": "Na ekranie widać siatkę kwadratów.",
        "On each trial, a sequence of squares will flash one by one.": "W każdej próbie kwadraty rozświetlają się jeden po drugim i tworzą sekwencję.",
        "Your task is to memorize the sequence and then ": "Zapamiętaj tę sekwencję, a potem ",
        "tap the squares in the exact same order": "naciśnij kwadraty dokładnie w tej samej kolejności",
        "Wait until the GO signal before you start clicking.": "Zacznij naciskać dopiero po sygnale START.",
        "Wait until the GO signal before you start tapping.": "Zacznij naciskać dopiero po sygnale START.",
        "The sequences will range from 3 to 7 items long.": "Sekwencje mają od 3 do 7 elementów.",
        "Response Input": "Sposób odpowiadania",
        "Use your ": "Używaj ",
        "mouse or touchscreen": "myszy lub ekranu dotykowego",
        " to tap the squares.": " do naciskania kwadratów.",
        "Tap the squares directly on the screen.": "Naciskaj kwadraty bezpośrednio na ekranie.",
        "You can also use the arrow keys and Enter to select squares.": "Kwadraty można też wybierać klawiszami strzałek i klawiszem Enter."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "START!",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "Wybierz kwadraty w tej samej kolejności, w jakiej się rozświetlały."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "Wiersz ",
        ", column ": ", kolumna "
    }),
    summary: section({
        "Memory Span Threshold": "Zakres pamięci (próg)",
        "Average highest sequence length recalled successfully": "Średnia długość najdłuższych poprawnie odtworzonych sekwencji",
        "Items Capacity": "Liczba elementów"
    })
} satisfies TaskRuntimeCopyEntry
