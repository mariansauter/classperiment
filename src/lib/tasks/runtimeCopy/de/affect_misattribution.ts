import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "Zeichen beurteilen",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Du siehst zuerst kurz ein Foto oder eine graue Fläche und danach ein unbekanntes Zeichen. Beurteile nur das Zeichen: Wirkt es auf dich eher angenehm oder eher unangenehm? Es gibt dafür keine richtige oder falsche Antwort. Antworte nach deinem ersten Eindruck, sobald das schwarz-weiße Muster erscheint. Das vorherige Bild kann deinen Eindruck beeinflussen. Versuche trotzdem, deine Antwort nur auf das Zeichen zu beziehen. Zuerst kommen sechs Übungsdurchgänge, danach zwei Abschnitte mit je 30 Zeichen. Die Erklärung und Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "Antworte mit F und J oder mit den beiden Antwortfeldern unter dem Bildrahmen. Welche Seite für eher angenehm steht, wird vor der Übung angezeigt.",
        "Two symbols of the kind you will judge:": "Zwei Zeichen der Art, die du beurteilen wirst:",
        "6 practice trials, then 60 trials in 2 sections": "6 Übungsdurchgänge, dann 60 Durchgänge in 2 Abschnitten"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "F / links: eher angenehm. J / rechts: eher unangenehm.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "F / links: eher unangenehm. J / rechts: eher angenehm.",
        "rather pleasant": "eher angenehm",
        "rather unpleasant": "eher unangenehm",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "Die Aufgabe enthält angenehme und unangenehme Alltags-, Tier- und Naturbilder.",
        "Loading the pictures …": "Die Bilder werden geladen …",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "Die Bilder sind noch nicht vollständig geladen. Bitte versuche es erneut.",
        "Try again": "Erneut versuchen",
        "First six practice trials, then two sections of 30 symbols.": "Zuerst kommen sechs Übungsdurchgänge, danach zwei Abschnitte mit je 30 Zeichen.",
        "Start practice": "Übung starten",
        "Skip today": "Heute überspringen",
        "Get ready …": "Gleich geht es los …",
        "Practice": "Übung",
        "Trial ": "Durchgang ",
        " of 6": " von 6",
        "Section ": "Abschnitt ",
        " of 2": " von 2",
        " of 60 done": " von 60 erledigt",
        // the practice interval (the specification's texts)
        "Answer recorded": "Antwort erfasst",
        "Please answer once the pattern appears": "Bitte nach dem Muster antworten",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "Weniger als vier Antworten kamen rechtzeitig. Bitte antworte, sobald das schwarz-weiße Muster erscheint. Die Übung wird einmal in neuer Reihenfolge wiederholt.",
        "Repeat practice": "Übung wiederholen",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "Auch in der Wiederholung kamen weniger als vier Antworten rechtzeitig. Die Aufgabe endet deshalb hier ohne Hauptteil.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        "Continue": "Weiter",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "Die Übung ist vorbei. Es folgen zwei Abschnitte mit je 30 Zeichen; nach deinen Antworten erscheint keine Rückmeldung mehr.",
        "Section 1 of 2 – Start": "Abschnitt 1 von 2 – Start",
        "Short break. Continue when you are ready.": "Kurze Pause. Weiter, sobald du bereit bist.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "Abschnitt 2 von 2 – Weiter",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während eines Durchgangs Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Übungsdurchgang wird noch einmal gezeigt. Weiter, sobald du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während eines Durchgangs Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Durchgang wird nicht gewertet. Weiter, sobald du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund oder nicht im Fokus war. Dieser Übungsdurchgang wird noch einmal gezeigt. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund oder nicht im Fokus war. Dieser Durchgang wird nicht gewertet. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund oder nicht im Fokus war. Weiter, sobald du bereit bist.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "Hast du deine Antworten überwiegend nach den Zeichen oder nach den vorherigen Bildern gegeben?",
        "The symbols": "Zeichen",
        "The preceding pictures": "Vorherige Bilder",
        "Both": "Beides",
        "Unsure": "Unsicher",
        "Prefer not to say": "Keine Angabe",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "Du bist fertig. Warte bitte auf die gemeinsame Auswertung.",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "Affect Misattribution Procedure (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Diese Teilnahme wiederholt einen früheren Start auf diesem Gerät. Sie wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "You skipped the task today.": "Du hast die Aufgabe heute übersprungen.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "In der Übung kamen zweimal weniger als vier Antworten rechtzeitig; der Hauptteil fand deshalb nicht statt.",
        "Your observed difference (positive minus negative photo): ": "Dein beobachteter Unterschied (positives minus negatives Foto): ",
        " points.": " Punkte.",
        "The value describes this run only.": "Der Wert beschreibt nur diesen Durchgang.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "Nicht alle 60 Durchgänge wurden abgeschlossen. Deshalb wird für deinen Durchgang kein Vergleichswert berechnet.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "In mindestens einer Bildbedingung liegen weniger als zwölf gültige Urteile vor. Deshalb wird für deinen Durchgang kein Vergleichswert berechnet.",
        "Judged rather pleasant, of your valid judgements": "Als eher angenehm beurteilt, von deinen gültigen Urteilen",
        "Before the symbol": "Vor dem Zeichen",
        "Rather pleasant": "Eher angenehm",
        "Share": "Anteil",
        "Positive photo": "Positives Foto",
        "Grey square": "Graue Fläche",
        "Negative photo": "Negatives Foto",
        " of ": " von ",
        "Difference": "Unterschied",
        "points": "Punkte",
        "positive minus negative photo": "positives minus negatives Foto",
        "Valid judgements": "Gültige Urteile",
        "of 60": "von 60",
        "No answer in time": "Keine Antwort in der Zeit",
        "Answers under 100 ms": "Antworten unter 100 ms",
        "Technically invalid trials (interruptions, display timing):": "Technisch ungültige Durchgänge (Unterbrechungen, Darbietungszeit):",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "Eingaben vor dem Muster:",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "Die neutrale Bedingung zeigte eine graue Fläche. Sie unterschied sich deshalb auch in ihrem Bildinhalt und ihrer visuellen Komplexität von den Fotografien. Für die Hauptaussage vergleichen wir die positiven und negativen Fotografien."
    })
} satisfies TaskRuntimeCopyEntry
