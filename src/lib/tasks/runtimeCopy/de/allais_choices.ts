import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "Zwei Entscheidungen",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "Du vergleichst zweimal zwei vorgestellte Gewinnangebote. Stelle dir vor, genau eines der Angebote würde einmal für dich ausgelost. Es gibt keine Teilnahmegebühr und keine Verluste; tatsächlich wird in dieser Aufgabe kein Geld ausgezahlt. Wähle jeweils das Angebot, das du lieber hättest. Du kannst auch angeben, dass beide gleich attraktiv sind. Die Erklärung und die Kursergebnisse erscheinen nach gemeinsamer Freigabe.",
        "How to respond": "So antwortest du",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "Zuerst eine kurze Frage zu Gewinnchancen, dann zwei Entscheidungen. Wähle ein Angebot oder eine der beiden anderen Antworten und speichere dann.",
        "Total decisions: 2": "Entscheidungen gesamt: 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "Angebot",
        "One question, then two decisions": "Eine Frage, dann zwei Entscheidungen",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "Vor den Entscheidungen: eine Frage",
        "Confirm answer": "Antwort bestätigen",
        "Skip the question": "Frage auslassen",
        "Thank you. This run ends here; no decisions will be evaluated.": "Danke. Dieser Durchgang endet hier; es werden keine Entscheidungen ausgewertet.",
        "Decision 1 of 2": "Entscheidung 1 von 2",
        "Decision 2 of 2": "Entscheidung 2 von 2",
        "Offer A": "Angebot A",
        "Offer B": "Angebot B",
        "Offer C": "Angebot C",
        "Offer D": "Angebot D",
        "Skip this decision": "Diese Entscheidung auslassen",
        "Save decision": "Entscheidung speichern",
        "Your decisions are saved.": "Deine Entscheidungen sind gespeichert.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "Alle Angaben beziehen sich auf eine einzige Ziehung."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "Angebot A",
        "Offer B": "Angebot B",
        "Offer C": "Angebot C",
        "Offer D": "Angebot D",
        "Allais paradox: two lottery choices": "Allais-Paradox: zwei Lotteriewahlen",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "Dieser Durchgang endete nach der Frage vor den Entscheidungen; es wurden keine Entscheidungen erfasst. Die Auflösung der beiden Entscheidungen folgt.",
        "Your two choices": "Deine beiden Wahlen",
        "Decision between A and B": "Entscheidung zwischen A und B",
        "Decision between C and D": "Entscheidung zwischen C und D",
        "Both equally attractive": "Beide gleich attraktiv",
        "You skipped this decision": "Diese Entscheidung ausgelassen",
        "Your combination": "Deine Kombination",
        "A and C": "A und C",
        "A and D": "A und D",
        "A and both equally attractive (C or D)": "A und beide gleich attraktiv (C oder D)",
        "A and skipped (C or D)": "A und ausgelassen (C oder D)",
        "B and C": "B und C",
        "B and D": "B und D",
        "B and both equally attractive (C or D)": "B und beide gleich attraktiv (C oder D)",
        "B and skipped (C or D)": "B und ausgelassen (C oder D)",
        "both equally attractive (A or B) and C": "Beide gleich attraktiv (A oder B) und C",
        "both equally attractive (A or B) and D": "Beide gleich attraktiv (A oder B) und D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "Beide gleich attraktiv (A oder B) und beide gleich attraktiv (C oder D)",
        "both equally attractive (A or B) and skipped (C or D)": "Beide gleich attraktiv (A oder B) und ausgelassen (C oder D)",
        "skipped (A or B) and C": "ausgelassen (A oder B) und C",
        "skipped (A or B) and D": "ausgelassen (A oder B) und D",
        "skipped (A or B) and both equally attractive (C or D)": "ausgelassen (A oder B) und beide gleich attraktiv (C oder D)",
        "skipped (A or B) and skipped (C or D)": "ausgelassen (A oder B) und ausgelassen (C oder D)",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "Hier gibt es keine richtige oder falsche Antwort, und zwei Antworten sagen nichts Allgemeines darüber, wie vernünftig jemand ist.",
        "Resolution: the same 100 cases": "Auflösung: dieselben 100 Fälle",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "Stell dir die 100 gleich wahrscheinlichen Fälle jedes Angebots von 1 bis 100 nummeriert vor. Jede Spalte zeigt, was ein Angebot in diesen Fällen zahlt.",
        "Choice between A and B": "Wahl zwischen A und B",
        "Choice between C and D": "Wahl zwischen C und D",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "Fälle 1–89 ergeben bei A und B jeweils 1 000 000 €, bei C und D jeweils 0 €.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "Fälle 90–99 ergeben bei A und C jeweils 1 000 000 €, bei B und D 5 000 000 €.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "Fall 100 ergibt bei A und C 1 000 000 €, bei B und D 0 €.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "Dadurch wird die gemeinsame Änderung sichtbar: Die Wahl zwischen C und D entsteht aus der Wahl zwischen A und B, indem in beiden Angeboten dieselben Fälle 1–89 von 1 000 000 € auf 0 € gesetzt werden. In den Fällen 90–100 sind A und C gleich, ebenso B und D.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "Bei strikten Präferenzen kehrt das klassische Muster A und D, wie der umgekehrte Wechsel B und C, die Rangfolge unter derselben gemeinsamen Änderung um; genau das schließt das Unabhängigkeitsaxiom der Erwartungsnutzentheorie aus.",
        "Show the expected money values": "Geld-Erwartungswerte anzeigen",
        "Hide the expected money values": "Geld-Erwartungswerte ausblenden",
        "Expected money values": "Geld-Erwartungswerte",
        "The expected money value weights every amount by its chance and adds the results.": "Der Geld-Erwartungswert gewichtet jeden Betrag mit seiner Chance und addiert die Ergebnisse.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "Zum Beispiel B: 0,89 × 1 000 000 € + 0,10 × 5 000 000 € + 0,01 × 0 € = 1 390 000 €.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "Ein höherer Geld-Erwartungswert macht ein Angebot nicht zur verpflichtend richtigen persönlichen Wahl. Die Erwartungsnutzentheorie gewichtet den Nutzen der Beträge, und mit einer gekrümmten Nutzenfunktion kann die Wahl der sicheren 1 000 000 € mit ihr vereinbar sein.",
        "Cases 1–89": "Fälle 1–89",
        "Cases 90–99": "Fälle 90–99",
        "Case 100": "Fall 100"
    })
} satisfies TaskRuntimeCopyEntry
