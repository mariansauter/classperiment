import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "Ähnliche Formen, ähnliche Erwartungen",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "Beobachte, was nach den Kreisen geschieht. Schätze bei jedem Kreis, wie wahrscheinlich danach ein Stern erscheint. Du lernst die Zusammenhänge durch die Ereignisse auf dem Bildschirm. Die Ereignisse hängen nicht von deiner Antwort ab.",
        "Tap or click one of the eleven percentages from 0 to 100\u00a0%, or move to it with the arrow keys and press Enter. Your first choice counts.": "Tippe oder klicke auf einen der elf Prozentwerte von 0 bis 100\u00a0%, oder wähle ihn mit den Pfeiltasten aus und drücke Enter. Deine erste Auswahl zählt.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 Übungsdurchgänge, eine Lernphase mit 32 Kreisen, danach ein Test mit 28 Vergleichen"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "Wie wahrscheinlich erscheint gleich ein Stern?",
        "How likely would a star be with this circle?": "Wie wahrscheinlich wäre bei diesem Kreis ein Stern?",
        "0\u00a0% – certainly no star": "0\u00a0% – sicher kein Stern",
        "100\u00a0% – certainly a star": "100\u00a0% – sicher ein Stern",
        "Star appeared": "Stern erschienen",
        "No star": "Kein Stern",
        "Your choice is saved.": "Deine Auswahl ist gespeichert.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "Zuerst zwei Übungsdurchgänge mit einem Quadrat; diese werden nicht ausgewertet.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "Tippe oder klicke auf einen Prozentwert, oder wähle ihn mit den Pfeiltasten aus und drücke Enter.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "Kreis und Skala passten gerade nicht vollständig auf den Bildschirm. Prüfe Fenstergröße und Zoom und starte dann erneut.",
        // the specification's buttons
        "Try the procedure": "Ablauf ausprobieren",
        "Start the learning phase": "Lernphase starten",
        "Start the test": "Test starten",
        "Skip task": "Aufgabe überspringen",
        "Continue": "Weiter",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "Übungsdurchgang ",
        " of 2": " von 2",
        "Trial ": "Durchgang ",
        " of 32": " von 32",
        "Comparison ": "Vergleich ",
        " of 28": " von 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "Die Übung wurde angehalten, weil die Seite im Hintergrund war oder ein anderes Fenster im Vordergrund stand. Dieser Übungsdurchgang wird noch einmal gezeigt.",
        "The practice is over. Now the learning phase with circles follows.": "Die Übung ist vorbei. Jetzt folgt die Lernphase mit Kreisen.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "Beobachte, was nach jedem Kreis geschieht, und schätze jedes Mal, wie wahrscheinlich ein Stern erscheint. Lass die Seite bis zum Ende im Vordergrund und verändere weder Fenstergröße noch Zoom.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "Jetzt siehst du bekannte und neue Kreisgrößen. Schätze, wie wahrscheinlich ein Stern zu dieser Größe wäre. Du bekommst dabei keine Rückmeldung über das Ereignis.",
        "Run interrupted": "Durchlauf unterbrochen",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "Die Seite war im Hintergrund, ein anderes Fenster stand im Vordergrund, oder Fenstergröße oder Zoom haben sich verändert. Dieser Durchlauf endet deshalb hier; seine Kurve ist nicht Teil der Klassenergebnisse.",
        "Done. Thank you.": "Fertig. Danke!",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "Die Aufgabe wird übersprungen, und dieser Durchlauf bleibt unvollständig. Aufgabe überspringen?",
        "The question follows after this trial.": "Die Rückfrage folgt nach diesem Durchgang."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "Diskrimination und Generalisierung: ähnliche Kreise beurteilen",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "You ended the task early. This run has no complete test curve.": "Du hast die Aufgabe vorzeitig beendet. Dieser Durchlauf hat keine vollständige Testkurve.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "Der Durchlauf wurde unterbrochen: Die Seite war im Hintergrund, ein anderes Fenster stand im Vordergrund, oder Fenstergröße oder Zoom haben sich verändert. Seine Kurve ist nicht Teil der Klassenergebnisse; deine Werte beschreiben nur diesen Durchlauf.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Dieser Durchlauf folgt auf einen früheren Start auf diesem Gerät (eine wiederholte Lernerfahrung). Er wird getrennt gezählt und ist nicht Teil der Klassenergebnisse.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "In der Lernphase kamen nur zwei Größen vor. Bei dir folgte auf den kleinen Kreis (40 px) jedes Mal der Stern, 16 von 16 Mal; auf den großen Kreis (130 px) nie, 0 von 16 Mal.",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "In der Lernphase kamen nur zwei Größen vor. Bei dir folgte auf den großen Kreis (130 px) jedes Mal der Stern, 16 von 16 Mal; auf den kleinen Kreis (40 px) nie, 0 von 16 Mal.",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "In der vollständigen Lernphase kommen nur zwei Größen vor. Für deinen Durchlauf war der Stern jedes Mal nach dem kleinen Kreis (40 px) vorgesehen, 16 von 16 Mal, nach dem großen Kreis (130 px) nie, 0 von 16 Mal.",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "In der vollständigen Lernphase kommen nur zwei Größen vor. Für deinen Durchlauf war der Stern jedes Mal nach dem großen Kreis (130 px) vorgesehen, 16 von 16 Mal, nach dem kleinen Kreis (40 px) nie, 0 von 16 Mal.",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "Der Kreis, auf den der Stern folgte, heißt CS+, der andere CS−. Die beiden auseinanderzuhalten, ist Diskrimination. Im Test kamen fünf neue Größen dazwischen hinzu; eine Erwartung auf ähnliche Größen zu übertragen, ist Generalisierung. Die neuen Größen hatten keine festgelegte Sternwahrscheinlichkeit: Für sie gibt es keine richtige oder falsche Antwort.",
        "Learning criterion (last 8 learning trials)": "Lernkriterium (letzte 8 Lerndurchgänge)",
        "Reached.": "Erreicht.",
        "Not reached.": "Nicht erreicht.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "Der Lernstatus ist wegen fehlender Ratings nicht bestimmbar.",
        "No complete learning phase.": "Keine vollständige Lernphase.",
        "After the circle with the star: ": "Nach dem Kreis mit Stern: ",
        " · after the other one: ": " · nach dem anderen: ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70\u00a0%, after the other one at most 30\u00a0%.": "Das Kriterium: mindestens 3 Ratings nach jedem trainierten Kreis, nach dem Kreis mit Stern im Mittel mindestens 70\u00a0%, nach dem anderen höchstens 30\u00a0%.",
        "Your expectations in the test": "Deine Erwartungen im Test",
        "Your expectation of a star per distance": "Deine Erwartung eines Sterns je Abstand",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "Abstand von deinem Kreis mit Stern (0) bis zum anderen trainierten Kreis (6); darunter der Außendurchmesser des Kreises in px. Offene Quadrate: die beiden trainierten Größen.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "Für die Kurve fehlen mindestens drei Bewertungen je Kreisgröße.",
        "No complete test.": "Kein vollständiger Test.",
        "Near minus far new sizes": "Nahe minus ferne neue Größen",
        "points": "Punkte",
        "distances 1, 2 minus 4, 5": "Abstände 1, 2 minus 4, 5",
        "Near new sizes (1, 2)": "Nahe neue Größen (1, 2)",
        "Far new sizes (4, 5)": "Ferne neue Größen (4, 5)",
        "No choice in time": "Keine Auswahl in der Zeit",
        "learning phase ": "Lernphase ",
        " · test ": " · Test ",
        "These values describe this one run. They are not a diagnosis or a grade.": "Diese Werte beschreiben nur diesen einen Durchlauf. Sie sind keine Diagnose und keine Note."
    })
} satisfies TaskRuntimeCopyEntry
