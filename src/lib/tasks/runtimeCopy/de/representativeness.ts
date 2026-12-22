import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "Vier kurze Urteilsfragen",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "Du liest vier erfundene Kurzfälle. Bei zwei Fällen vergleichst du Aussagen, bei zwei Fällen gibst du eine Wahrscheinlichkeit in Prozent an. Bitte verwende nur die Informationen des jeweiligen Textes und antworte selbstständig.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "Aussagen gelten wörtlich: Zusätzliche Eigenschaften bleiben offen, wenn eine Aussage sie nicht erwähnt. Es gibt kein Zeitlimit. Du kannst jeden Fall überspringen. Die Auflösung folgt nach der gemeinsamen Freigabe.",
        "How to respond": "So antwortest du",
        "Choose a statement or type a percentage": "Aussage wählen oder Prozentzahl eingeben",
        "Total cases: 4": "Fälle gesamt: 4"
    }),
    runner: section({
        "Case 1 of 2": "Fall 1 von 2",
        "Which statement is more probable?": "Welche Aussage ist wahrscheinlicher?",
        "Statement 1": "Aussage 1",
        "Statement 2": "Aussage 2",
        "Both equally probable": "Beide gleich wahrscheinlich",
        "Then two probability questions": "Dann zwei Wahrscheinlichkeitsfragen",
        "Continue": "Weiter",
        "Confirm answer": "Antwort bestätigen",
        "Confirm probability": "Wahrscheinlichkeit bestätigen",
        "Skip this case": "Diesen Fall überspringen",
        "Your answers are saved.": "Deine Antworten sind gespeichert.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "Nun folgen zwei Wahrscheinlichkeitsfragen.",
        "Please enter a whole number from 0 to 100, or skip the case.": "Bitte eine ganze Zahl von 0 bis 100 eingeben oder den Fall überspringen."
    }, {
        "Part 1 · Compare statements · Case ": "Teil 1 · Aussagen vergleichen · Fall ",
        "Part 2 · Estimate probabilities · Case ": "Teil 2 · Wahrscheinlichkeiten einschätzen · Fall ",
        " of 2": " von 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "Repräsentativität: Konjunktion und Basisraten",
        "Part 1: comparing statements": "Teil 1: Aussagen vergleichen",
        "Part 2: estimating probabilities": "Teil 2: Wahrscheinlichkeiten einschätzen",
        "Your answer: ": "Deine Antwort: ",
        "skipped / not answered": "übersprungen / nicht beantwortet",
        "Your probability": "Deine Wahrscheinlichkeit",
        "Share given": "Angegebener Anteil",
        "Deviation": "Abweichung",
        "matches the share given": "entspricht der angegebenen Basisrate",
        "pts": "Pkt."
    })
} satisfies TaskRuntimeCopyEntry
