import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "Ziffernspanne",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "Du siehst kurze Zahlenfolgen, eine Ziffer nach der anderen. Merke dir die Ziffern und ihre Reihenfolge.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "Sobald das Eingabefeld erscheint, gib die ganze Folge mit den Bildschirmtasten ein. Mit Letzte Ziffer löschen korrigierst du einen Fehler. Tippe auf Absenden, wenn du fertig bist.",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "Sobald das Eingabefeld erscheint, gib die ganze Folge mit den Zahlentasten oder den Bildschirmtasten ein. Mit Letzte Ziffer löschen oder der Rücktaste korrigierst du einen Fehler. Bestätige mit Absenden oder Enter.",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "Wenn die Zeit abläuft, wird deine bis dahin eingegebene Folge automatisch gewertet. Verwende keine Notizen. Für jede Länge bekommst du zwei verschiedene Folgen.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "In einer Richtung gibst du die Ziffern in derselben Reihenfolge ein, in der anderen in umgekehrter Reihenfolge. Jede Richtung beginnt mit einer kurzen Übungsfolge.",
        "You enter the digits in the same order. A short practice sequence comes first.": "Du gibst die Ziffern in derselben Reihenfolge ein. Zuerst kommt eine kurze Übungsfolge.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "Du gibst die Ziffern in umgekehrter Reihenfolge ein. Zuerst kommt eine kurze Übungsfolge.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "Du siehst kurze Ziffernfolgen, jeweils Ziffer für Ziffer.",
        "Some trials ask you to repeat them ": "In manchen Durchgängen sollst du sie ",
        "forward": "vorwärts",
        "; others ask you to repeat them ": " wiederholen; in anderen ",
        "backward": "rückwärts",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "Gib nach jeder Sequenz die Ziffern mit der Bildschirmtastatur oder den Zahlentasten ein und tippe anschließend auf ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "Gib nach jeder Sequenz die Ziffern durch Tippen auf die Bildschirmtastatur ein und tippe anschließend auf ",
        " or press ": " oder drücke ",
        "Enter": "Enter",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "Absenden"
    }, {
        "Total sequences: up to ": "Folgen gesamt: bis zu "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "Gib die Ziffern in derselben Reihenfolge wieder. Beispiel: 4–1–8 wird zu 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "Gib die Ziffern in umgekehrter Reihenfolge wieder. Beispiel: 6–2 wird zu 2–6.",
        "First a practice sequence. It is not scored.": "Zuerst eine Übungsfolge. Sie wird nicht gewertet.",
        "Start practice": "Übung starten",
        "Practice complete.": "Übung beendet.",
        "Start this direction": "Diese Richtung starten",
        "Recall forward": "Vorwärts wiedergeben",
        "Recall backward": "Rückwärts wiedergeben",
        "Same order as shown.": "Dieselbe Reihenfolge wie gezeigt.",
        "Reverse order: the last digit first.": "Umgekehrte Reihenfolge: die letzte Ziffer zuerst.",
        "Enter the entire sequence": "Ganze Zahlenfolge eingeben",
        "Delete last digit": "Letzte Ziffer löschen",
        "I do not remember": "Weiß ich nicht",
        "Enter a sequence or choose I do not remember.": "Gib eine Folge ein oder wähle Weiß ich nicht.",
        "Sequence complete – submit now or correct it.": "Folge vollständig – jetzt absenden oder korrigieren.",
        "Time is up; response recorded.": "Die Zeit ist um; deine Eingabe wurde gespeichert.",
        "Paused.": "Pausiert.",
        "The sequence was interrupted. A new sequence of the same length follows.": "Die Folge wurde unterbrochen. Es folgt eine neue Folge derselben Länge.",
        "The sequence was interrupted again. This direction ends here.": "Die Folge wurde erneut unterbrochen. Diese Richtung endet hier."
    }),
    summary: section({
        "Correct Sequences": "Richtige Folgen",
        "Timeouts and Replacements": "Zeitüberschreitungen und Ersatzfolgen",
        "Correct by Length": "Richtig je Länge",
        "no sequence correct": "keine Folge richtig",
        "longest length mastered": "längste Länge geschafft",
        "not administered": "nicht durchgeführt",
        "incomplete: provisional": "unvollständig: vorläufig",
        "below ": "unter ",
        "at least ": "mindestens ",
        "Forward: ": "Vorwärts: ",
        "Backward: ": "Rückwärts: ",
        "Time ran out: ": "Zeit abgelaufen: ",
        "Replaced sequences: ": "Ersetzte Folgen: "
    }, {
        " of ": " von "
    })
} satisfies TaskRuntimeCopyEntry
