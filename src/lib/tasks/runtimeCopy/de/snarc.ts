import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "Gerade oder ungerade?",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "In jedem Durchgang erscheint in der Mitte eine Ziffer. Entscheide so schnell und so genau wie möglich, ob sie gerade oder ungerade ist.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "Eine der beiden Antworten gehört zur linken Seite, die andere zur rechten. Die Aufgabe hat zwei Teile; nach dem ersten Teil wechselt die Zuordnung. Vor jedem Teil siehst du die Zuordnung und übst 8 Durchgänge mit Rückmeldung.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "Am Laptop: linker Zeigefinger auf F, rechter Zeigefinger auf J – bitte nicht die Maus. Am Handy: Halte es aufrecht mit beiden Händen und tippe das linke Feld mit dem linken Daumen, das rechte Feld mit dem rechten Daumen.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "Insgesamt sind es 160 Durchgänge. Alles zusammen dauert etwa 5 Minuten."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "links (F)",
        "right (J)": "rechts (J)",
        "Which side is even and which is odd is shown before each part.": "Welche Seite gerade und welche ungerade ist, siehst du vor jedem Teil.",
        // the progress line
        "Get ready …": "Gleich geht es los …",
        "Practice · trial ": "Übung · Durchgang ",
        " of 8": " von 8",
        "Part ": "Teil ",
        " of 2 · trial ": " von 2 · Durchgang ",
        " of 80": " von 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "gerade",
        "odd": "ungerade",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "Linke Seite – Taste F: gerade · Rechte Seite – Taste J: ungerade",
        "Left side – key F: odd · Right side – key J: even": "Linke Seite – Taste F: ungerade · Rechte Seite – Taste J: gerade",
        "Left field – left thumb: even · Right field – right thumb: odd": "Linkes Feld – linker Daumen: gerade · Rechtes Feld – rechter Daumen: ungerade",
        "Left field – left thumb: odd · Right field – right thumb: even": "Linkes Feld – linker Daumen: ungerade · Rechtes Feld – rechter Daumen: gerade",
        // the screens, verbatim
        "Part 1 of 2": "Teil 1 von 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "Antworte so schnell und so genau wie möglich. Zuerst übst du 8 Durchgänge mit Rückmeldung.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        "Practice is over: ": "Übung beendet: ",
        " of 8 correct. Part ": " von 8 richtig. Jetzt beginnt Teil ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " von 2: 80 Durchgänge mit dieser Zuordnung. Rückmeldung gibt es nur noch nach Fehlern.",
        "Please answer with the keys F and J, not with the mouse.": "Bitte antworte mit den Tasten F und J, nicht mit der Maus.",
        "Start part 1": "Teil 1 starten",
        "Start part 2": "Teil 2 starten",
        "Repeat practice": "Übung wiederholen",
        "Part 1 is done – take a short break. Now the assignment switches:": "Teil 1 ist geschafft – kurze Pause. Jetzt wechselt die Zuordnung:",
        "You first practise 8 trials with feedback again.": "Zuerst übst du wieder 8 Durchgänge mit Rückmeldung.",
        "Done – thank you!": "Geschafft – danke!",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "Richtig",
        "Wrong": "Falsch",
        "Too slow": "Zu langsam",
        "Too early": "Zu früh",
        "Left: even · Right: odd": "Links: gerade · Rechts: ungerade",
        "Left: odd · Right: even": "Links: ungerade · Rechts: gerade",
        "Too early – wait until the digit appears.": "Zu früh – warte, bis die Ziffer erscheint.",
        // the pause page, verbatim
        "The task is paused.": "Die Aufgabe ist pausiert.",
        "The last trial does not count.": "Der letzte Durchgang zählt nicht.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "Sorge dafür, dass das hellgraue Ziffernfeld und beide Antwortfelder ganz zu sehen sind, und wähle dann „Fortsetzen“.",
        "Resume": "Fortsetzen",
        // "End task" and its dialog, verbatim
        "End task": "Aufgabe beenden",
        "End the task? Your answers so far will then not count towards the class result.": "Aufgabe wirklich beenden? Deine bisherigen Antworten zählen dann nicht zum Klassenergebnis.",
        "Keep going": "Weitermachen",
        "End": "Beenden",
        "The question about ending appears after this trial.": "Die Frage zum Beenden erscheint nach diesem Durchgang."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "SNARC-Effekt: Zahlen und Raum im Paritätsurteil",
            "You skipped the task.": "Du hast die Aufgabe übersprungen.",
            "Your participation is counted.": "Deine Teilnahme ist gezählt.",
            "You ended the task early. This round gives no slope.": "Du hast die Aufgabe vorzeitig beendet. Diese Runde ergibt keine Steigung.",
            "It does not count towards the class result.": "Sie zählt nicht zum Klassenergebnis.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "Deine Steigung",
            "per number step": "je Zahlenschritt",
            "Large minus small digits": "Große minus kleine Ziffern",
            "Correct": "Richtig",
            "Response time (median)": "Antwortzeit (Median)",
            "missing": "fehlt",
            // the personal figure
            "right minus left (ms)": "rechts minus links (ms)",
            "Digit": "Ziffer",
            "Above 0: faster on the left · below 0: faster on the right": "Über 0: links schneller · unter 0: rechts schneller",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "Mit jeder um 1 größeren Zahl holte bei dir die rechte Seite im Mittel ",
            "\u00a0ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": "\u00a0ms gegenüber der linken auf: Kleine Zahlen gingen relativ gesehen eher links, große relativ gesehen eher rechts schneller.",
            "With every number one step larger, the left side gained ": "Mit jeder um 1 größeren Zahl holte bei dir die linke Seite im Mittel ",
            "\u00a0ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": "\u00a0ms gegenüber der rechten auf – die umgekehrte Richtung des Musters, das bei Leserichtung von links nach rechts typisch ist.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "Der Unterschied zwischen rechts und links hing bei dir nicht von der Größe der Zahl ab (Steigung 0,0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "Ein einzelner Wert aus 160 Durchgängen ist sehr unsicher: In einer zweiten Runde käme vermutlich ein deutlich anderer Wert heraus, und auch bei einem echten Effekt zeigen viele Einzelne zufällig die umgekehrte Richtung.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500\u00a0ms on each side.": "Für deine Steigung fehlen gültige Antworten: Es braucht für jede Ziffer auf beiden Seiten mindestens 5 richtige Antworten zwischen 200 und 1.500\u00a0ms.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Das war eine Wiederholung auf diesem Gerät: Deine Werte stehen hier, zum Klassenergebnis zählt nur die erste Runde.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "Du hast überwiegend mit Maus oder Stift geantwortet. Ein Zeiger, der zwischen den Feldern wandert, verändert die Antwortzeiten je Seite.",
            "That is why this round does not count towards the class result.": "Deshalb zählt diese Runde nicht zum Klassenergebnis."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "Rechts-minus-links-Differenz je Ziffer mit Ausgleichsgerade, Steigung ",
            "\u00a0ms per number step": "\u00a0ms je Zahlenschritt"
        }
    )
} satisfies TaskRuntimeCopyEntry
