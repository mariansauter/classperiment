import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "Form und Pfeil",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "In jedem Durchgang erscheinen zwei Zeichen kurz nacheinander: zuerst links eine Form, dann rechts ein Pfeil. Beantworte beide – immer zuerst die Form, dann den Pfeil.",
        "Shape with your left hand: D for a circle, F for a square.": "Form mit der linken Hand: D für einen Kreis, F für ein Quadrat.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "Pfeil mit der rechten Hand: J für einen Pfeil nach links, K für einen Pfeil nach rechts.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "Auf dem Handy hältst du das Gerät aufrecht und tippst die Form mit dem linken und den Pfeil mit dem rechten Daumen an. Am Laptop nutze bitte die Tasten, nicht die Maus.",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "Antworte auf die Form, sobald sie erscheint, und warte nicht auf den Pfeil. Antworte dann so schnell und genau wie möglich auf den Pfeil.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "Zuerst übst du 8 Durchgänge mit Rückmeldung. Danach folgen 80 Durchgänge in zwei Blöcken mit einer kurzen Pause. Alles zusammen dauert etwa 4 Minuten."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "Übung · Durchgang ",
        " of 8": " von 8",
        "Block ": "Block ",
        " of 2 · trial ": " von 2 · Durchgang ",
        " of 40": " von 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "Kreis (D)",
        "Square (F)": "Quadrat (F)",
        "Arrow pointing left (J)": "Pfeil nach links (J)",
        "Arrow pointing right (K)": "Pfeil nach rechts (K)",
        // the feedback lines, verbatim
        "Correct": "Richtig",
        "Shape: wrong key": "Form: falsche Taste",
        "Arrow: wrong key": "Pfeil: falsche Taste",
        "Shape first, then the arrow": "Zuerst die Form, dann den Pfeil",
        "Too slow": "Zu langsam",
        "Too early": "Zu früh",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "Fast gleichzeitig – antworte auf die Form sofort, ohne auf den Pfeil zu warten",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "Ein Zeiger für beide Antworten zählt nicht – nutze die Tasten D, F, J, K oder zwei Finger",
        // the screens, verbatim
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        "Practice is over: ": "Die Übung ist vorbei: ",
        " of 8 trials were fully correct.": " von 8 Durchgängen waren ganz richtig.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "Jetzt beginnt der Hauptteil: 80 Durchgänge in zwei Blöcken. Rückmeldung gibt es nur noch nach Fehlern und wenn du fast gleichzeitig antwortest.",
        "Start the main part": "Hauptteil starten",
        "Repeat practice": "Übung wiederholen",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "Pause. Block 1 von 2 ist geschafft. Denk daran: Antworte auf die Form, sobald sie erscheint, und dann auf den Pfeil.",
        "Continue": "Weiter",
        "The task is paused. The last trial does not count.": "Die Aufgabe ist pausiert. Der letzte Durchgang zählt nicht.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "Die Aufgabe ist pausiert.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "Die Aufgabe ist pausiert. Sorge dafür, dass das graue Feld und die vier Antwortfelder ganz zu sehen sind.",
        "Resume": "Fortsetzen",
        "Done – thank you!": "Geschafft – danke!",
        // "End task" and its dialog, verbatim
        "End task": "Aufgabe beenden",
        "End the task? Your answers so far will then not count towards the class result.": "Aufgabe wirklich beenden? Deine bisherigen Antworten zählen dann nicht zum Klassenergebnis.",
        "Keep going": "Weitermachen",
        "End": "Beenden",
        "The question about ending appears after this trial.": "Die Frage zum Beenden erscheint nach diesem Durchgang."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "Psychologische Refraktärperiode (PRP): zwei Aufgaben kurz nacheinander",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme ist gezählt.",
        "You ended the task early. This round gives no PRP effect.": "Du hast die Aufgabe vorzeitig beendet. Diese Runde ergibt keinen PRP-Effekt.",
        "It does not count towards the class result.": "Sie zählt nicht zum Klassenergebnis.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50\u00a0ms interval": "Pfeil bei 50\u00a0ms Abstand",
        "Arrow at a 950\u00a0ms interval": "Pfeil bei 950\u00a0ms Abstand",
        "Your PRP effect": "Dein PRP-Effekt",
        "Shape at 50 / 950\u00a0ms": "Form bei 50 / 950\u00a0ms",
        "Correct: shape / arrow": "Richtig: Form / Pfeil",
        "Answered almost at the same time": "Fast gleichzeitig beantwortet",
        "missing": "fehlt",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "Deine Antwortzeiten (Median) bei den vier Abständen, jeweils ab dem eigenen Zeichen gemessen",
        "Shape (first)": "Form (zuerst)",
        "Arrow (second)": "Pfeil (danach)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "Für deinen PRP-Effekt fehlen gültige Durchgänge: Es braucht bei jedem Abstand mindestens 8 Durchgänge mit beiden Antworten richtig, zuerst die Form, nicht gleichzeitig und nicht beide mit Maus oder Stift.",
        "At a 50\u00a0ms interval you needed just as long (median, counted from the arrow's appearance) as at 950\u00a0ms.": "Bei 50\u00a0ms Abstand hast du ab dem Erscheinen des Pfeils im Median gleich lange für die Antwort gebraucht wie bei 950\u00a0ms.",
        "At a 50\u00a0ms interval you needed ": "Bei 50\u00a0ms Abstand hast du ab dem Erscheinen des Pfeils im Median ",
        "\u00a0ms longer (median, counted from the arrow's appearance) than at 950\u00a0ms.": "\u00a0ms länger für die Antwort gebraucht als bei 950\u00a0ms.",
        "\u00a0ms less (median, counted from the arrow's appearance) than at 950\u00a0ms.": "\u00a0ms weniger für die Antwort gebraucht als bei 950\u00a0ms.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Das war eine Wiederholung auf diesem Gerät: Deine Werte stehen hier, zum Klassenergebnis zählt nur die erste Runde.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "Du hast überwiegend mit Maus oder Stift geantwortet. Ein Zeiger für beide Aufgaben verlangsamt die zweite Antwort zusätzlich.",
        "That is why this round does not count towards the class result.": "Deshalb zählt diese Runde nicht zum Klassenergebnis."
    })
} satisfies TaskRuntimeCopyEntry
