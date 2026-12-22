import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "Vier Karten, eine Regel",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "Du siehst gleich zweimal vier Karten und eine Regel. Überlege jedes Mal, welche Karten du umdrehen müsstest, um die Regel zu prüfen, und wähle genau diese aus. Es gibt kein Zeitlimit. Bitte arbeite allein, ohne im Internet zu suchen, und sprich erst nach der gemeinsamen Auflösung mit anderen darüber. Bleib bitte bis zum Ende auf dieser Seite. Zum Schluss folgt eine kurze Frage.",
        "How to answer": "So antwortest du",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "Tippe oder klicke die Karten an, die du auswählen möchtest, und speichere dann deine Auswahl. Du kannst eine Auswahl vor dem Speichern wieder aufheben.",
        "Problems: 2 and one short question": "Aufgaben: 2 und eine kurze Frage"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "Zwei Regeln, je vier Karten",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "Aufgabe 1 von 2",
        "Problem 2 of 2": "Aufgabe 2 von 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "Tippe oder klicke auf eine Karte, um sie auszuwählen. Ein zweites Mal hebt die Auswahl auf.",
        "No card selected yet.": "Noch keine Karte ausgewählt.",
        "selected": "gewählt",
        "Save selection": "Auswahl speichern",
        "Skip this question": "Frage überspringen",
        "One last question": "Eine letzte Frage",
        "Save answer": "Antwort speichern",
        "Your answers have been saved.": "Deine Antworten sind gespeichert."
    }, {
        "Selected: ": "Ausgewählt: ",
        "Card: ": "Karte: ",
        "Card ": "Karte "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "Buchstabenregel",
        "Drinks rule": "Getränkeregel",
        "Problem 1: letter rule": "Aufgabe 1: Buchstabenregel",
        "Problem 2: drinks rule": "Aufgabe 2: Getränkeregel",
        "Must be turned over": "Muss umgedreht werden",
        "if there is an odd number on the back, the rule is broken.": "Steht hinten eine ungerade Zahl, ist die Regel verletzt.",
        "Not needed": "Nicht nötig",
        "the rule says nothing about cards with a consonant.": "Über Karten mit einem Konsonanten sagt die Regel nichts.",
        "even a consonant behind the 4 does not break the rule.": "Auch ein Konsonant hinter der 4 verletzt die Regel nicht.",
        "if there is a vowel on the back, the rule is broken.": "Steht hinten ein Vokal, ist die Regel verletzt.",
        "if the person is under 18, the rule is broken.": "Ist die Person jünger als 18, ist die Regel verletzt.",
        "someone who is not drinking beer cannot break this rule.": "Wer kein Bier trinkt, kann diese Regel nicht verletzen.",
        "at 25 the person never breaks the rule, whatever they drink.": "Mit 25 Jahren verletzt die Person die Regel nie, egal was sie trinkt.",
        "if the person is drinking beer, the rule is broken.": "Trinkt die Person Bier, ist die Regel verletzt.",
        "Wason selection task": "Wason-Wahlaufgabe",
        "You chose it.": "Du hast sie gewählt.",
        "You did not choose it.": "Du hast sie nicht gewählt.",
        "Matches the solution: yes": "Stimmt mit der Lösung überein: ja",
        "Matches the solution: no": "Stimmt mit der Lösung überein: nein",
        "You skipped this question.": "Diese Frage hast du übersprungen.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "Diese Antwort zählt nicht für die Klassenauswertung, weil die Seite während der Aufgabe länger verlassen oder der Bildschirm gesperrt wurde.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "Diese Antwort zählt nicht für die Klassenauswertung, weil die Seite bei Aufgabe 1 länger verlassen oder der Bildschirm gesperrt wurde.",
        "Your answer on prior knowledge: ": "Deine Angabe zur Vorkenntnis: ",
        "Yes": "Ja",
        "No": "Nein",
        "Not sure": "Nicht sicher",
        "skipped": "übersprungen",
        "Which cards can break the rule?": "Welche Karten können die Regel verletzen?",
        "Show solution": "Lösung zeigen",
        "Hide solution": "Lösung ausblenden",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "Beide Regeln haben dieselbe Wenn-dann-Form: Wenn p, dann q. Verletzt wird eine solche Regel nur durch eine Karte mit p auf der einen und nicht-q auf der anderen Seite. Die Getränkeregel ist zudem eine Soll-Regel: Gesucht werden Regelbrecher."
    }, {
        "Card: ": "Karte: ",
        "Card ": "Karte ",
        "Your selection: ": "Deine Auswahl: ",
        " · Needed: ": " · Nötig: "
    })
} satisfies TaskRuntimeCopyEntry
