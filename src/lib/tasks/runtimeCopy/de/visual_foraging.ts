import { section, type TaskRuntimeCopyEntry } from "../types"

// Drafted German texts in the du-form (for the owner's review). "press" is
// a tap or a click: German names the wrong shape instead ("eine andere Form
// erwischen"), so the sentences fit a phone and a mouse alike.
const LOOKS = {
    "blue disks": "blaue Kreise",
    "yellow disks": "gelbe Kreise",
    "light blue disks": "hellblaue Kreise",
    "orange disks": "orange Kreise",
    "blue squares": "blaue Quadrate",
    "yellow squares": "gelbe Quadrate"
}

export default {
    instructions: section({
        "Collect the Targets": "Ziele einsammeln",
        "You see a black field with coloured shapes. Some of them are targets: tap or click every target as quickly as you can. A target disappears when you press it, and the field ends when no target is left.": "Du siehst ein schwarzes Feld mit farbigen Formen. Einige davon sind Ziele: Tippe oder klicke alle Ziele so schnell wie möglich an. Ein Ziel verschwindet dabei, und das Feld endet, sobald kein Ziel mehr übrig ist.",
        "Be careful: a press on a shape that is not a target ends the field at once. The task has two parts; before each part a screen shows you which shapes are the targets.": "Pass auf: Erwischst du eine Form, die kein Ziel ist, endet das Feld sofort. Die Aufgabe hat zwei Teile; vor jedem Teil zeigt dir ein Bildschirm, welche Formen die Ziele sind.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        // "2 parts, each with 1 practice field and 4 fields"
        "2 parts, each with 1 practice field and ": "2 Teile mit je 1 Übungsfeld und ",
        " fields": " Feldern"
    }),
    runner: section({
        // the preview and the field
        "Field of coloured shapes": "Feld mit farbigen Formen",
        // the start screen: "… then 4 fields with 60 shapes each follow. …"
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Für diese Aufgabe brauchst du eine Maus, ein Touchpad, einen Stift oder einen Touchscreen.",
        "The task has two parts. Each part starts with a practice field with 20 shapes, then ": "Die Aufgabe hat zwei Teile. Jeder Teil beginnt mit einem Übungsfeld mit 20 Formen, danach folgen ",
        " fields with 60 shapes each follow. Collect every target as quickly as you can; a press on any other shape ends the field.": " Felder mit je 60 Formen. Sammle alle Ziele so schnell wie möglich ein; erwischst du eine andere Form, endet das Feld.",
        "The whole field must be visible. Enlarge the window or turn your device.": "Das ganze Feld muss sichtbar sein. Vergrößere das Fenster oder drehe dein Gerät.",
        "Start": "Starten",
        "Skip task": "Aufgabe überspringen",
        // the screen before a part
        "Part 1 of 2": "Teil 1 von 2",
        "Part 2 of 2: the targets change": "Teil 2 von 2: Die Ziele ändern sich",
        "Collect these:": "Diese einsammeln:",
        "Leave these:": "Diese liegen lassen:",
        ...LOOKS,
        "Tap or click every target as quickly as you can. A target disappears when you press it. A press on any other shape ends the field.": "Tippe oder klicke alle Ziele so schnell wie möglich an. Ein Ziel verschwindet dabei. Erwischst du eine andere Form, endet das Feld.",
        "First a practice field with 20 shapes.": "Zuerst ein Übungsfeld mit 20 Formen.",
        "Start practice": "Übung starten",
        "Practise again": "Noch einmal üben",
        // after the practice: "Now 4 fields with 60 shapes each follow. …"
        "Practice done.": "Übung geschafft.",
        "That was not a target, so the practice field ended. Look at the targets again and practise once more.": "Das war kein Ziel, deshalb ist das Übungsfeld zu Ende. Sieh dir die Ziele noch einmal an und übe ein weiteres Mal.",
        "That was not a target, so the practice field ended. Look at the targets again before you go on.": "Das war kein Ziel, deshalb ist das Übungsfeld zu Ende. Sieh dir die Ziele noch einmal an, bevor es weitergeht.",
        "The time for the practice field is up.": "Die Zeit für das Übungsfeld ist abgelaufen.",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on.": "Das Übungsfeld wurde technisch unterbrochen (Seite im Hintergrund oder Fenster, Zoom bzw. Ausrichtung geändert). Die Aufgabe geht weiter.",
        "Now ": "Jetzt folgen ",
        " fields with 60 shapes each follow. A press on a shape that is not a target ends the field.": " Felder mit je 60 Formen. Erwischst du eine Form, die kein Ziel ist, endet das Feld.",
        // between the fields: "Field 2 of 4"
        "That was not a target, so the field ended. A new field replaces it.": "Das war kein Ziel, deshalb ist das Feld zu Ende. Ein neues Feld ersetzt es.",
        "That was not a target, so the field ended.": "Das war kein Ziel, deshalb ist das Feld zu Ende.",
        "The time for this field is up.": "Die Zeit für dieses Feld ist abgelaufen.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "Dieses Feld wurde technisch unterbrochen (Seite im Hintergrund oder Fenster, Zoom bzw. Ausrichtung geändert). Es wird nicht ersetzt.",
        "Field ": "Feld ",
        " of ": " von ",
        "Next field": "Nächstes Feld",
        "Practice": "Übung",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Visual foraging": "Visuelles Foraging",
        "You skipped the task. Your participation is counted.": "Du hast die Aufgabe übersprungen. Deine Teilnahme wird gezählt.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Dieser Durchgang folgt auf einen früheren Start auf diesem Gerät. Er wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        // "Your runs per field: 14.3 with targets by colour and 2.5 with targets by colour and shape."
        "Your runs per field:": "Deine Läufe pro Feld:",
        "with targets by colour and": "bei Zielen nach Farbe und",
        "with targets by colour and shape.": "bei Zielen nach Farbe und Form.",
        "The two parts can be compared only with at least 2 complete fields in each part.": "Die beiden Teile lassen sich nur vergleichen, wenn in jedem Teil mindestens 2 Felder vollständig sind.",
        "A run is a series of presses on the same kind of target. A field with 30 targets has between 2 and 30 runs; taking the two kinds in a random order gives about 16.": "Ein Lauf ist eine Folge von Zielen derselben Sorte hintereinander. Ein Feld mit 30 Zielen hat zwischen 2 und 30 Läufe; nimmt man die beiden Sorten in zufälliger Reihenfolge, sind es etwa 16.",
        "Targets by colour": "Ziele nach Farbe",
        "Targets by colour and shape": "Ziele nach Farbe und Form",
        "This part was not reached.": "Dieser Teil wurde nicht erreicht.",
        ...LOOKS,
        "Runs per field": "Läufe pro Feld",
        "mean of the complete fields": "Mittel der vollständigen Felder",
        "Time per field": "Zeit pro Feld",
        "Way per field": "Weg pro Feld",
        "from target to target": "von Ziel zu Ziel",
        "px": "px",
        // "of 5 · ended by a wrong press: 1"
        "Complete fields": "Vollständige Felder",
        "of ": "von ",
        " · ended by a wrong press: ": " · mit falscher Form beendet: ",
        "Fewer than 2 fields of this part were completed, so it has no mean.": "In diesem Teil sind weniger als 2 Felder vollständig, deshalb gibt es kein Mittel.",
        // "Field 3: 14 runs"
        "Field ": "Feld ",
        " runs": " Läufe",
        "The pictures show your complete fields with the targets only. The line follows the order of your presses, the ring marks the first target. It shows the order of the presses, not your eye movements.": "Die Bilder zeigen deine vollständigen Felder, nur mit den Zielen. Die Linie folgt der Reihenfolge, in der du die Ziele genommen hast, der Ring markiert das erste Ziel. Sie zeigt diese Reihenfolge, nicht deine Blickbewegungen."
    })
} satisfies TaskRuntimeCopyEntry
