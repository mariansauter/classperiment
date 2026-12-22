import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "Kurz gezeigte Formen erkennen",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "Schaue auf den Punkt in der Mitte. Gleich erscheint kurz ein T. Merke dir, in welche Richtung sein Querbalken zeigt. Danach können Linien auftauchen. Wähle anschließend das passende T. Entscheide dich auch dann, wenn du unsicher bist.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "Vier Antwortfelder zeigen das T in seinen vier Richtungen: 1 oben, 2 rechts, 3 unten, 4 links. Drücke die Ziffer oder tippe auf das Feld; du hast bis zu 2 Sekunden Zeit, und die erste Wahl zählt.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Zuerst übst du 8 Durchgänge mit Rückmeldung. Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "8 practice trials, then 64 trials in 2 blocks": "8 Übungsdurchgänge, dann 64 Durchgänge in 2 Blöcken"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "Ein T (Querbalken oben)",
        "Lines that may follow": "Linien, die folgen können",
        // the answer fields (the specification's labels)
        "up": "oben",
        "right": "rechts",
        "down": "unten",
        "left": "links",
        "Answer fields": "Antwortfelder",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Lege dein Gerät stabil ab. Lass Helligkeit und Bildschirmdarstellung während der Aufgabe unverändert.",
        "Start 8 practice trials": "8 Übungsdurchgänge starten",
        "Skip task": "Aufgabe überspringen",
        "Get ready …": "Gleich geht es los …",
        "Practice trial ": "Übungsdurchgang ",
        " of 8": " von 8",
        "Trial ": "Durchgang ",
        " of 64": " von 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "Passend",
        "This T was shown": "Dieses T war zu sehen",
        "This T was shown:": "Dieses T war zu sehen:",
        "No answer recorded": "Keine Antwort erfasst",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "Die Übung ist vorbei. Es folgen 64 Durchgänge mit einer kurzen Pause nach 32, jetzt ohne Rückmeldung.",
        "Start 64 trials": "64 Durchgänge starten",
        "Short break. Continue when you are ready.": "Kurze Pause. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Die kurze Anzeige konnte gerade nicht zuverlässig dargestellt werden. Schließe andere aktive Fenster oder versuche die Aufgabe auf einem anderen Gerät.",
        "Turn off power-saving mode.": "Schalte den Energiesparmodus aus.",
        "Try again": "Erneut versuchen",
        "Skip today": "Heute überspringen",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Die kurze Anzeige lief gerade unregelmäßig. Schließe andere Fenster, schalte den Energiesparmodus aus und lass diese Seite im Vordergrund.",
        "Continue when you are ready.": "Weiter, sobald du bereit bist.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während eines Durchgangs Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Durchgang wird nicht gewertet. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Dieser Durchgang wird nicht gewertet. Weiter, sobald du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Weiter, sobald du bereit bist.",
        "To continue, set the zoom back to how it was when this block began.": "Um weiterzumachen, stelle den Zoom wieder so ein wie zu Beginn dieses Blocks.",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "Visuelle Maskierung: Rückwärts-Mustermaske",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        "Correct identifications without a mask:": "Richtig erkannt ohne Maske:",
        ", with the mask right after the T (ISI 0):": ", mit der Maske direkt nach dem T (ISI 0):",
        ". Your difference:": ". Dein Unterschied:",
        "points. The values describe this run only.": "Punkte. Die Werte beschreiben nur diesen Durchgang.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "Die Anzeige lieferte weniger als 50 Bildwechsel pro Sekunde; das kurze T ließ sich deshalb nicht zuverlässig darstellen, und die Aufgabe endete vorzeitig.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "Für einen Vergleich sind in jeder Bedingung mindestens 12 gültige Antworten nötig, davon mindestens 2 für jede Richtung.",
        "The task was ended early.": "Die Aufgabe wurde vorzeitig beendet.",
        "Difference": "Unterschied",
        "points": "Punkte",
        "without a mask minus ISI 0": "ohne Maske minus ISI 0",
        "Valid answers": "Gültige Antworten",
        "of": "von",
        "No answer in time": "Keine Antwort in der Zeit",
        "Technical failures": "Technische Ausfälle",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "Deine Antworten je Bedingung: Anteil richtig, gültige Antworten der gezeigten Durchgänge, keine Antwort innerhalb von 2 Sekunden, technisch gestörte Durchgänge (ISI: der Abstand vom Ende des T bis zur Maske).",
        "Condition": "Bedingung",
        "Correct": "Richtig",
        "Valid": "Gültig",
        "No answer": "Keine Antwort",
        "Technical": "Technisch",
        "No mask": "Ohne Maske",
        // the ISI names stay the same in German
        "ISI 0\u00a0ms": "ISI 0\u00a0ms",
        "ISI 50\u00a0ms": "ISI 50\u00a0ms",
        "ISI 150\u00a0ms": "ISI 150\u00a0ms",
        "With four answer options, guessing alone gives about 25\u00a0% correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "Bei vier Antwortmöglichkeiten ergibt bloßes Raten etwa 25\u00a0% richtige Antworten. Der Anteil einer Bedingung ist das Mittel ihrer vier Richtungen; Antworten nach 2 Sekunden und technisch gestörte Durchgänge zählen nicht."
    })
} satisfies TaskRuntimeCopyEntry
