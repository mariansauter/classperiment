import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "Quadrat oder Raute?",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "In der Mitte erscheint immer wieder eine Form: ein Quadrat oder eine Raute (ein auf die Spitze gestelltes Quadrat). Gib so schnell und so genau wie möglich an, welche Form du siehst: Taste F für das Quadrat, Taste J für die Raute – lass dafür je einen Zeigefinger auf F und J liegen und antworte nicht mit Maus oder Touchpad. Auf dem Handy oder Tablet tippst du auf das linke oder rechte Feld unter dem Bild; halte dafür über jedem Feld einen eigenen Finger bereit (am Handy beide Daumen). Die Form bleibt stehen, bis du antwortest, höchstens 1,5 Sekunden; der erste Druck zählt.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Zuerst übst du 8 Durchgänge mit Rückmeldung. Danach folgen zwei Teile mit je 84 Durchgängen und einer kurzen Pause dazwischen. Alles zusammen dauert etwa 4 Minuten.",
        "8 practice trials, then 2 parts of 84 trials each": "8 Übungsdurchgänge, dann 2 Teile mit je 84 Durchgängen"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "Quadrat: Taste F oder linkes Feld",
        "Diamond: key J or right field": "Raute: Taste J oder rechtes Feld",
        // the answer fields
        "Square": "Quadrat",
        "Diamond": "Raute",
        // the progress line
        "Get ready …": "Gleich geht es los …",
        "Practice · trial ": "Übung · Durchgang ",
        " of 8": " von 8",
        "Part ": "Teil ",
        " of 2 · trial ": " von 2 · Durchgang ",
        " of 84": " von 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "In der Mitte erscheint immer wieder eine Form: ein Quadrat oder eine Raute (ein auf die Spitze gestelltes Quadrat). Gib so schnell und so genau wie möglich an, welche Form du siehst: Taste F für das Quadrat, Taste J für die Raute – lass dafür je einen Zeigefinger auf F und J liegen und antworte nicht mit Maus oder Touchpad. Auf dem Handy oder Tablet tippst du auf das linke oder rechte Feld unter dem Bild; halte dafür über jedem Feld einen eigenen Finger bereit (am Handy beide Daumen). Die Form bleibt stehen, bis du antwortest, höchstens 1,5 Sekunden; der erste Druck zählt.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Zuerst übst du 8 Durchgänge mit Rückmeldung. Danach folgen zwei Teile mit je 84 Durchgängen und einer kurzen Pause dazwischen. Alles zusammen dauert etwa 4 Minuten.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "Die Übung ist vorbei: ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " von 8 Durchgängen waren richtig. Jetzt beginnt Teil 1 mit 84 Durchgängen. Ab jetzt gibt es eine Rückmeldung nur noch, wenn du die falsche Taste drückst, zu früh oder zu langsam antwortest.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "Antworte im Hauptteil bitte nicht mit Maus, Touchpad oder Stift: am Laptop mit F und J (je ein Zeigefinger), auf Handy oder Tablet mit je einem Finger über jedem Feld.",
        "Start part 1": "Teil 1 starten",
        "Repeat practice": "Übung wiederholen",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "Pause. Teil 1 von 2 ist geschafft. Weiter, sobald du bereit bist.",
        "Start part 2": "Teil 2 starten",
        "Done – thank you!": "Geschafft – danke!",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "Richtig",
        "Wrong key – that was the square (F)": "Falsche Taste – das war das Quadrat (F)",
        "Wrong key – that was the diamond (J)": "Falsche Taste – das war die Raute (J)",
        "Wrong key": "Falsche Taste",
        "Too slow": "Zu langsam",
        "Too early": "Zu früh",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "Die Aufgabe ist pausiert.",
        "The last trial does not count.": "Der letzte Durchgang zählt nicht.",
        "Resume": "Fortsetzen",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Sorge dafür, dass das graue Feld mit beiden Antwortfeldern ganz zu sehen ist, und mache dann weiter.",
        "Continue": "Weiter",
        // "End task" and its dialog, verbatim
        "End task": "Aufgabe beenden",
        "End the task? Your answers so far will then not count towards the class result.": "Aufgabe wirklich beenden? Deine bisherigen Antworten zählen dann nicht zum Klassenergebnis.",
        "Keep going": "Weitermachen",
        "End": "Beenden",
        "The question about ending appears after this trial.": "Die Frage zum Beenden erscheint nach diesem Durchgang."
    }),
    summary: section({
        "Oddball task: rare and frequent shapes": "Oddball-Aufgabe: seltene und häufige Formen",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme ist gezählt.",
        "You ended the task early. This round gives no difference value.": "Du hast die Aufgabe vorzeitig beendet. Diese Runde ergibt keinen Unterschiedswert.",
        "It does not count towards the class result.": "Sie zählt nicht zum Klassenergebnis.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "Häufige Form",
        "Rare shape": "Seltene Form",
        "Your difference": "Dein Unterschied",
        "Right after a change of shape": "Direkt nach einem Formwechsel",
        "varies a lot: fewer trials": "schwankt stark: weniger Durchgänge",
        "Wrong key: frequent / rare": "Falsche Taste: häufig / selten",
        "Too slow / too early": "Zu langsam / zu früh",
        "missing": "fehlt",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150\u00a0ms and 1.5\u00a0s.": "Für deinen Unterschied fehlen gültige Antworten: In beiden Teilen braucht es mindestens 10 richtige Antworten auf die seltene und 40 auf die häufige Form, jeweils zwischen 150\u00a0ms und 1,5\u00a0s.",
        "Averaged over both parts, you answered the same shape ": "Dieselbe Form hast du, über beide Teile gemittelt, ",
        "\u00a0ms more slowly when it was rare than when it was frequent.": "\u00a0ms langsamer beantwortet, wenn sie selten war, als wenn sie häufig war.",
        "\u00a0ms faster when it was rare than when it was frequent.": "\u00a0ms schneller beantwortet, wenn sie selten war, als wenn sie häufig war.",
        "You answered the same shape just as fast whether it was rare or frequent.": "Dieselbe Form hast du gleich schnell beantwortet, ob sie selten oder häufig war.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "Mehr als jede zehnte deiner Antworten kam über Maus, Touchpad oder Stift. Dann kostet jeder Formwechsel eine Bewegung zum anderen Feld, und die seltene Form folgt fast immer auf die andere Form – dein Unterschied enthält deshalb auch diese Bewegungszeit.",
        "That is why it does not count towards the class result.": "Er zählt deshalb nicht zum Klassenergebnis.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "In Teil 1 war das Quadrat selten, in Teil 2 die Raute.",
        "In part 1 the diamond was rare, in part 2 the square.": "In Teil 1 war die Raute selten, in Teil 2 das Quadrat.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Das war eine Wiederholung auf diesem Gerät: Deine Werte stehen hier, zum Klassenergebnis zählt nur die erste Runde."
    })
} satisfies TaskRuntimeCopyEntry
