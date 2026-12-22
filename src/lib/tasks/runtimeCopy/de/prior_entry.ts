import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "Zuerst oder gleichzeitig?",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "In jedem Durchgang siehst du zwei Kästchen links und rechts von einem Kreuz. In einem Kästchen erscheint ein Kreis, im anderen ein Quadrat – kurz nacheinander oder genau gleichzeitig.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "Kurz vorher wird eines der Kästchen markiert: Sein Rand wird für einen Moment dick. Die Markierung sagt nichts darüber, welche Form zuerst kommt: Die Form im markierten Kästchen kommt genauso oft zuerst wie die andere.",
        "Keep your eyes on the cross in the middle during a trial.": "Schau während eines Durchgangs auf das Kreuz in der Mitte.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "Die Aufgabe hat zwei Teile. In einem Teil gibst du an, welche Form zuerst kam: F für den Kreis, J für das Quadrat. Im anderen gibst du an, ob beide gleichzeitig kamen: F für ‚gleichzeitig‘, J für ‚nacheinander‘. Auf dem Handy tippst du auf die beiden Felder unter den Kästchen.",
        "Speed does not matter; you have 2.5\u00a0seconds for each answer. If you are unsure, go with your impression.": "Es kommt nicht auf Schnelligkeit an; für jede Antwort hast du 2,5\u00a0Sekunden Zeit. Wenn du unsicher bist, entscheide nach deinem Eindruck.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5\u00a0minutes.": "Vor jedem Teil übst du 4 Durchgänge mit Rückmeldung, danach folgen je 54 Durchgänge ohne Rückmeldung. Alles zusammen dauert etwa 5\u00a0Minuten.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "Ein Kreis und ein Quadrat erscheinen – nacheinander oder gleichzeitig."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "Kreis",
        "Square": "Quadrat",
        "Same time": "Gleichzeitig",
        "In sequence": "Nacheinander",
        "A circle and a square appear – one after the other or at the same time.": "Ein Kreis und ein Quadrat erscheinen – nacheinander oder gleichzeitig.",
        // the question line of a part
        "Which shape came first?": "Welche Form kam zuerst?",
        "Did both come at the same time?": "Kamen beide gleichzeitig?",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "Teil ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " von 2: Welche Form kam zuerst? Drücke F, wenn der Kreis zuerst kam, und J, wenn das Quadrat zuerst kam – oder tippe auf das passende Feld. Kamen sie für dich gleichzeitig, entscheide nach deinem Eindruck.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " von 2: Kamen beide Formen gleichzeitig? Drücke F für ‚gleichzeitig‘ und J für ‚nacheinander‘ – oder tippe auf das passende Feld.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "Schau während eines Durchgangs auf das Kreuz. Die kurze Markierung eines Kästchens sagt nichts über die Reihenfolge.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Die Übung ist vorbei: ",
        " of 4 correct. Now 54 trials follow without feedback.": " von 4 richtig. Jetzt folgen 54 Durchgänge ohne Rückmeldung.",
        "Start part 1": "Teil 1 starten",
        "Start part 2": "Teil 2 starten",
        "Repeat practice": "Übung wiederholen",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "Teil 1 ist geschafft. Jetzt ändert sich die Frage.",
        "Done – thank you!": "Geschafft – danke!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Gleich geht es los …",
        " of 2 · practice · trial ": " von 2 · Übung · Durchgang ",
        " of 4": " von 4",
        " of 2 · trial ": " von 2 · Durchgang ",
        " of 54": " von 54",
        // the feedback line
        "Correct": "Richtig",
        "The circle came first.": "Der Kreis kam zuerst.",
        "The square came first.": "Das Quadrat kam zuerst.",
        "Both came at the same time.": "Beide kamen gleichzeitig.",
        "They came one after the other.": "Sie kamen nacheinander.",
        "No answer recorded": "Keine Antwort erfasst",
        "Too early – wait for both shapes": "Zu früh – warte auf beide Formen",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Dieser Durchgang wird nicht gewertet. Weiter, sobald du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während eines Durchgangs Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Durchgang wird nicht gewertet. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Weiter, sobald du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Sorge dafür, dass das graue Feld mit beiden Antwortfeldern ganz zu sehen ist, und mach dann weiter.",
        "Continue": "Weiter",
        // "End task" and its dialog, verbatim
        "End task": "Aufgabe beenden",
        "End the task? Your answers so far will then not count towards the class result.": "Aufgabe wirklich beenden? Deine bisherigen Antworten zählen dann nicht zum Klassenergebnis.",
        "Keep going": "Weitermachen",
        "End": "Beenden",
        "The question about ending appears after this trial.": "Die Frage zum Beenden erscheint nach diesem Durchgang."
    }),
    summary: section({
        "Prior entry: temporal order vs simultaneity judgments": "Prior Entry: Reihenfolge- vs. Gleichzeitigkeitsurteile",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme ist gezählt.",
        "You ended the task early.": "Du hast die Aufgabe vorzeitig beendet.",
        "This round does not count towards the class result.": "Diese Runde zählt nicht zum Klassenergebnis.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "Reihenfolge: Verschiebung zugunsten der markierten Form",
        "Simultaneity: shift towards the marked shape": "Gleichzeitigkeit: Verschiebung zugunsten der markierten Form",
        "At 0\u00a0ms: marked shape chosen first": "Bei 0\u00a0ms: markierte Form als erste gewählt",
        "Order correct at 100 and 133\u00a0ms": "Reihenfolge bei 100 und 133\u00a0ms richtig",
        "missing": "fehlt",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "Deine Antworten je Abstand",
        "Onset difference:": "Abstand:",
        "marked shape first (+) or later (−) (ms)": "markierte Form zuerst (+) bzw. später (−) (ms)",
        "Marked shape first": "Markierte Form zuerst",
        "Answer ‘same time’": "Antwort ‚gleichzeitig‘",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "Bei gleichzeitigem Erscheinen hast du die Form im markierten Kästchen in ",
        "\u00a0% of the trials.": "\u00a0% der Durchgänge als erste gewählt.",
        "Across all onset differences, you chose the marked shape as if it had come ": "Über alle Abstände gerechnet hast du die markierte Form so gewählt, als wäre sie ",
        "\u00a0ms earlier.": "\u00a0ms früher gekommen.",
        "\u00a0ms later.": "\u00a0ms später gekommen.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "Über alle Abstände gerechnet waren deine Reihenfolgeurteile weder zugunsten der markierten noch der anderen Form verschoben.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "Deine Antworten ‚gleichzeitig‘ lagen im Mittel etwa dort, wo die markierte Form ",
        "\u00a0ms later": "\u00a0ms später kam",
        "\u00a0ms earlier": "\u00a0ms früher kam",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "Deine Antworten ‚gleichzeitig‘ lagen im Mittel etwa dort, wo beide Formen genau gleichzeitig kamen.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Für deinen Reihenfolgewert fehlen gültige Antworten: Es braucht bei jedem Abstand mindestens 3 und insgesamt mindestens 40 von 54.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133\u00a0ms; below 75\u00a0%). Perhaps the keys were swapped.": "Für deinen Reihenfolgewert hast du bei den großen Abständen (100 und 133\u00a0ms) zu selten die Form gewählt, die wirklich zuerst kam (unter 75\u00a0%). Vielleicht waren die Tasten vertauscht.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Für deinen Reihenfolgewert hat sich die Bildrate deines Geräts während des Teils geändert; die Abstände sind dann nicht mehr vergleichbar.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Für deinen Gleichzeitigkeitswert fehlen gültige Antworten: Es braucht bei jedem Abstand mindestens 3 und insgesamt mindestens 40 von 54.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "Für deinen Gleichzeitigkeitswert hast du bei kleinen und großen Abständen ähnlich oft ‚gleichzeitig‘ gewählt; daraus lässt sich kein Schwerpunkt bestimmen.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Für deinen Gleichzeitigkeitswert hat sich die Bildrate deines Geräts während des Teils geändert; die Abstände sind dann nicht mehr vergleichbar.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Das war eine Wiederholung auf diesem Gerät: Deine Werte stehen hier, zum Klassenergebnis zählt nur die erste Runde."
    })
} satisfies TaskRuntimeCopyEntry
