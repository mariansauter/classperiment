import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "Die Mitte markieren",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Markiere möglichst genau die Mitte der Linie. Klicke oder tippe dort einmal. Benutze für alle Linien dieselbe Hand und dieselbe Eingabemethode. Es geht um deine Schätzung; du musst nicht besonders schnell sein.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "Drücke vor jeder Linie auf „Bereit“ und lass los; kurz danach erscheint die Linie und bleibt höchstens 10 Sekunden sichtbar. Es zählt nur dein erster Klick oder Tipp auf die Linie, und er lässt sich nicht korrigieren. Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Markiere möglichst genau die Mitte der Linie. Tippe oder klicke dort; es erscheint eine Markierung. Du kannst sie ziehen oder noch einmal tippen, um sie zu verschieben. Wähle dann „Bestätigen“. Benutze für alle Linien dieselbe Hand und dieselbe Eingabemethode. Es geht um deine Schätzung; du musst nicht besonders schnell sein.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "Drücke vor jeder Linie auf „Bereit“ und lass los; kurz danach erscheint die Linie und bleibt bis zu deinem ersten Tipp oder Klick höchstens 10 Sekunden sichtbar. Danach hast du bis zu 20 Sekunden zum Bestätigen. Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "4 practice lines, then 24 lines": "4 Übungslinien, danach 24 Linien"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Für diese Aufgabe brauchst du eine Maus, ein Touchpad, einen Stift oder einen Touchscreen.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "Drücke vor jeder Linie auf „Bereit“ und lass los; kurz danach erscheint die Linie. Markiere ihre Mitte mit einem Klick oder Tipp. Zuerst 4 Übungslinien, danach 24 Linien.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "Drücke vor jeder Linie auf „Bereit“ und lass los; kurz danach erscheint die Linie. Tippe oder klicke auf ihre Mitte. Es erscheint eine Markierung; du kannst sie verschieben und dann „Bestätigen“ wählen. Zuerst 4 Übungslinien, danach 24 Linien.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        // the status line
        "Practice ": "Übung ",
        " of 4": " von 4",
        "Line ": "Linie ",
        " of 24": " von 24",
        "Marking recorded": "Markierung erfasst",
        "No marking recorded": "Keine Markierung erfasst",
        "Click or tap directly on the line": "Klicke oder tippe direkt auf die Linie",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "Scrolle oder verkleinere die Ansicht, bis das ganze graue Feld sichtbar ist, und drücke dann noch einmal „Bereit“.",
        // the field and its button (also the preview on the instructions page)
        "Task field": "Aufgabenfeld",
        "Ready": "Bereit",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "Tippe auf die Linie, verschiebe die Markierung bei Bedarf und bestätige dann.",
        "Confirm": "Bestätigen",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "Jetzt folgen 24 Linien. Es gibt keine Rückmeldung zur Genauigkeit.",
        "Start": "Starten",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben, während eine Linie zu sehen war. Diese Linie wird nicht gewertet. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war, während eine Linie zu sehen war. Diese Linie wird nicht gewertet. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "Linienhalbierung: Mitte und Seitenabweichung",
        "You skipped the task. Your participation is counted.": "Du hast die Aufgabe übersprungen. Deine Teilnahme wird gezählt.",
        "Your mean deviation from the true middle:": "Deine mittlere Abweichung von der wahren Mitte:",
        "% of the line length": "% der Linienlänge",
        "(a leftward deviation in this round).": "(eine Linksabweichung dieser Runde).",
        "(a rightward deviation in this round).": "(eine Rechtsabweichung dieser Runde).",
        "(no lateral deviation in this round).": "(keine Seitenabweichung in dieser Runde).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "Das beschreibt nur diesen Durchgang. Es belegt weder die Vernachlässigung einer Raumseite noch eine andere neuropsychologische Eigenschaft.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "Kein vollständiges Ergebnis für diesen Durchgang: Für jede Kombination aus Linienlänge und Lage sind mindestens 3 von 4 gültigen Markierungen nötig, mindestens eine davon nach „Bereit“ links und eine nach „Bereit“ rechts.",
        "Signed deviation": "Signierte Abweichung",
        "of the line length; minus = left": "der Linienlänge; minus = links",
        "Absolute inaccuracy": "Absolute Ungenauigkeit",
        "of the line length, without direction": "der Linienlänge, ohne Richtung",
        "120 px lines": "Linien mit 120 px",
        "180 px lines": "Linien mit 180 px",
        "240 px lines": "Linien mit 240 px",
        "signed deviation": "signierte Abweichung",
        "Valid markings:": "Gültige Markierungen:",
        "of 24; no marking within 10\u00a0s:": "von 24; keine Markierung innerhalb von 10\u00a0s:",
        "; technically interrupted:": "; technisch unterbrochen:",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "Die Prozentwerte beziehen sich auf die Länge der jeweiligen Linie auf deinem Bildschirm; Bildschirmpixel sind keine Zentimeter."
    })
} satisfies TaskRuntimeCopyEntry
