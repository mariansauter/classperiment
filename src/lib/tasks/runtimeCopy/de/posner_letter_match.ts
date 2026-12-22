import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "Posner-Buchstabenabgleich",
        "Two letters appear side by side.": "Zwei Buchstaben erscheinen nebeneinander.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "Haben sie denselben Namen? Groß- und Kleinschreibung spielen keine Rolle: A und a haben denselben Namen.",
        "Examples": "Beispiele",
        "Answer as quickly as you can while making as few errors as possible.": "Antworte so schnell wie möglich und mach dabei möglichst wenige Fehler."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "Gleich",
        "Different": "Verschieden",
        "Same name": "Gleicher Name",
        "Same name → Same, whether upper or lower case.": "Gleicher Name → Gleich, egal ob groß oder klein geschrieben."
    }),
    summary: section({
        "Name Cost": "Namenskosten",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa minus AA",
        "Physical Identity (AA)": "Physische Identität (AA)",
        "Name Identity (Aa)": "Namensidentität (Aa)",
        "Different Names (AB)": "Verschiedene Namen (AB)",
        "Accuracy:": "Genauigkeit:",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "Die meisten Aa-Paare wurden mit Verschieden beantwortet. Gefragt ist der Name: A und a haben denselben Namen."
    })
} satisfies TaskRuntimeCopyEntry
