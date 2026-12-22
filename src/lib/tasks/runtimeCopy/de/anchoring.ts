import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "Vier Schätzfragen",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "Du beantwortest vier Wissensfragen. Zu jeder Frage vergleichst du zunächst eine vorgegebene Zahl mit deinem vermuteten Wert. Danach gibst du deine eigene Schätzung ein. Runde auf ganze Zahlen.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "Bitte schätze ohne Nachschlagen, Rechner oder Austausch mit anderen Personen. Es gibt kein Zeitlimit. Du kannst jede Frage überspringen. Die Vergleichswerte und den Zweck der Aufgabe erfährst du nach der gemeinsamen Freigabe.",
        "How to respond": "So antwortest du",
        "Compare, then type your estimate": "Vergleichen, dann Schätzung eingeben",
        "Total questions: 4": "Fragen gesamt: 4"
    }),
    runner: section({
        "Question 1 of 4": "Frage 1 von 4",
        "Smaller or larger than a given number?": "Kleiner oder größer als eine vorgegebene Zahl?",
        "Smaller": "Kleiner",
        "Larger": "Größer",
        "Then your own estimate as a whole number": "Dann deine eigene Schätzung als ganze Zahl",
        "Continue to the estimate": "Weiter zur Schätzung",
        "Skip the comparison": "Vergleich überspringen",
        "Confirm estimate": "Schätzung bestätigen",
        "Skip this estimate": "Diese Schätzung überspringen",
        "Your answers are saved.": "Deine Antworten sind gespeichert.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "Nur ganze Zahlen; du kannst die Schätzung überspringen.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "Bitte eine ganze Zahl von 1 bis 999999999 ohne Tausenderpunkt eingeben oder die Schätzung überspringen."
    }, {
        "Question ": "Frage ",
        " of 4 · Comparison": " von 4 · Vergleich",
        " of 4 · Estimate": " von 4 · Schätzung"
    }),
    summary: section({
        "Anchoring": "Ankereffekt",
        "Your four estimates": "Deine vier Schätzungen",
        "Your estimate": "Deine Schätzung",
        "skipped / not answered": "übersprungen / nicht beantwortet",
        "Number you compared with": "Vergleichszahl",
        "Reference value": "Sachwert",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "Die Lösungen dienen der inhaltlichen Einordnung. Genauigkeit und Ankereffekt sind verschiedene Auswertungsfragen."
    })
} satisfies TaskRuntimeCopyEntry
