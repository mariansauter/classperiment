import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "Buchstaben kurz sehen",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "Schaue in die Mitte. Gleich erscheint sehr kurz ein Feld mit drei Zeilen. Merke dir möglichst viel aus dem ganzen Feld. Erst danach zeigt ein Pfeil, welche Zeile du wiedergeben sollst. Trage ihre",
        "four letters": "vier Buchstaben",
        "three letters": "drei Buchstaben",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "von links nach rechts ein. Wenn du einen nicht weißt, wähle ‚Weiß ich nicht‘. Bestätige deine Zeile; du hast dafür bis zu",
        "seconds for this.": "Sekunden.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "Tippe oder klicke die Buchstaben auf dem Tastenfeld an oder gib sie mit der Tastatur ein: ? steht für „Weiß ich nicht“, die Rücktaste löscht, die Eingabetaste bestätigt. Tippe auf einen Platz, um ihn zu korrigieren.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Zuerst drei Beispiele, in denen das Feld sichtbar bleibt, danach 6 Übungsdurchgänge. Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 Beispiele, 6 Übungsdurchgänge, dann 36 Durchgänge in 3 Blöcken"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "Lege dein Gerät so ab, dass es ruhig liegt, und lass Helligkeit und Bildschirmdarstellung während der Aufgabe unverändert.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "Zuerst drei Beispiele, in denen das Feld sichtbar bleibt, danach 6 Übungsdurchgänge und 36 Durchgänge in 3 Blöcken.",
        "Start the examples": "Beispiele starten",
        "Skip task": "Aufgabe überspringen",
        // the status line
        "Get ready …": "Gleich geht es los …",
        "Example ": "Beispiel ",
        " of 3": " von 3",
        "Practice ": "Übung ",
        " of 6": " von 6",
        "Block ": "Block ",
        "Trial ": "Durchgang ",
        " of 36": " von 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "Der Pfeil zeigt auf die obere Zeile. Trage ihre vier Buchstaben von links nach rechts ein und bestätige dann.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "Der Pfeil zeigt auf die mittlere Zeile. Trage ihre vier Buchstaben von links nach rechts ein und bestätige dann.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "Der Pfeil zeigt auf die untere Zeile. Trage ihre vier Buchstaben von links nach rechts ein und bestätige dann.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "Der Pfeil zeigt auf die obere Zeile. Trage ihre drei Buchstaben von links nach rechts ein und bestätige dann.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "Der Pfeil zeigt auf die mittlere Zeile. Trage ihre drei Buchstaben von links nach rechts ein und bestätige dann.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "Der Pfeil zeigt auf die untere Zeile. Trage ihre drei Buchstaben von links nach rechts ein und bestätige dann.",
        " of 3 letters in the right position.": " von 3 Buchstaben an der richtigen Position.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "In den Beispielen bleibt das Feld sichtbar, und es gibt keine Zeitgrenze. Später erscheint das Feld nur sehr kurz, und der Pfeil folgt erst danach.",
        " of 4 letters in the right position.": " von 4 Buchstaben an der richtigen Position.",
        "Next": "Weiter",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "Obere Zeile",
        "Middle row": "Mittlere Zeile",
        "Bottom row": "Untere Zeile",
        "Answer positions": "Antwortplätze",
        "Position ": "Platz ",
        "empty": "leer",
        "right position": "richtige Position",
        "not right": "nicht richtig",
        // the letter pad
        "Letter pad": "Tastenfeld",
        "Don’t know": "Weiß ich nicht",
        "Confirm row": "Zeile bestätigen",
        // the practice feedback
        "Correct row": "Richtige Zeile",
        "Your answer": "Deine Antwort",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "Jetzt folgen 6 Übungsdurchgänge mit dem echten Ablauf: Das Feld erscheint nur sehr kurz, danach der Pfeil. Nach jedem Durchgang siehst du kurz die richtige Zeile und deine Antwort.",
        "Start practice": "Übung starten",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "Jetzt folgen 36 Durchgänge. Nach jedem Durchgang gibst du nur die markierte Zeile wieder. Während dieser Runde zeigen wir keine Lösungen.",
        "Start": "Starten",
        "Short break. Continue when you are ready.": "Kurze Pause. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Die kurze Anzeige konnte gerade nicht zuverlässig dargestellt werden. Schließe andere aktive Fenster oder versuche die Aufgabe auf einem anderen Gerät.",
        "Turn off power-saving mode.": "Schalte den Energiesparmodus aus.",
        "Try again": "Erneut versuchen",
        "Skip today": "Heute überspringen",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Dieser Durchgang wird nicht gewertet. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Weiter, sobald du bereit bist.",
        "To continue, set the zoom back to how it was when this block began.": "Um weiterzumachen, stelle den Zoom wieder so ein wie zu Beginn dieses Blocks.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "Fertig. Die Ergebnisse können jetzt gemeinsam angesehen werden."
    }),
    summary: section({
        "Sperling partial report: cue delay": "Sperling-Teilbericht: Hinweisverzögerung",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        "Letters in the right position: with the immediate cue": "Buchstaben an der richtigen Position: mit sofortigem Hinweis",
        ", with the cue after 1 second": ", mit Hinweis nach 1 Sekunde",
        ". Your difference:": ". Dein Unterschied:",
        "points. The values describe this run only.": "Punkte. Die Werte beschreiben nur diesen Durchgang.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "Die Anzeige lieferte weniger als 50 Bildwechsel pro Sekunde; das kurze Feld ließ sich deshalb nicht zuverlässig darstellen, und die Aufgabe endete vorzeitig.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "Für einen Vergleich sind mindestens 12 technisch gültige Durchgänge je Hinweiszeit nötig, davon mindestens 3 für jede Zeile.",
        "The task was ended early.": "Die Aufgabe wurde vorzeitig beendet.",
        "Advantage of the immediate cue": "Vorteil des sofortigen Hinweises",
        "points": "Punkte",
        "immediately minus after 1 second": "sofort minus nach 1 Sekunde",
        "Cue immediately": "Hinweis sofort",
        "Cue after 1 second": "Hinweis nach 1 Sekunde",
        "letters in the right position; valid trials": "Buchstaben an der richtigen Position; gültige Durchgänge",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " von ",
        "of": "von",
        "Technical failures": "Technische Ausfälle",
        "Letters in the right position per row (valid trials in brackets)": "Buchstaben an der richtigen Position je Zeile (gültige Durchgänge in Klammern)",
        "Row": "Zeile",
        "Top row": "Obere Zeile",
        "Middle row": "Mittlere Zeile",
        "Bottom row": "Untere Zeile",
        "Of your valid trials – deadline passed:": "Von deinen gültigen Durchgängen – Frist abgelaufen:",
        "; all positions empty:": "; alle Plätze leer:",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "Einstellungen dieses Durchlaufs: Buchstaben",
        "ms;": "ms zu sehen;",
        "letters per row;": "Buchstaben pro Zeile;",
        "seconds to answer.": "Sekunden zum Antworten.",
        "; empty positions:": "; leere Plätze:",
        "%; “Don’t know”:": "%; „Weiß ich nicht“:",
        "A letter counts only at its original position.": "Ein Buchstabe zählt nur an seiner ursprünglichen Position."
    })
} satisfies TaskRuntimeCopyEntry
