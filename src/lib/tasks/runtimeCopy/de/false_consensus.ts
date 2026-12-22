import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "Entscheiden und einschätzen",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "Du beantwortest vier kurze Fragen zu deinen Vorlieben. Wähle jeweils die Alternative, die im Moment eher zu dir passt. Danach schätzt du, wie viele Personen, die diese Aufgabe heute in deinem Kurs bearbeiten, Option A wählen werden. Zähle dich selbst mit.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "Bitte besprich deine Antworten noch nicht mit anderen. Du kannst eine Frage auslassen. ",
        "The explanation and the results are shown after the shared reveal.": "Die Erklärung und Ergebnisse werden nach gemeinsamer Freigabe angezeigt.",
        "The explanation appears right after the last question.": "Die Erklärung erscheint direkt nach der letzten Frage.",
        "How to respond": "So antwortest du",
        "Choose A or B, then type a percentage": "A oder B wählen, dann eine Prozentzahl eingeben",
        "Total questions: 4": "Fragen gesamt: 4"
    }),
    runner: section({
        "Question 1 of 4": "Frage 1 von 4",
        "A short question about your preferences": "Eine kurze Frage zu deinen Vorlieben",
        "Option A": "Option A",
        "Option B": "Option B",
        "Then your estimate in percent": "Dann deine Schätzung in Prozent",
        "Your answers so far are saved. The task continues with the next open question.": "Deine bisherigen Antworten sind gespeichert. Die Aufgabe geht mit der nächsten offenen Frage weiter.",
        "Continue to the estimate": "Weiter zur Schätzung",
        "Skip question": "Frage auslassen",
        "Your choice": "Deine Wahl",
        "0\u00a0% = nobody; 100\u00a0% = everybody": "0\u00a0% = niemand; 100\u00a0% = alle",
        "Please enter a whole number from 0 to 100.": "Bitte gib eine ganze Zahl von 0 bis 100 ein.",
        "Save estimate": "Schätzung speichern",
        "Your answers are saved.": "Deine Antworten sind gespeichert."
    }, {
        "Question ": "Frage ",
        " of 4": " von 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "False-Consensus-Effekt: angenommene Ähnlichkeit",
        "Your four answers": "Deine vier Antworten",
        "Your choice": "Deine Wahl",
        "skipped": "ausgelassen",
        "not answered": "nicht beantwortet",
        "Your estimate for option A": "Deine Schätzung für Option A",
        "No complete pair: this question is not in the comparison.": "Kein vollständiges Paar: Diese Frage geht nicht in den Vergleich ein.",
        "More people are needed to compare the choice groups.": "Für den Vergleich der Wahlgruppen werden weitere Personen benötigt.",
        "Explanation": "Erklärung"
    })
} satisfies TaskRuntimeCopyEntry
