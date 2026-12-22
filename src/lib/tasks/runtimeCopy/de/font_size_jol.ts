import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "Wörter lernen und einschätzen",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "Du siehst gleich 24 Wörter einzeln. Merke dir möglichst viele. Nach jedem Wort schätzt du, wie wahrscheinlich es ist, dass du dieses Wort am Ende selbst aufschreiben kannst. Wähle einen Wert zwischen 0 % und 100 %.",
        "You will then have one minute to type the words you remember in any order.": "Danach hast du eine Minute Zeit, die erinnerten Wörter in beliebiger Reihenfolge einzugeben.",
        "You will then have 45 seconds to type the words you remember in any order.": "Danach hast du 45 Sekunden Zeit, die erinnerten Wörter in beliebiger Reihenfolge einzugeben.",
        "Please do not take notes.": "Bitte verwende keine Notizen.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "Zuerst übst du mit zwei Wörtern und 10 Sekunden zum Eintippen. Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "2 practice words, then 24 words and one recall": "2 Übungswörter, dann 24 Wörter und ein Abruf"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "Zuerst eine kurze Übung: zwei Wörter, nach jedem deine Einschätzung, danach 10 Sekunden zum Eintippen.",
        "Start practice": "Übung starten",
        "Practice word ": "Übungswort ",
        " of 2": " von 2",
        "Word ": "Wort ",
        " of 24": " von 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "Wie wahrscheinlich wirst du dich am Ende an dieses Wort erinnern?",
        "0% – certainly not": "0 % – sicher nicht",
        "100% – certainly": "100 % – sicher",
        "Choose a value within 5 seconds. The bar shows the time left.": "Wähle innerhalb von 5 Sekunden einen Wert. Der Balken zeigt die verbleibende Zeit.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "Gib alle erinnerten Wörter ein – in beliebiger Reihenfolge. Drücke nach jedem Wort Enter oder wähle Hinzufügen. Deine bisherigen Einträge bleiben sichtbar.",
        "Remaining: ": "Verbleibend: ",
        "Remembered word": "Erinnertes Wort",
        "Add": "Hinzufügen",
        "Remove": "Entfernen",
        "Your entries": "Deine Einträge",
        "Time is up. Your entries have been recorded.": "Zeit abgelaufen. Deine Einträge wurden übernommen.",
        "Added: ": "Hinzugefügt: ",
        "Please enter one word per entry.": "Bitte gib ein Wort pro Eintrag ein.",
        "At most 40 characters per entry.": "Höchstens 40 Zeichen pro Eintrag.",
        "This word is already in your list.": "Dieses Wort steht bereits in deiner Liste.",
        "Input limit reached: 40 entries.": "Eingabegrenze erreicht: 40 Einträge.",
        "The practice is over. Next come the 24 words, then the recall.": "Die Übung ist beendet. Jetzt folgen die 24 Wörter, danach der Abruf.",
        "Start main task": "Hauptaufgabe starten",
        "Run interrupted": "Durchlauf unterbrochen",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "Während der Aufgabe war die Seite verdeckt, oder Fenstergröße oder Zoom haben sich geändert. Dieser Durchlauf wird als unterbrochen gespeichert und geht nicht in die Klassenergebnisse ein.",
        "Continue": "Weiter"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "Metagedächtnis: Schriftgröße und Lernurteile",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "Durchlauf unterbrochen: Dieser Durchlauf wird nicht ausgewertet und geht nicht in die Klassenergebnisse ein.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "Dieser Durchlauf wiederholt einen früheren Start auf diesem Gerät. Er wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "There are too few ratings in one or both font sizes to compare expectations.": "Für den Erwartungsvergleich fehlen ausreichend viele Einschätzungen in beiden Schriftgrößen.",
        "You did not enter any words. The recall rate is 0 %.": "Du hast kein Wort eingetragen. Die Abrufquote beträgt 0 %.",
        "Expectation: large − small": "Erwartung: groß − klein",
        "Recall: large − small": "Abruf: groß − klein",
        "pts": "Pkt.",
        "mean rating, large minus small print": "mittlere Einschätzung, große minus kleine Schrift",
        "recalled share, large minus small print": "erinnerter Anteil, große minus kleine Schrift",
        "Small print": "Kleine Schrift",
        "Large print": "Große Schrift",
        "mean rating; recalled": "mittlere Einschätzung; erinnert",
        "of 12": "von 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "Einschätzung minus Abruf bei den eingeschätzten Wörtern (Über- oder Unterschätzung): kleine Schrift",
        ", large print": ", große Schrift",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "Das beschreibt deinen Durchgang. Ein kurzer Durchgang mit 24 Wörtern schwankt stark; der Klassenvergleich sagt mehr.",
        "Show the words": "Wörter anzeigen",
        "Word": "Wort",
        "Print": "Schrift",
        "Your rating": "Deine Einschätzung",
        "Recalled": "Erinnert",
        "large": "groß",
        "small": "klein",
        "none": "keine",
        "yes": "ja",
        "with a typo": "mit Tippfehler",
        "no": "nein",
        "Other entries are counted but not kept.": "Andere Einträge werden gezählt, aber nicht gespeichert."
    })
} satisfies TaskRuntimeCopyEntry
