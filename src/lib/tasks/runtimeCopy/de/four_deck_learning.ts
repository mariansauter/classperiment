import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "Vier Stapel",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "Du beginnst mit 2.000 Punkten. Wähle 100-mal einen der vier Stapel. Jeder Zug bringt Punkte und kann zusätzlich Punkte kosten. Versuche, am Ende möglichst viele Punkte zu haben. Du kannst bei jedem Zug frei entscheiden, welchen Stapel du wählst.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "Die Punkte sind hypothetisch. Ein niedriger Punktestand hat keine Folgen. Die vier Stapel bleiben verfügbar; ihre Regeln verändern sich während deiner Teilnahme nicht.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "F, G, H und J wählen die Stapel 1 bis 4 von links nach rechts; du kannst auch auf einen Stapel tippen oder klicken. Nach jeder Wahl siehst du zuerst den Gewinn, dann das ganze Ergebnis mit deinem neuen Punktestand.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 Übungszüge, danach 100 Entscheidungen; etwa 8–12 Minuten, im eigenen Tempo auch länger"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "Entscheidung ",
        " of 100": " von 100",
        "Score ": "Punktestand ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "Zuerst zwei Übungszüge aus einem eigenen Übungsstapel. Diese werden nicht gewertet.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "In der Übung zieht F, G, H oder J oder ein Klick auf den Übungsstapel eine Karte.",
        "In the practice, tap the practice deck.": "Tippe in der Übung auf den Übungsstapel.",
        "Start two practice draws": "Zwei Übungszüge starten",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "Deine bisherigen Entscheidungen sind gespeichert. Die Aufgabe geht dort weiter, wo du aufgehört hast.",
        // the practice
        "Practice draw ": "Übungszug ",
        " of 2": " von 2",
        "Practice score ": "Übungspunktestand ",
        "Practice": "Übung",
        "Practice deck": "Übungsstapel",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "Stapel ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "Nach einer Unterbrechung noch einmal gezeigt",
        "Gain ": "Gewinn ",
        "Gain": "Gewinn",
        "Extra loss": "Zusätzlicher Verlust",
        "Change": "Veränderung",
        "New practice score": "Neuer Übungspunktestand",
        "New score": "Neuer Punktestand",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "Brauchst du eine Pause? Du kannst hier fortfahren.",
        // the whole result for screen readers
        ", extra loss ": ", zusätzlicher Verlust ",
        ", change ": ", Veränderung ",
        ", new practice score ": ", neuer Übungspunktestand ",
        ", new score ": ", neuer Punktestand ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "Jetzt beginnt die Aufgabe mit 2.000 Punkten und vier neuen Stapeln.",
        "The practice deck tells you nothing about the four new decks.": "Der Übungsstapel verrät nichts über die vier neuen Stapel.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "F, G, H und J wählen die Stapel 1 bis 4 von links nach rechts; du kannst auch auf einen Stapel klicken.",
        "Tap a deck to choose it.": "Tippe auf einen Stapel, um ihn zu wählen.",
        "Start 100 decisions": "100 Entscheidungen starten",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Deine bisherigen Entscheidungen wurden erfasst. Der vollständige Lernvergleich benötigt 100 Entscheidungen.",
        "Done. Thank you.": "Fertig. Danke.",
        // the specification's button and the drafted dialog
        "End task": "Aufgabe beenden",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "Aufgabe jetzt beenden? Deine bisherigen Entscheidungen bleiben erhalten, aber der vollständige Lernvergleich benötigt 100 Entscheidungen.",
        "Continue": "Weiter",
        "The question to end the task follows after this feedback.": "Die Frage zum Beenden folgt nach dieser Rückmeldung."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "Vier Stapel: Lernen aus Gewinnen und Verlusten",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Deine bisherigen Entscheidungen wurden erfasst. Der vollständige Lernvergleich benötigt 100 Entscheidungen.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "Dieser Durchlauf folgt auf einen früheren Start auf diesem Gerät in dieser Sitzung. Er wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "Deine vier Stapel",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "Jeder Stapel hatte einen von vier Punktplänen. Positionen und Punktpläne blieben über alle 100 Entscheidungen gleich.",
        "Deck ": "Stapel ",
        "A: frequent losses, unfavourable": "A: häufige Verluste, ungünstig",
        "B: rare large loss, unfavourable": "B: seltener großer Verlust, ungünstig",
        "C: frequent small losses, favourable": "C: häufige kleine Verluste, günstig",
        "D: rare medium loss, favourable": "D: seltener mittlerer Verlust, günstig",
        "Gain per draw ": "Gewinn je Zug ",
        " · extra losses in ten draws ": " · zusätzliche Verluste in zehn Zügen ",
        " · net per ten draws ": " · netto je zehn Züge ",
        "Your choices: ": "Deine Wahlen: ",
        " of ": " von ",
        // the own curve
        "Your choices from C and D per block": "Deine Wahlen aus C und D je Block",
        "Your share of choices from C and D per block": "Dein Anteil der Wahlen aus C und D je Block",
        "Block ": "Block ",
        " from C or D": " aus C oder D",
        " (incomplete block)": " (unvollständiger Block)",
        "Show your incomplete curve": "Deine unvollständige Kurve zeigen",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "Unvollständig: Nur Blöcke mit allen 20 Entscheidungen haben einen Anteil. Diese Kurve steht in keiner Klassengrafik.",
        // the tiles
        "Block 5 minus block 1": "Block 5 minus Block 1",
        "percentage points": "Prozentpunkte",
        "share of choices from C and D": "Anteil der Wahlen aus C und D",
        "Net choice score": "Nettowahlwert",
        "choices from C and D minus A and B, from −100 to +100": "Wahlen aus C und D minus A und B, von −100 bis +100",
        "Final score": "Endpunktestand",
        "game points": "Spielpunkte",
        "after ": "nach ",
        " decisions": " Entscheidungen",
        " decision": " Entscheidung",
        "Extra losses": "Zusätzliche Verluste",
        "in ": "bei ",
        " draws": " Zügen",
        " draw": " Zug",
        "Switches": "Wechsel",
        "between consecutive decisions": "zwischen aufeinanderfolgenden Entscheidungen",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "Diese Werte beschreiben nur diesen einen Durchlauf. Einzelne Gewinne und die Endsumme können zufällig günstig oder ungünstig ausfallen; sie sind keine Diagnose und keine Note.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "Jede Person hatte die vier Stapeltypen auf eigenen Positionen 1 bis 4 (24 ausgeglichene Reihenfolgen); das persönliche Ergebnis zeigt die eigenen. Innerhalb von je zehn Zügen aus einem Stapel kamen die zusätzlichen Verluste in zufälliger Reihenfolge.",
        "Type": "Typ",
        "Gain on every draw": "Gewinn bei jedem Zug",
        "Extra losses in ten own draws": "Zusätzliche Verluste in zehn eigenen Zügen",
        "Net / ten draws": "Netto / zehn Züge",
        "Mean net / draw over a full cycle": "Mittlerer Nettoertrag / Zug über vollen Zyklus",
        "Always A or always B: ": "Immer A oder immer B: ",
        " points after 100 draws; always C or always D: ": " Punkte nach 100 Zügen; immer C oder immer D: ",
        " points (start: ": " Punkte (Start: "
    })
} satisfies TaskRuntimeCopyEntry
