import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "Wohin zeigt der Pfeil?",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "In der Mitte erscheint kurz ein kleiner Pfeil. Gib so schnell und so genau wie möglich an, wohin er zeigt: Taste F für links, Taste J für rechts – auf dem Handy oder Tablet tippst du auf das linke oder rechte Feld unter dem Bild. Manchmal erscheinen kurz Formen am Rand. Sie sind für die Aufgabe unwichtig; achte nur auf den Pfeil. Die Aufgabe hat eine kurze Übung und drei Teile mit Pausen und dauert etwa sechs Minuten.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "8 practice trials, then 3 parts with 180 trials in all": "8 Übungsdurchgänge, dann 3 Teile mit zusammen 180 Durchgängen",
        // the example on the instructions page
        "A cross in the middle": "Ein Kreuz in der Mitte",
        "Then the arrow: here to the left (F)": "Dann der Pfeil: hier nach links (F)",
        "left": "links",
        "right": "rechts"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "Ein Kreuz in der Mitte",
        "Then the arrow: here to the left (F)": "Dann der Pfeil: hier nach links (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "In der Mitte erscheint kurz ein kleiner Pfeil. Gib so schnell und so genau wie möglich an, wohin er zeigt: Taste F für links, Taste J für rechts – auf dem Handy oder Tablet tippst du auf das linke oder rechte Feld unter dem Bild. Manchmal erscheinen kurz Formen am Rand. Sie sind für die Aufgabe unwichtig; achte nur auf den Pfeil. Die Aufgabe hat eine kurze Übung und drei Teile mit Pausen und dauert etwa sechs Minuten.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "Im letzten Teil erscheint einige Male kurz eine große dunkle Fläche (ein einzelner Wechsel, kein Flackern). Du kannst die Aufgabe überspringen.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        // the answer fields
        "left": "links",
        "right": "rechts",
        // the status line (updated between two trials only)
        "Practice": "Übung",
        " of 8": " von 8",
        "Part 1 of 3": "Teil 1 von 3",
        " of 96": " von 96",
        "Part 2 of 3": "Teil 2 von 3",
        " of 36": " von 36",
        "Part 3 of 3": "Teil 3 von 3",
        " of 48": " von 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "Richtig",
        "Wrong side": "Falsche Seite",
        "Too slow": "Zu langsam",
        "Too early": "Zu früh",
        "No answer recorded": "Keine Antwort erfasst",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "Jetzt beginnt Teil 1 von 3 (96 Durchgänge, ohne Rückmeldung). Achte nur auf den Pfeil.",
        "Start part 1": "Teil 1 starten",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "In der Übung waren einige Antworten falsch. Zur Erinnerung: Pfeil nach links = F (linkes Feld), Pfeil nach rechts = J (rechtes Feld).",
        "Practise again": "Übung wiederholen",
        "Continue to part 1": "Weiter zu Teil 1",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "Teil 1 ist geschafft. Kurze Pause. Teil 2 von 3 (36 Durchgänge) geht genauso weiter: Achte nur auf den Pfeil.",
        "Start part 2": "Teil 2 starten",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "Teil 2 ist geschafft. Teil 3 von 3 (48 Durchgänge) geht genauso weiter. Zwischendurch erscheint manchmal zwischen zwei Pfeilen kurz eine Fläche in der Mitte; sie verlangt keine Antwort.",
        "Start part 3": "Teil 3 starten",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "Bühne und Antwortfelder sind nicht ganz zu sehen. Scrolle so, dass beide vollständig sichtbar sind, oder drehe das Gerät ins Hochformat bzw. vergrößere das Fenster. Dann geht es weiter.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "Die Aufgabe war kurz unterbrochen (Seite im Hintergrund oder Fenster verändert). Dieser Durchgang zählt nicht. Es geht mit dem nächsten Durchgang weiter.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "Die Aufgabe war kurz unterbrochen (Seite im Hintergrund oder Fenster verändert). Es geht mit dem nächsten Durchgang weiter.",
        "Continue": "Weiter",
        // the end dialog (the specification's)
        "End task": "Aufgabe beenden",
        "End the task? Your answers so far are saved but only partly evaluated.": "Aufgabe wirklich beenden? Deine bisherigen Antworten werden gespeichert, aber nur teilweise ausgewertet.",
        "Continue the task": "Weitermachen",
        "The dialog opens after this trial.": "Der Dialog öffnet nach diesem Durchgang.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "Eine letzte Frage: Hast du diese Aufgabe (Pfeile mit Formen am Rand) vor diesem Durchgang schon einmal gemacht – auch heute oder zum Ausprobieren?",
        "Yes": "Ja",
        "No": "Nein",
        "Not sure": "Weiß nicht",
        "Done": "Fertig",
        "Skip question": "Frage überspringen",
        "Thank you! Your answers are saved.": "Danke! Deine Antworten sind gespeichert."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "Habituation und Sensitivierung: Ablenkung durch eine wiederholte Form",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        "You ended the task early.": "Du hast die Aufgabe vorzeitig beendet.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "Dieses Gerät hat die Aufgabe schon einmal gezeigt. Solche Durchgänge werden getrennt gezählt und gehen nicht in das Klassenergebnis ein.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "Verlangsamung durch die Form am Anfang (Abschnitt 1)",
        "Slowing at the end of part 1 (section 4)": "Verlangsamung am Ende von Teil 1 (Abschnitt 4)",
        "Decrease in slowing (section 1 minus 4)": "Abnahme der Verlangsamung (Abschnitt 1 minus 4)",
        "New minus familiar shape (part 2)": "Neue minus bekannte Form (Teil 2)",
        "After the large minus after the small patch (part 3)": "Nach großer minus nach kleiner Fläche (Teil 3)",
        "Correct answers": "Richtige Antworten",
        "Typical response time without a shape (median)": "Typische Antwortzeit ohne Form (Median)",
        "not reached (task ended earlier)": "nicht erreicht (Aufgabe vorher beendet)",
        "not available (too few valid answers)": "nicht bestimmbar (zu wenige gültige Antworten)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "Deine Verlangsamung durch die Form (Antwortzeit mit minus ohne Form, in ms): Teil 1 je Abschnitt, Teil 2 mit der bekannten und der neuen Form, Teil 3 nach der kleinen und nach der großen Fläche. Die gestrichelte Linie ist null.",
        "Your slowing by the shape per part (ms)": "Deine Verlangsamung durch die Form je Teil (ms)",
        "familiar": "bekannt",
        "new": "neu",
        "after small": "nach klein",
        "after large": "nach groß",
        "Part 1": "Teil 1",
        "Part 2": "Teil 2",
        "Part 3": "Teil 3",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "Teil 1, Abschnitt 1",
        "Part 1, section 2": "Teil 1, Abschnitt 2",
        "Part 1, section 3": "Teil 1, Abschnitt 3",
        "Part 1, section 4": "Teil 1, Abschnitt 4",
        "Part 2, familiar shape": "Teil 2, bekannte Form",
        "Part 2, new shape": "Teil 2, neue Form",
        "Part 3, after the small patch": "Teil 3, nach der kleinen Fläche",
        "Part 3, after the large patch": "Teil 3, nach der großen Fläche",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "Deine Einzelwerte beruhen auf wenigen Durchgängen und schwanken stark; ein negativer Wert ist kein Fehler."
    })
} satisfies TaskRuntimeCopyEntry
