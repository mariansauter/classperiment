import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "Wort oder Nichtwort?",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "Du siehst jeweils kurz zwei Zeichenfolgen nacheinander. Entscheide nur bei der zweiten Zeichenfolge, ob sie ein echtes Wort ist.",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "Schau auf das Pluszeichen in der Mitte. Zuerst erscheint kurz ein Wort, danach die Zeichenfolge, auf die du antwortest. Wähle Wort, wenn diese zweite Zeichenfolge ein echtes Wort ist. Wähle Nichtwort, wenn sie kein echtes Wort ist. Antworte möglichst schnell und richtig. Du musst dir nichts merken.",
        "Use the left button for Word and the right button for Nonword.": "Benutze die linke Fläche für Wort und die rechte für Nichtwort.",
        "Place one finger on F for Word and one on J for Nonword.": "Lege einen Finger auf F für Wort und einen auf J für Nichtwort.",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Zuerst kommen 12 Übungsdurchgänge mit Rückmeldung. Danach folgen 96 Testdurchgänge.",
        "Total trials: 96 in 3 blocks": "Durchgänge gesamt: 96 in 3 Blöcken",
        "Word": "Wort", "Nonword": "Nichtwort", "Left": "Links", "Right": "Rechts",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "Kissen", "marpel": "Marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Zuerst kommen 12 Übungsdurchgänge mit Rückmeldung. Danach folgen 96 Testdurchgänge.",
        "Start practice": "Übung starten",
        "Skip today": "Heute auslassen",
        "Practice": "Übung",
        "Correct": "Richtig",
        "Too slow": "Zu langsam",
        "Wrong – word": "Falsch – Wort",
        "Wrong – nonword": "Falsch – Nichtwort",
        "The task paused while the page was in the background. Continue when you are ready.": "Die Aufgabe wurde angehalten, während die Seite im Hintergrund war. Weiter, sobald du bereit bist.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "Die Übung ist beendet. Im Test gibt es keine Rückmeldung nach einzelnen Antworten. Die Tasten und Flächen bleiben gleich.",
        "Start test": "Test starten",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "Bitte prüfe die Zuordnung: F / links bedeutet Wort; J / rechts bedeutet Nichtwort.",
        "Repeat practice once": "Übung einmal wiederholen",
        "The task does not fit safely today. You can follow the class discussion.": "Die Aufgabe passt heute noch nicht sicher. Du kannst die Klassenbesprechung mitverfolgen.",
        "Short break. Continue when you are ready.": "Kurze Pause. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        "Done. Thank you.": "Geschafft. Danke!",
        "Word": "Wort", "Nonword": "Nichtwort", "Left": "Links", "Right": "Rechts",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "Kissen", "marpel": "Marpel",
        "Block ": "Block ",
        " of 3": " von 3",
        " of 96": " von 96",
        " of 12": " von 12",
        "Trial ": "Durchgang "
    }),
    summary: section({
        "Semantic priming": "Semantisches Priming",
        "Priming effect": "Primingeffekt",
        "unrelated − related": "unverwandt − verwandt",
        "run skipped": "Durchlauf ausgelassen",
        "practice not passed": "Übung nicht bestanden",
        "too few usable responses": "zu wenige verwertbare Antworten",
        "accuracy below 80 %": "Genauigkeit unter 80 %",
        "Related": "Verwandt",
        "Unrelated": "Unverwandt",
        "Accuracy": "Genauigkeit",
        "Accuracy:": "Genauigkeit:",
        "Nonwords": "Nichtwörter",
        "Overall accuracy": "Genauigkeit gesamt",
        "Timeouts: ": "Zeitüberschreitungen: "
    })
} satisfies TaskRuntimeCopyEntry
