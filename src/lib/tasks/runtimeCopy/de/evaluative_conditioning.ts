import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "Namen und Eindrücke",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Zuerst bewertest du einige Fantasienamen. Danach erscheinen Namen zusammen mit Wörtern. Schau dir die Paarungen aufmerksam an. Anschließend bewertest du die Namen noch einmal nach deinem persönlichen Eindruck. Es gibt bei diesen Bewertungen keine richtige oder falsche Antwort.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "Du antwortest mit einer von sieben Schaltflächen von −3 (sehr unangenehm) bis +3 (sehr angenehm), per Tippen oder Klicken; mit der Tastatur über die Pfeiltasten und die Eingabetaste. Für jeden Namen hast du höchstens 6 Sekunden.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Lass diese Seite im Vordergrund, solange Namen und Wörter gezeigt werden: Wird die Seite verdeckt oder kommt ein anderes Fenster nach vorn, endet die Runde. Die Erklärung und Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "1 Probebewertung, 6 Namen, 48 Paarungen in zwei Hälften, die 6 Namen noch einmal, 12 Wörter, 6 kurze Fragen"
    }),
    runner: section({
        "Names and Impressions": "Namen und Eindrücke",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Zuerst bewertest du einige Fantasienamen. Danach erscheinen Namen zusammen mit Wörtern. Schau dir die Paarungen aufmerksam an. Anschließend bewertest du die Namen noch einmal nach deinem persönlichen Eindruck. Es gibt bei diesen Bewertungen keine richtige oder falsche Antwort.",
        // the specification's buttons
        "Start rating": "Bewerten starten",
        "Start pairings": "Paarungen starten",
        "Continue": "Weiter",
        "Skip task": "Aufgabe überspringen",
        "Pairings: part ": "Paarungen: Teil ",
        " of 2": " von 2",
        "Name ": "Name ",
        " of 6": " von 6",
        "Word ": "Wort ",
        " of 12": " von 12",
        "Question ": "Frage ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "Wie angenehm wirkt dieser Name auf dich?",
        "very unpleasant": "sehr unangenehm",
        "neutral": "neutral",
        "very pleasant": "sehr angenehm",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "Wie angenehm wirkt dieses Wort auf dich?",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "Welche Wörter erschienen meistens mit diesem Namen?",
        "pleasant words": "angenehme",
        "unpleasant words": "unangenehme",
        "neutral words": "neutrale",
        "don't know": "weiß ich nicht",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "Keine Bewertung erfasst",
        "No answer recorded": "Keine Antwort erfasst",
        // the practice rating
        "Practice rating: this name does not appear again.": "Probebewertung: Dieser Name kommt danach nicht mehr vor.",
        "With the keyboard: arrow keys, then Enter.": "Mit der Tastatur: Pfeiltasten, dann Eingabetaste.",
        "Recorded: ": "Erfasst: ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "Auch in den folgenden Bewertungen zählt deine erste Auswahl; für jeden Namen hast du höchstens 6 Sekunden.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "Gleich erscheinen Namen zusammen mit Wörtern. Schau dir die Paarungen aufmerksam an.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "Lass diese Seite im Vordergrund, solange die Paarungen laufen (etwa eine Minute je Hälfte); sonst endet die Runde.",
        "Short break. When you are ready, press “Continue”.": "Kurze Pause. Wenn du bereit bist, geht es mit „Weiter“ weiter.",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "Wie angenehm wirken die Namen jetzt auf dich? Bewerte jeden Namen nach deinem aktuellen Eindruck.",
        "To finish, you rate single words on the same scale.": "Zum Schluss bewertest du einzelne Wörter auf derselben Skala.",
        "Last, a few short questions about the pairings.": "Zuletzt einige kurze Fragen zu den Paarungen.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war.",
        "This rating will be shown again.": "Diese Bewertung wird gleich noch einmal gezeigt.",
        "This question will be shown again.": "Diese Frage wird gleich noch einmal gezeigt.",
        "This rating is not counted.": "Diese Bewertung wird nicht gewertet.",
        "This question is not counted.": "Diese Frage wird nicht gewertet.",
        "Continue when you are ready.": "Fahre fort, sobald du bereit bist.",
        // an interrupted pairing phase
        "Round interrupted": "Runde unterbrochen",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "Während der Paarungen wurde die Seite verdeckt, ein anderes Fenster kam nach vorn oder die Ansicht hat sich geändert. Diese Runde wird als unterbrochen gespeichert und geht nicht in die Klassenergebnisse ein; die Paarungen werden nicht erneut gezeigt.",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "Evaluative Konditionierung: Namen und Wortpaarungen",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "Runde unterbrochen: Während der Paarungen wurde die Seite verdeckt, ein anderes Fenster kam nach vorn oder die Ansicht hat sich geändert. Diese Runde wird nicht ausgewertet und geht nicht in die Klassenergebnisse ein.",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Diese Teilnahme wiederholt einen früheren Start auf diesem Gerät. Sie wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "Your difference: pleasantly − unpleasantly paired names": "Dein Unterschied: angenehm − unangenehm gepaarte Namen",
        "scale points": "Skalenpunkte",
        "change after minus before, mean of the two names in each group": "Veränderung nachher minus vorher, Mittel der jeweils zwei Namen",
        "Names paired with pleasant words": "Mit angenehmen Wörtern gepaarte Namen",
        "Names paired with unpleasant words": "Mit unangenehmen Wörtern gepaarte Namen",
        "Names paired with neutral words": "Mit neutralen Wörtern gepaarte Namen",
        "mean change": "mittlere Veränderung",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "Für den Vorher-Nachher-Vergleich fehlen Bewertungen derselben Namen.",
        "Your names": "Deine Namen",
        "Name": "Name",
        "Paired with": "Gepaart mit",
        "Before": "Vorher",
        "After": "Nachher",
        "Change": "Veränderung",
        "pleasant words": "angenehmen Wörtern",
        "unpleasant words": "unangenehmen Wörtern",
        "neutral words": "neutralen Wörtern",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "Bewertungen von −3 (sehr unangenehm) bis +3 (sehr angenehm); — keine gültige Bewertung.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "Deine Bewertungen der Namen",
        "The pairings did not run for every name, so the names are shown without word groups.": "Die Paarungen liefen nicht für jeden Namen; deshalb stehen die Namen hier ohne Wortgruppe.",
        "Rating": "Bewertung",
        "Your word ratings": "Deine Wortbewertungen",
        "Pleasant words": "Angenehme Wörter",
        "Unpleasant words": "Unangenehme Wörter",
        "Neutral words": "Neutrale Wörter",
        "The mean of the four words of a group, with at least three of them rated.": "Der Mittelwert der vier Wörter einer Gruppe, wenn mindestens drei davon bewertet wurden.",
        "Which words appeared most often with each name?": "Welche Wörter erschienen meistens mit jedem Namen?",
        "Your answer": "Deine Antwort",
        "pleasant": "angenehme",
        "unpleasant": "unangenehme",
        "neutral": "neutrale",
        "don't know": "weiß ich nicht",
        "no answer in time": "keine Antwort in der Zeit",
        "not counted (interruption)": "nicht gewertet (Unterbrechung)",
        "No rating in time: ": "Keine Bewertung in der Zeit: ",
        " of 12 names, ": " von 12 Namen, ",
        " of 12 words; questions without an answer in time: ": " von 12 Wörtern; Fragen ohne Antwort in der Zeit: ",
        " of 6.": " von 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "Ein positiver Unterschied bedeutet, dass die mit angenehmen Wörtern gepaarten Namen in deinen Bewertungen stärker zugelegt haben als die mit unangenehmen Wörtern gepaarten Namen. Mit zwei Namen je Gruppe schwankt ein einzelner Durchgang stark; der Klassenvergleich sagt mehr. Diese kurze Aufgabe erlaubt kein Urteil über einzelne Personen."
    })
} satisfies TaskRuntimeCopyEntry
