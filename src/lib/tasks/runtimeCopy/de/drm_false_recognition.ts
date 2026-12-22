import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "Wörter wiedererkennen",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "Du siehst zwei kurze Wortlisten. Merke dir die Wörter möglichst gut. Danach erscheinen einzelne Wörter. Entscheide jeweils, ob genau dieses Wort in einer der beiden Listen vorkam. Verwende keine Notizen. Auch wenn du unsicher bist, wähle die passendere Antwort.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "Antworte mit den Schaltflächen „Gesehen“ und „Nicht gesehen“ oder mit den Tasten F und J; welche Seite für „Gesehen“ steht, wird vor der Übung angezeigt.",
        "You have up to 6 seconds for each answer.": "Für jede Antwort hast du bis zu 6 Sekunden Zeit.",
        "You have up to 10 seconds for each answer.": "Für jede Antwort hast du bis zu 10 Sekunden Zeit.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Lass diese Seite im Vordergrund, solange die Wortlisten laufen: Wird die Seite verdeckt oder kommt ein anderes Fenster nach vorn, endet der Durchgang. Die Erklärung und Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 Übungswörter, dann 2 Listen mit je 12 Wörtern und 28 Fragen"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Gesehen: linke Schaltfläche. Nicht gesehen: rechte Schaltfläche.",
        "Not seen: left button. Seen: right button.": "Nicht gesehen: linke Schaltfläche. Gesehen: rechte Schaltfläche.",
        "Seen: left button or F. Not seen: right button or J.": "Gesehen: linke Schaltfläche oder F. Nicht gesehen: rechte Schaltfläche oder J.",
        "Not seen: left button or F. Seen: right button or J.": "Nicht gesehen: linke Schaltfläche oder F. Gesehen: rechte Schaltfläche oder J.",
        "First a short practice: two words, then two practice decisions.": "Zuerst eine kurze Übung: zwei Wörter, danach zwei Probeentscheidungen.",
        // the specification's buttons
        "Start practice": "Übung starten",
        "Start main task": "Hauptaufgabe starten",
        "Seen": "Gesehen",
        "Not seen": "Nicht gesehen",
        // the specification's screens
        "Next list": "Nächste Liste",
        "Decide now for each word whether it appeared in the two lists.": "Entscheide jetzt für jedes Wort, ob es in den beiden Listen vorkam.",
        "Question ": "Frage ",
        " of 28": " von 28",
        "No answer recorded": "Keine Antwort erfasst",
        "Practice decision ": "Probeentscheidung ",
        " of 2": " von 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "Beide Antworten wurden erfasst.",
        "One practice decision was not answered.": "Eine Probeentscheidung kam ohne Antwort.",
        "Neither practice decision was answered.": "Beide Probeentscheidungen kamen ohne Antwort.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "Jetzt folgen die zwei Wortlisten. Lass diese Seite im Vordergrund, solange sie laufen; sonst endet der Durchgang.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "Die Seite war im Hintergrund oder ein anderes Fenster war im Vordergrund. Diese Frage wird nicht gewertet und nicht erneut gezeigt. Fahre fort, sobald du bereit bist.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "Die Übung wurde angehalten, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war. Die beiden Übungswörter werden noch einmal gezeigt. Fahre fort, sobald du bereit bist.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "Die Übung wurde angehalten, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war. Diese Probeentscheidung wird noch einmal gezeigt. Fahre fort, sobald du bereit bist.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war. Fahre fort, sobald du bereit bist.",
        // the specification's neutral continue page
        "Continue": "Fortsetzen",
        "Run interrupted": "Durchgang unterbrochen",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "Die Seite wurde verdeckt oder ein anderes Fenster kam nach vorn, während die Wortlisten liefen. Dieser Durchgang wird als unterbrochen gespeichert und geht nicht in die Klassenergebnisse ein; die Listen werden nicht erneut gezeigt.",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM: Semantische Wortlisten und falsches Wiedererkennen",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "Durchgang unterbrochen: Während der Wortlisten wurde die Seite verdeckt oder ein anderes Fenster kam nach vorn. Dieser Durchgang wird nicht ausgewertet und geht nicht in die Klassenergebnisse ein.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Diese Teilnahme wiederholt einen früheren Start auf diesem Gerät. Sie wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "Your difference for the theme words (theme studied minus not studied): ": "Dein Unterschied bei den Themenwörtern (Thema gelernt minus nicht gelernt): ",
        " points.": " Punkte.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "Mit zwei Themenwörtern je Seite verändert sich dieser Wert in Schritten von 50 Punkten und ist sehr unsicher.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "Der Vergleich der Themenwörter ist unvollständig; vorhandene Antworten werden einzeln angezeigt.",
        "You did not judge either of the two theme words of the studied lists as seen.": "Du hast keines der beiden Themenwörter der gelernten Listen als gesehen bewertet.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "Gelernte Wörter erkannt",
        "New control words judged as seen": "Neue Kontrollwörter als gesehen bewertet",
        "Never-shown theme words judged as seen": "Nie gezeigte Themenwörter als gesehen bewertet",
        "Theme studied before": "Thema vorher gelernt",
        "Theme not studied before": "Thema vorher nicht gelernt",
        " of ": " von ",
        "no valid answer": "keine gültige Antwort",
        "No answer in time:": "Keine Antwort in der Zeit:",
        " of 28": " von 28",
        "Not counted after an interruption:": "Nach einer Unterbrechung nicht gewertet:",
        // the specification's resolution
        "Show the lists and test words": "Listen und Testwörter ansehen",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "Listen und Themenwörter ansehen",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "Die vier Themenwörter (markiert) wurden in keiner Liste gezeigt: Zwei gehören zu den Listen oben, zwei zu Listen, die du nicht gelernt hast.",
        "List ": "Liste ",
        " · theme word ": " · Themenwort ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "Die vier Themenwörter (markiert) wurden in keiner Liste gezeigt. Jedes Themenwort wurde einmal abgefragt: zwei nach ihrer Liste, zwei ohne sie.",
        "Word": "Wort",
        "From": "Herkunft",
        "Your answer": "Deine Antwort",
        "Theme word, never shown; list studied": "Themenwort, nie gezeigt; Liste gelernt",
        "Theme word, never shown; list not studied": "Themenwort, nie gezeigt; Liste nicht gelernt",
        "New (in neither list)": "Neu (in keiner Liste)",
        "Seen": "Gesehen",
        "Not seen": "Nicht gesehen",
        "No answer in time": "Keine Antwort in der Zeit",
        "Not counted (interruption)": "Nicht gewertet (Unterbrechung)"
    })
} satisfies TaskRuntimeCopyEntry
