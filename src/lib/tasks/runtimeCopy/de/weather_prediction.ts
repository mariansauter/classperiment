import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "Wetter aus Hinweisen vorhersagen",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "Auf jedem Bildschirm siehst du einige Karten. Sage voraus, ob danach Sonne oder Regen erscheint. Du lernst die Zusammenhänge durch die Rückmeldungen. Dieselben Karten können zu unterschiedlichem Wetter führen. Versuche deshalb, die langfristig wahrscheinlichere Vorhersage zu finden. Verwende keine Notizen.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "F steht für die linke Antwort, J für die rechte. Du kannst auch auf eine Antwort tippen. Entscheide dich auch bei Unsicherheit.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 Übungsdurchgänge, danach 112 Vorhersagen in 4 Blöcken mit einer Pause nach jedem der ersten drei"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "Sonne",
        "Rain": "Regen",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "Zuerst vier Übungsdurchgänge mit einer Sternkarte; diese werden nicht ausgewertet.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "F steht für die linke Antwort, J für die rechte. Du kannst auch auf eine Antwort tippen oder klicken.",
        "Tap the answer Sun or Rain.": "Tippe auf die Antwort Sonne oder Regen.",
        // the specification's buttons
        "Start 4 practice trials": "4 Übungsdurchgänge starten",
        "Start 112 predictions": "112 Vorhersagen starten",
        "Continue": "Weiter",
        "End task": "Aufgabe beenden",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "Übungsdurchgang ",
        " of 4": " von 4",
        "Prediction ": "Vorhersage ",
        " of 112": " von 112",
        // the specification's feedback
        "Today: Sun": "Heute: Sonne",
        "Today: Rain": "Heute: Regen",
        "Your prediction was right": "Deine Vorhersage traf zu",
        "It turned out differently today": "Heute anders ausgefallen",
        "No prediction made": "Keine Vorhersage abgegeben",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "Die Übung ist beendet. Jetzt folgen 112 Vorhersagen mit vier anderen Karten.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "Nach jeder Vorhersage siehst du das Wetter dieses Tages. Nach 28, 56 und 84 Vorhersagen gibt es eine Pause.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "Pause. Wenn du bereit bist, geht es mit „Weiter“ weiter.",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "Die Übung wurde angehalten, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war. Dieser Übungsdurchgang wird noch einmal gezeigt.",
        "Run interrupted": "Durchlauf unterbrochen",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "Die Seite war im Hintergrund, ein anderes Fenster war im Vordergrund oder die Fenstergröße oder der Zoom hat sich während einer Vorhersage geändert. Dieser Durchlauf endet deshalb hier und geht nicht in die Klassenergebnisse ein.",
        "The run will remain incomplete and will give no learning curve. End the task?": "Der Durchlauf bleibt unvollständig und ergibt keine Lernkurve. Aufgabe beenden?",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "Probabilistisches Kategorienlernen: Wettervorhersage",
        "You ended the task early. This run gives no learning curve.": "Du hast die Aufgabe vorzeitig beendet. Dieser Durchlauf ergibt keine Lernkurve.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "Der Durchlauf wurde unterbrochen: Die Seite war im Hintergrund, ein anderes Fenster war im Vordergrund oder die Fenstergröße oder der Zoom hat sich während einer Vorhersage geändert. Er geht nicht in die Klassenergebnisse ein; deine Werte beschreiben nur diesen Durchlauf.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Dieser Durchlauf folgt auf einen früheren Start auf diesem Gerät (erneute Lernerfahrung). Er wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        // the specification's figure title
        "Choice of the more frequent category": "Wahl der häufigeren Kategorie",
        "Your choices of the more frequent category per block": "Deine Wahl der häufigeren Kategorie je Block",
        "Block ": "Block ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        " of ": " von ",
        "no value": "kein Wert",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "Noch keine vollständige Lernkurve: mindestens 18 beantwortete Durchgänge ohne Gleichstand in jedem Block nötig.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "Gezählt werden die zwölf Kombinationen mit einer häufigeren Kategorie: Eine Vorhersage passt, wenn sie die Kategorie nennt, die bei diesen Karten häufiger ist – unabhängig vom Wetter dieses Tages.",
        "Block 4 minus block 1": "Block 4 minus Block 1",
        "points": "Punkte",
        "choice of the more frequent category": "Wahl der häufigeren Kategorie",
        "Hits on the actual weather": "Treffer beim tatsächlichen Wetter",
        " answered predictions": " beantworteten Vorhersagen",
        "only for a complete run with at least 84 answered predictions": "nur bei einem vollständigen Durchlauf mit mindestens 84 beantworteten Vorhersagen",
        "No prediction in time": "Keine Vorhersage in der Zeit",
        "of ": "von ",
        " predictions shown": " gezeigten Vorhersagen",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "Wer immer die häufigere Kategorie wählt (und bei den beiden 50/50-Kombinationen immer dieselbe Wahl trifft), trifft bei jeder vorbereiteten Folge genau 76 von 112 Tagen, ",
        "\u00a0%, with every prepared sequence: a good prediction can still be wrong on a single day.": "\u00a0%: Eine gute Vorhersage kann an einem einzelnen Tag trotzdem falsch liegen.",
        "On the two 50/50 combinations (16 predictions): Sun ": "Bei den beiden 50/50-Kombinationen (16 Vorhersagen): Sonne ",
        ", Rain ": ", Regen ",
        ", no prediction ": ", keine Vorhersage ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "Diese Werte beschreiben nur diesen einen Durchlauf; sie sind keine Diagnose und keine Note und messen keine Gedächtnisfähigkeit.",
        // the specification's button and the table
        "View the probability table": "Wahrscheinlichkeitstabelle ansehen",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "Jede Kombination kam achtmal vor. Die Tabelle zeigt, wie oft danach Sonne kam, welches Wetter häufiger war und wie du vorhergesagt hast. Die Karten stehen auf ihren Plätzen wie auf deinem Bildschirm.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "Jede Kombination war achtmal geplant. Die Tabelle zeigt, wie oft dafür Sonne geplant war, welches Wetter häufiger war und wie du in den bis zum Ende gezeigten Vorhersagen vorhergesagt hast. Die Karten stehen auf ihren Plätzen wie auf deinem Bildschirm.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "Kreis",
        "triangle": "Dreieck",
        "square": "Quadrat",
        "plus": "Plus",
        "Your symbols for cues 1 to 4:": "Deine Symbole für die Hinweise 1 bis 4:",
        "Cards": "Karten",
        "Sun of 8": "Sonne von 8",
        "More frequent": "Häufiger",
        "Your predictions": "Deine Vorhersagen",
        "Sun": "Sonne",
        "Rain": "Regen",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "Für diese Kombination sind beide Wetterarten gleich häufig.",
        "Sun ": "Sonne ",
        " · Rain ": " · Regen ",
        " · none ": " · keine ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "Jede Person hatte eigene Symbole für die Hinweise 1 bis 4 (24 ausgeglichene Zuordnungen); das persönliche Ergebnis zeigt die eigenen. Jede Kombination kam achtmal vor; 56 Tage waren sonnig und 56 regnerisch.",
        "Cues present": "Vorhandene Hinweise",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "Hinweis ",
        "Cues ": "Hinweise ",
        "P(sun)": "P(Sonne)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "Die Hinweise 1 und 2 sprechen für Regen, die Hinweise 3 und 4 für Sonne, 1 und 4 am stärksten. Die Gewichte −2, −1, +1 und +2 dienten nur dem Aufbau der Tabelle: P(Sonne) = (4 + Summe der Gewichte) / 8."
    })
} satisfies TaskRuntimeCopyEntry
