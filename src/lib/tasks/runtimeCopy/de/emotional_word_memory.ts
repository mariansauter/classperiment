import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "Eine Wortliste merken",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "Gleich siehst du einzelne Wörter. Versuche, sie dir zu merken. Nach einer kurzen Zwischenaufgabe gibst du alle Wörter ein, an die du dich noch erinnerst. Die Reihenfolge ist frei.",
        "Please do not take notes.": "Bitte mach dir keine Notizen.",
        "First you practise with two words and 10 seconds of typing.": "Zuerst übst du mit zwei Wörtern und 10 Sekunden zum Eintippen.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "Lass diese Seite im Vordergrund, solange die Wörter und die Ziffern zu sehen sind. Die Erklärung und Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 Übungswörter, dann 36 Wörter, zehn Ziffern und 90 Sekunden zum Eintippen"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "Erinnertes Wort",
        "Add": "Hinzufügen",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "Einige Wörter beziehen sich auf Gefahr oder unangenehme Gefühle. Du kannst diese Aufgabe überspringen oder jederzeit beenden.",
        "First a short practice: two words, then 10 seconds to type them.": "Zuerst eine kurze Übung: zwei Wörter, dann 10 Sekunden, um sie einzutippen.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        // the digits
        "Even or odd?": "Gerade oder ungerade?",
        "even": "gerade",
        "odd": "ungerade",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "Restzeit: ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "Gib jeweils ein Wort ein und bestätige es mit Enter oder ‚Hinzufügen‘. Du kannst Einträge bis zum Ende der Zeit entfernen oder korrigieren.",
        "Remove": "Entfernen",
        "Your entries": "Deine Einträge",
        "Your entries have been recorded.": "Deine Eingaben wurden gespeichert.",
        "Added: ": "Hinzugefügt: ",
        "Please enter one word per entry.": "Bitte gib pro Eintrag ein Wort ein.",
        "At most 40 characters per entry.": "Höchstens 40 Zeichen pro Eintrag.",
        "This word is already in your list.": "Dieses Wort steht schon in deiner Liste.",
        "Input limit reached: 40 entries.": "Eingabegrenze erreicht: 40 Einträge.",
        "Finish recall": "Abruf abschließen",
        "Finish the recall now? You cannot enter more words afterwards.": "Abruf jetzt abschließen? Danach kannst du keine Wörter mehr eingeben.",
        "Keep typing": "Weiter eingeben",
        "Finish": "Abschließen",
        "Your recall took": "Dein Abruf dauerte",
        " seconds": " Sekunden",
        " second": " Sekunde",
        "Time is up.": "Zeit ist um.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "Die Übung wurde angehalten. Die zwei Übungswörter werden noch einmal gezeigt. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        "The practice is over. The word list follows now.": "Die Übung ist vorbei. Jetzt folgt die Wortliste.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "Danach erscheinen zehn Ziffern, je 3 Sekunden lang. Entscheide bei jeder Ziffer, ob sie gerade oder ungerade ist. Dann hast du 90 Sekunden, um die Wörter einzugeben.",
        "Even: left button or F. Odd: right button or J.": "Gerade: linke Schaltfläche oder F. Ungerade: rechte Schaltfläche oder J.",
        "Even: left button. Odd: right button.": "Gerade: linke Schaltfläche. Ungerade: rechte Schaltfläche.",
        "Keep this page in front while the words and the digits are shown.": "Lass diese Seite im Vordergrund, solange die Wörter und die Ziffern zu sehen sind.",
        "Start the word list": "Wortliste starten",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "Die Wortliste wurde unterbrochen; dieser Abruf geht nicht in den Klassenvergleich ein.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "Die Ziffernaufgabe wurde unterbrochen; dieser Abruf geht nicht in den Klassenvergleich ein.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "Die Liste wird nicht noch einmal gezeigt. Die Ziffern und der Abruf folgen; du siehst dein eigenes Ergebnis.",
        "The remaining digits and the recall follow; you will see your own result.": "Die übrigen Ziffern und der Abruf folgen; du siehst dein eigenes Ergebnis.",
        "The recall follows; you will see your own result.": "Der Abruf folgt; du siehst dein eigenes Ergebnis.",
        // "End task" (the platform's EndTaskControl)
        "End task": "Aufgabe beenden",
        "End the task now? Your answers so far are then not evaluated.": "Aufgabe jetzt beenden? Deine bisherigen Antworten werden dann nicht ausgewertet.",
        "Continue the task": "Aufgabe fortsetzen",
        "End the task": "Aufgabe beenden",
        "The task ends after the current word or digit.": "Die Aufgabe endet nach dem aktuellen Wort oder der aktuellen Ziffer."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "Negativ / Bedrohung",
        "Neutral / tools": "Neutral / Werkzeug",
        "Neutral / mixed": "Neutral / gemischt",
        "(recalled)": "(erinnert)",
        "Emotional word memory and semantic relatedness": "Emotionales Wortgedächtnis: Emotion und Zusammenhang",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "You ended the task early. No result was computed.": "Du hast die Aufgabe vorzeitig beendet. Es wurde kein Ergebnis berechnet.",
        "The word list was interrupted; this recall is not part of the class comparison.": "Die Wortliste wurde unterbrochen; dieser Abruf geht nicht in den Klassenvergleich ein.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "Die Ziffernaufgabe wurde unterbrochen; dieser Abruf geht nicht in den Klassenvergleich ein.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Dieser Durchgang wiederholt einen früheren Start auf diesem Gerät. Er wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "Your difference, negative minus tool words: ": "Dein Unterschied, negative minus Werkzeugwörter: ",
        " points.": " Punkte.",
        "Descriptive comparisons: negative minus mixed words": "Beschreibende Vergleiche: negative minus gemischte Wörter",
        " points, tool minus mixed words": " Punkte, Werkzeug- minus gemischte Wörter",
        "With twelve words per group, each value moves in steps of about 8 points.": "Bei zwölf Wörtern je Gruppe ändert sich jeder Wert in Schritten von etwa 8 Punkten.",
        " of 12": " von 12",
        "Your recall took": "Dein Abruf dauerte",
        " seconds": " Sekunden",
        " second": " Sekunde",
        " (finished early)": " (vorzeitig abgeschlossen)",
        "Other entries (counted, not kept):": "Andere Einträge (gezählt, nicht gespeichert):",
        "; repeated entries of a word:": "; wiederholte Eingaben eines Wortes:",
        "You did not enter any words. Your recall counts as 0\u00a0%.": "Du hast keine Wörter eingegeben. Dein Abruf zählt als 0\u00a0%.",
        "The three word groups": "Die drei Wortgruppen",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "Ein Unterschied kann mit emotionalem Inhalt, Zusammengehörigkeit, Bekanntheit oder Eigenschaften einzelner Wörter zusammenhängen. Die Werkzeuggruppe bietet einen thematisch zusammenhängenden neutralen Vergleich. Die Wörter dieser Lehrfassung wurden dafür noch nicht normiert.",
        "Ticked and bold: the words you recalled.": "Mit Haken und fett: die Wörter, die du erinnert hast.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "Diese Aufgabe ist eine eigene Kurzfassung mit sofortigem Abruf. Langzeitgedächtnis, emotionale Konsolidierung und individuelle psychische Merkmale lassen sich daraus nicht beurteilen.",
        // the projector's panel (rendered with this section)
        "German word list": "Deutsche Wortliste",
        "English word list": "Englische Wortliste"
    })
} satisfies TaskRuntimeCopyEntry
