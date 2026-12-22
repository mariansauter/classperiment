import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "Wiederholte Paarwahlen",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "Zuerst kommt eine Frage zu Gewinnchancen. Danach wählst du eines der beiden Angebote, „Beide gleich attraktiv“ oder „Diese Entscheidung auslassen“ und bestätigst mit „Entscheidung speichern“. Es gibt keine Zeitgrenze, keine Rückmeldung und kein Zurück zu einer früheren Entscheidung. Zwischen den vier Abschnitten kannst du eine kurze Pause machen.",
        "One question, then 40 decisions in four sections of ten": "Eine Frage, danach 40 Entscheidungen in vier Abschnitten zu je zehn",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "Du vergleichst mehrfach zwei vorgestellte Angebote. Jedes Angebot kann einmal einen Geldbetrag oder sonst 0 € liefern. Es wird kein Geld ausgezahlt. Entscheide bei jedem Vergleich erneut, was du lieber hättest, oder wähle beide gleich attraktiv. Angebote können wieder erscheinen. Die Auswertung folgt nach gemeinsamer Freigabe."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "Zwei Angebote pro Vergleich",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "Vor den Entscheidungen: eine Frage",
        "Save answer": "Antwort speichern",
        "Skip this question": "Diese Frage auslassen",
        // the specification's answers and button
        "Both equally attractive": "Beide gleich attraktiv",
        "Skip this decision": "Diese Entscheidung auslassen",
        "Save decision": "Entscheidung speichern",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "Entscheidung ",
        " of 40": " von 40",
        "Section ": "Abschnitt ",
        " of 4": " von 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " von 4 ist geschafft. Du kannst hier kurz pausieren. Mach weiter, wenn du bereit bist.",
        "Continue": "Weiter",
        "Your decisions are saved.": "Deine Entscheidungen sind gespeichert.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "Danke. Dieser Durchgang endet hier; es werden keine Entscheidungen ausgewertet."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "Intransitivität: wiederholte Paarwahlen (nach Tversky, 1969)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Dieser Durchgang folgt auf einen früheren Start auf diesem Gerät. Er wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "The question about chances was not solved in this run, so it ended without decisions.": "Die Frage zu den Gewinnchancen wurde in diesem Durchgang nicht gelöst; er endete deshalb ohne Entscheidungen.",
        "Decisions": "Entscheidungen",
        "of 40 · equally attractive: ": "von 40 · gleich attraktiv: ",
        " · skipped: ": " · ausgelassen: ",
        " · equally attractive: ": " · gleich attraktiv: ",
        "Pair directions": "Paar-Richtungen",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "von 10 Paaren mit mindestens 3 von 4 Antworten für dasselbe Angebot",
        "Checked triads": "Geprüfte Dreiergruppen",
        "of 10, all three directions determined": "von 10, alle drei Richtungen bestimmt",
        "Observed cycles": "Beobachtete Kreise",
        "in ": "in ",
        " checked triads": " geprüften Dreiergruppen",
        " checked triad": " geprüften Dreiergruppe",
        // no checked triad: no statement about cycles
        "no triad checked": "keine Dreiergruppe geprüft",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "In diesem Durchgang konnte keine Dreiergruppe geprüft werden: Keine Dreiergruppe hat drei bestimmte Paar-Richtungen. Über Kreise sagt dieser Durchgang deshalb nichts aus.",
        "Directed cycles in your answers:": "Gerichtete Kreise in deinen Antworten:",
        // "L1 over L2": the terms' "A vor B"
        " over ": " vor ",
        "No directed cycle in the checked triads of this run.": "Kein gerichteter Kreis in den geprüften Dreiergruppen dieses Durchgangs.",
        "Your answers per pair": "Deine Antworten pro Paar",
        "Pair": "Paar",
        "Your four answers": "Deine vier Antworten",
        "Direction": "Richtung",
        "undetermined": "unbestimmt",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "Paar-Richtung",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "Ein Paar hat eine Richtung, wenn mindestens drei deiner vier Antworten dasselbe Angebot gewählt haben. Sonst bleibt sie unbestimmt; vier Antworten beweisen keine stabile Vorliebe.",
        "Triad": "Dreiergruppe",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "Drei der fünf Angebote mit ihren drei Paaren. Geprüft wird eine Dreiergruppe nur, wenn alle drei Paare eine Richtung haben.",
        "Directed cycle": "Gerichteter Kreis",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "Die drei Richtungen einer Dreiergruppe schließen einen Kreis: A vor B, B vor C und C vor A. Auch zufällige Schwankungen und Gleichgültigkeit können ein solches Muster erzeugen.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "Diese Muster beschreiben nur diesen einen Durchgang; sie sind keine Punktzahl und keine Diagnose.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "Wiederholte Entscheidungen können gerichtete Kreise ergeben. Zufällige Schwankungen, Gleichgültigkeit und veränderte Abwägungen können ebenfalls solche Muster erzeugen. Diese kurze Aufgabe zeigt beschreibende Wahlmuster; sie beweist keine stabile Intransitivität einer Person."
    })
} satisfies TaskRuntimeCopyEntry
