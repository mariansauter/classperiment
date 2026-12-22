import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "Farben im Gedächtnis",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "Merke dir die Farben und ihre Positionen. Nach einer kurzen Pause wird eine Position hervorgehoben. Wähle auf dem Farbrad möglichst genau die Farbe, die dort war, und bestätige deine Auswahl. Genauigkeit ist wichtiger als Schnelligkeit. Du hast dafür bis zu 8 Sekunden.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "Zuerst probierst du das Farbrad aus, dann übst du 6 Durchgänge. Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "1 Bedienbeispiel, 6 Übungsdurchgänge, dann 48 Durchgänge in 2 Blöcken"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "Für diese Aufgabe musst du Farben unterscheiden können. Du kannst die Aufgabe überspringen.",
        "Start": "Starten",
        "Skip task": "Aufgabe überspringen",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "Probiere das Farbrad aus. Die Zielfarbe bleibt hier sichtbar. Klicke oder tippe auf den passenden Farbton und wähle anschließend ‚Farbe bestätigen‘.",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "Du kannst auch am Ring entlangziehen. Mit der Tastatur verschieben die Pfeiltasten die Auswahl von oben am Rad aus in kleinen Schritten, mit der Umschalttaste in größeren; die Eingabe- oder die Leertaste bestätigt.",
        "Get ready …": "Gleich geht es los …",
        "Try-out": "Bedienbeispiel",
        "Practice": "Übung",
        "Block ": "Block ",
        " of 2": " von 2",
        "Colour wheel": "Farbrad",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "Pfeiltasten wählen eine Farbe, die Eingabe- oder die Leertaste bestätigt.",
        "Confirm colour": "Farbe bestätigen",
        "Target": "Ziel",
        "Your colour": "Deine Farbe",
        "Deviation: ": "Abweichung: ",
        "° on the colour wheel": "° auf dem Farbrad",
        "No confirmed colour recorded": "Keine bestätigte Farbe erfasst",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "Wähle eine Farbe auf dem Rad und bestätige sie innerhalb von 8 Sekunden.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "Jetzt folgen 6 Übungsdurchgänge im Ablauf der Aufgabe. Nach jedem siehst du die Zielfarbe, deine Farbe und die Abweichung.",
        "Start practice": "Übung starten",
        "Now 48 trials follow. You will get a summary only at the end.": "Jetzt folgen 48 Durchgänge. Du erhältst erst am Ende eine Zusammenfassung.",
        "Short break. Continue when you are ready.": "Kurze Pause. Mach weiter, wenn du bereit bist.",
        "Continue": "Weiter",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während eines Durchgangs Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Durchgang wird nicht gewertet. Halte das Gerät ruhig und mach weiter, wenn du bereit bist.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Dieser Durchgang wird nicht gewertet. Mach weiter, wenn du bereit bist.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Halte das Gerät ruhig und mach weiter, wenn du bereit bist.",
        "The task paused because the page was in the background. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Mach weiter, wenn du bereit bist.",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "Kontinuierlicher Farbbericht: zwei oder sechs Farben",
        "Continuous colour report: two or four colours": "Kontinuierlicher Farbbericht: zwei oder vier Farben",
        "You skipped the task. Your participation is counted.": "Du hast die Aufgabe übersprungen. Deine Teilnahme wird gezählt.",
        "Your additional deviation with 6 colours is": "Deine zusätzliche Abweichung bei 6 Farben beträgt",
        "Your additional deviation with 4 colours is": "Deine zusätzliche Abweichung bei 4 Farben beträgt",
        ": the mean deviation on the colour wheel with six colours minus that with two.": ": die mittlere Abweichung auf dem Farbrad bei sechs Farben minus die bei zwei.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": ": die mittlere Abweichung auf dem Farbrad bei vier Farben minus die bei zwei.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "Das beschreibt diesen Durchgang; eine kurze Runde zeigt keine feste Zahl von Gedächtnisplätzen.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "Für einen Vergleich werden mindestens 16 bestätigte, technisch gültige Antworten bei zwei Farben und 16 bei sechs Farben benötigt.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "Für einen Vergleich werden mindestens 16 bestätigte, technisch gültige Antworten bei zwei Farben und 16 bei vier Farben benötigt.",
        "Additional deviation with 6 colours": "Zusätzliche Abweichung bei 6 Farben",
        "Additional deviation with 4 colours": "Zusätzliche Abweichung bei 4 Farben",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "Aufgabe übersprungen",
        "fewer than 16 valid answers with 2 or 6 colours": "weniger als 16 gültige Antworten bei einer Farbanzahl",
        "fewer than 16 valid answers with 2 or 4 colours": "weniger als 16 gültige Antworten bei einer Farbanzahl",
        "6 minus 2 colours": "6 minus 2 Farben",
        "4 minus 2 colours": "4 minus 2 Farben",
        "2 colours": "2 Farben",
        "6 colours": "6 Farben",
        "4 colours": "4 Farben",
        "mean deviation; valid": "mittlere Abweichung; gültig",
        "of 24": "von 24",
        "Your answers by the size of the deviation (share of your valid answers)": "Deine Antworten nach Größe der Abweichung (Anteil deiner gültigen Antworten)",
        "Deviation": "Abweichung",
        "Omissions:": "Auslassungen:",
        "(2 colours),": "(2 Farben),",
        "(6 colours); technically invalid:": "(6 Farben); technisch ungültig:",
        "(4 colours); technically invalid:": "(4 Farben); technisch ungültig:",
        "(6 colours).": "(6 Farben).",
        "(4 colours).": "(4 Farben).",
        "Degrees refer to the colour wheel, not to visual angle.": "Grad beziehen sich auf das Farbrad, nicht auf den Sehwinkel."
    })
} satisfies TaskRuntimeCopyEntry
