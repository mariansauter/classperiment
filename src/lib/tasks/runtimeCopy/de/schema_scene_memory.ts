import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "Ein Raum und seine Gegenstände",
        "Look at the room carefully. A few short tasks follow.": "Sieh dir den Raum aufmerksam an. Anschließend folgen einige kurze Aufgaben.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "Zuerst zeigt eine kurze Größenprüfung, wie groß der Raum erscheinen wird; beantworte sie mit den Schaltflächen auf dem Bildschirm.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "Später antwortest du mit zwei Schaltflächen auf dem Bildschirm oder mit den Tasten F und J.",
        "Later you answer with two buttons on the screen.": "Später antwortest du mit zwei Schaltflächen auf dem Bildschirm.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Lass diese Seite im Vordergrund, solange der Raum zu sehen ist: Wird die Seite verdeckt, kommt ein anderes Fenster nach vorn oder verändert sich das Fenster, endet der Durchgang. Die Erklärung und Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "A size check, a room for 30 seconds, then a few short tasks": "Eine Größenprüfung, ein Raum für 30 Sekunden, dann einige kurze Aufgaben"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Gesehen: linke Schaltfläche. Nicht gesehen: rechte Schaltfläche.",
        "Not seen: left button. Seen: right button.": "Nicht gesehen: linke Schaltfläche. Gesehen: rechte Schaltfläche.",
        "Seen: left button or F. Not seen: right button or J.": "Gesehen: linke Schaltfläche oder F. Nicht gesehen: rechte Schaltfläche oder J.",
        "Not seen: left button or F. Seen: right button or J.": "Nicht gesehen: linke Schaltfläche oder F. Gesehen: rechte Schaltfläche oder J.",
        // the size check
        "Before the start: a short size check.": "Vor dem Start: eine kurze Größenprüfung.",
        "The room will be shown at this size. Can you clearly make out both objects?": "Der Raum wird in dieser Größe gezeigt. Kannst du beide Gegenstände eindeutig erkennen?",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "Bitte verwende eine größere Ansicht oder drehe dein Gerät.",
        "Please zoom the page back to its normal size before you start.": "Bitte stelle die Seite vor dem Start wieder auf die normale Größe zurück.",
        "I can clearly make out both": "Ich kann beide eindeutig erkennen",
        "Not clearly": "Nicht eindeutig",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "Der Raum wird jetzt 30 Sekunden lang gezeigt. Sieh ihn dir aufmerksam an.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "Danach folgen zehn Ziffern, alle 3 Sekunden eine. Entscheide für jede Ziffer, ob sie gerade oder ungerade ist.",
        "Even: left button or F. Odd: right button or J.": "Gerade: linke Schaltfläche oder F. Ungerade: rechte Schaltfläche oder J.",
        "Even: left button. Odd: right button.": "Gerade: linke Schaltfläche. Ungerade: rechte Schaltfläche.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "Lass diese Seite im Vordergrund, solange der Raum zu sehen ist; sonst endet der Durchgang.",
        "Show the room": "Raum zeigen",
        // the picture's neutral accessible name
        "Picture of a room": "Bild eines Raums",
        // the digits
        "Even or odd?": "Gerade oder ungerade?",
        "even": "gerade",
        "odd": "ungerade",
        // the test
        "Object ": "Gegenstand ",
        " of 16": " von 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "War dieser Gegenstand im Bild zu sehen?",
        "Seen": "Gesehen",
        "Not seen": "Nicht gesehen",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "Entscheide für jeden Gegenstand, ob er im Bild zu sehen war. Antworte nach deiner Erinnerung. Du kannst das Bild jetzt nicht erneut ansehen.",
        "You have up to 6 seconds for each object.": "Für jeden Gegenstand hast du bis zu 6 Sekunden Zeit.",
        "Start": "Starten",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "Die Seite war im Hintergrund oder ein anderes Fenster war im Vordergrund. Dieser Gegenstand wird nicht gewertet und nicht erneut gezeigt. Fahre fort, sobald du bereit bist.",
        "Continue": "Fortsetzen",
        "Run interrupted": "Durchgang unterbrochen",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "Während der Raum zu sehen war, wurde die Seite verdeckt, kam ein anderes Fenster nach vorn oder hat sich die Ansicht verändert. Dieser Durchgang wird als unterbrochen gespeichert und geht nicht in die Klassenergebnisse ein; der Raum wird nicht erneut gezeigt.",
        "OK": "OK",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "Schemagetriebenes Szenengedächtnis: Was stand im Büro?",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "Durchgang unterbrochen: Während der Raum zu sehen war, wurde die Seite verdeckt, kam ein anderes Fenster nach vorn oder hat sich die Ansicht verändert. Dieser Durchgang wird nicht ausgewertet und geht nicht in die Klassenergebnisse ein.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Diese Teilnahme wiederholt einen früheren Start auf diesem Gerät. Sie wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "Dein Unterschied bei den falschen Wiedererkennungen (fehlende bürotypische minus fehlende ungewöhnliche Gegenstände): ",
        " points.": " Punkte.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "Mit vier Gegenständen je Art verändert sich dieser Wert in groben Schritten und ist sehr unsicher.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "Für den Vergleich fehlen Antworten auf mehrere Gegenstände.",
        // the four cells
        "In the picture: judged as seen": "Im Bild: als gesehen bewertet",
        "Not in the picture: judged as seen": "Nicht im Bild: als gesehen bewertet",
        "Office-typical objects": "Bürotypische Gegenstände",
        "Unusual objects": "Ungewöhnliche Gegenstände",
        " of ": " von ",
        "no valid answer": "keine gültige Antwort",
        "No answer in time:": "Keine Antwort in der Zeit:",
        " of 16": " von 16",
        "Not counted after an interruption:": "Nach einer Unterbrechung nicht gewertet:",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "Die beiden Bilder enthielten unterschiedliche Gegenstände. So lässt sich für jeden Gegenstand vergleichen, wie häufig er bei tatsächlicher Anwesenheit oder Abwesenheit erinnert wurde.",
        "Picture A": "Bild A",
        "Picture B": "Bild B",
        "your picture": "dein Bild",
        "Office-typical: ": "Bürotypisch: ",
        "Unusual: ": "Ungewöhnlich: ",
        "Object": "Gegenstand",
        "In picture": "Im Bild",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "Hinterlegte Zeilen: Gegenstände in deinem Bild. Fett gesetzte Antworten: als gesehen bewertet, obwohl der Gegenstand in deinem Bild fehlte.",
        "Your answer": "Deine Antwort",
        "office-typical": "bürotypisch",
        "unusual": "ungewöhnlich",
        "Seen": "Gesehen",
        "Not seen": "Nicht gesehen",
        "No answer in time": "Keine Antwort in der Zeit",
        "Not counted (interruption)": "Nicht gewertet (Unterbrechung)",
        "not asked": "nicht abgefragt"
    })
} satisfies TaskRuntimeCopyEntry
