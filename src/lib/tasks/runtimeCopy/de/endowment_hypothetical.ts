import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "Ein Gegenstand und sein Preis"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Zeichnung: ein dunkelgraues Notizbuch im Format A5, hochkant, mit dunklerem Rücken links und hellgrauer Seitenkante rechts",
        "Amount in euros": "Betrag in Euro",
        "Or choose an alternative answer:": "Oder wähle eine zusätzliche Antwort:",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "Bitte gib 0 bis 1000 € ein oder wähle die passende zusätzliche Antwort.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "Bitte gib eine Zahl mit höchstens zwei Nachkommastellen und ohne Tausenderpunkt ein.",
        "After you press “Continue”, the answer can no longer be changed.": "Nach „Weiter“ lässt sich die Antwort nicht mehr ändern.",
        "Your role": "Deine Rolle",
        "Thank you. This run ends here; no price is recorded.": "Danke. Dieser Durchgang endet hier; eine Preisangabe wird nicht erfasst.",
        "The object and your role": "Der Gegenstand und deine Rolle",
        "A question about your role": "Eine Frage zu deiner Rolle",
        "Your price": "Dein Preis",
        "One last question": "Eine letzte Frage",
        "Continue": "Weiter",
        "Thank you. Your answers are saved.": "Danke. Deine Antworten sind gespeichert."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Zeichnung: ein dunkelgraues Notizbuch im Format A5, hochkant, mit dunklerem Rücken links und hellgrauer Seitenkante rechts",
        "Endowment effect: hypothetical valuations": "Besitztumseffekt: hypothetische Preisurteile",
        "“My amount is above 1000 €”": "„Mein Betrag liegt über 1000 €“",
        "“I would not give it up for any amount of money”": "„Ich würde es für keinen Geldbetrag abgeben“",
        "“I do not want to give an amount”": "„Ich möchte keinen Betrag angeben“",
        "“I would not buy it” (a highest buying price of 0 €)": "„Ich würde es nicht kaufen“ (als höchster Kaufpreis 0 €)",
        "Your imagined role": "Deine vorgestellte Rolle",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "Verkaufsrolle: der kleinste Preis, zu dem du das Notizbuch abgeben würdest (WTA, Verkaufsbereitschaft)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "Kaufrolle: der höchste Preis, den du für das Notizbuch zahlen würdest (WTP, Zahlungsbereitschaft)",
        "Was it clear to you that the situation was only imagined?": "War dir klar, dass die Situation nur vorgestellt ist?",
        "not asked": "nicht gefragt",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "Dieser Durchgang folgt auf einen früheren Durchgang auf diesem Gerät. Er wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "The object": "Der Gegenstand",
        "You answered in the imagined selling role: ": "Du hast aus der vorgestellten Verkaufsrolle geantwortet: ",
        "You answered in the imagined buying role: ": "Du hast aus der vorgestellten Kaufrolle geantwortet: ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". Daraus lässt sich weder dein persönlicher Besitztumseffekt noch ein Maß für deine Verlustaversion bestimmen.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Deine vorgestellte Rolle war die Verkaufsrolle. Die Rollenfrage wurde zweimal anders beantwortet; deshalb enthält dieser Durchgang keine Preisangabe. Daraus lässt sich weder dein persönlicher Besitztumseffekt noch ein Maß für deine Verlustaversion bestimmen.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Deine vorgestellte Rolle war die Kaufrolle. Die Rollenfrage wurde zweimal anders beantwortet; deshalb enthält dieser Durchgang keine Preisangabe. Daraus lässt sich weder dein persönlicher Besitztumseffekt noch ein Maß für deine Verlustaversion bestimmen."
    })
} satisfies TaskRuntimeCopyEntry
