import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "Wörter in Farbe",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "Drücke die Taste oder tippe auf das Feld für die Schriftfarbe. Reagiere möglichst schnell und richtig. Die Bedeutung des Wortes ist für deine Antwort unwichtig.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "Vier feste Felder von links nach rechts: Blau, Grün, Orange, Violett (Tasten F, G, H, J). Ihre Positionen bleiben immer gleich.",
        "Blue": "Blau",
        "Green": "Grün",
        "Orange": "Orange",
        "Violet": "Violett",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "Zuerst 12 Übungsdurchgänge mit ####, dann vier Blöcke mit Wörtern, mit einer kurzen automatischen Pause nach jedem der ersten drei.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "Trials gesamt: 12 Übungstrials, danach 96 in 4 Blöcken"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "Blau",
        "Green": "Grün",
        "Orange": "Orange",
        "Violet": "Violett",
        "Font colour": "Schriftfarbe",
        // the progress lines
        "Block ": "Block ",
        " of 4": " von 4",
        "Practice": "Übung",
        "Trial ": "Durchgang ",
        " of 12": " von 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "In dieser Aufgabe kommen auch unangenehme Wörter vor, zum Beispiel zu Gefahr und Verlust. Du kannst die Teilnahme jederzeit beenden.",
        "First 12 practice trials with ####, then four blocks with words.": "Zuerst 12 Übungsdurchgänge mit ####, dann vier Blöcke mit Wörtern.",
        "Can you tell the four font colours apart here?": "Kannst du die vier Schriftfarben hier sicher unterscheiden?",
        "Yes, start practice": "Ja, Übung starten",
        "Skip today": "Heute überspringen",
        // the specification's practice feedback
        "Correct": "Richtig",
        "Other colour": "Andere Farbe",
        "Please answer faster": "Bitte schneller antworten",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " von 4 geschafft",
        "The next block starts in": "Der nächste Block beginnt in",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "Die Aufgabe wurde unterbrochen, weil die Seite im Hintergrund war oder ein anderes Fenster vorne lag. Mach weiter, wenn du bereit bist.",
        "Continue": "Weiter",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "Die Übung ist vorbei. Jetzt erscheinen Wörter. Reagiere weiter nur auf die Schriftfarbe. Im Hauptteil gibt es keine Rückmeldung.",
        "Start main part": "Hauptteil starten",
        "Please check the colour keys again. You can repeat the practice once.": "Bitte prüfe die Farbtasten noch einmal. Du kannst die Übung einmal wiederholen.",
        "Repeat practice": "Übung wiederholen",
        "Please check the colour keys again before you start.": "Bitte prüfe die Farbtasten noch einmal, bevor du beginnst.",
        "Done. Thank you.": "Fertig. Danke.",
        // "End task" and its question
        "End task": "Aufgabe beenden",
        "The run will remain incomplete and is not part of the comparison. End the task?": "Die Runde bleibt unvollständig und geht nicht in den Vergleich ein. Aufgabe beenden?",
        "The question about ending follows after this trial.": "Die Frage zum Beenden folgt nach diesem Durchgang."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "Emotionale Stroop-Aufgabe: Farben benennen",
        "You skipped the task today. You can still take part in the discussion.": "Du hast die Aufgabe heute übersprungen. Du kannst trotzdem an der Besprechung teilnehmen.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "Du hast die Aufgabe vorzeitig beendet. Diese Runde ist unvollständig und geht nicht in den Vergleich ein.",
        "Your observed difference is": "Dein beobachteter Unterschied beträgt",
        ": negative minus neutral words.": ": negative minus neutrale Wörter.",
        "A single run varies a lot; it is not a test result.": "Eine einzelne Runde schwankt stark; sie ist kein Testergebnis.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "Zu wenige richtige und zeitlich verwertbare Antworten für diesen Vergleich.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Diese Runde folgt auf einen früheren Start auf diesem Gerät. Sie wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "Difference": "Unterschied",
        "negative minus neutral words": "negative minus neutrale Wörter",
        "Negative words": "Negative Wörter",
        "Neutral words": "Neutrale Wörter",
        "Errors:": "Fehler:",
        "Your four blocks in the order shown": "Deine vier Blöcke in der gezeigten Reihenfolge",
        "Block": "Block",
        "Words": "Wörter",
        "Median": "Median",
        "Correct of 24": "Richtig von 24",
        "Usable times": "Verwertbare Zeiten",
        "Not shown": "Nicht gezeigt",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "Verwertbare Zeiten sind richtige Antworten von 200 bis 1.800 ms in Durchgängen ohne Unterbrechung. Ein Block zählt mit mindestens 18 von 24 richtigen Antworten und mindestens 12 verwertbaren Zeiten; deine Werte brauchen alle vier Blöcke.",
        "Errors: another colour or no answer in time.": "Fehler: eine andere Farbe oder keine Antwort in der Zeit."
    })
} satisfies TaskRuntimeCopyEntry
