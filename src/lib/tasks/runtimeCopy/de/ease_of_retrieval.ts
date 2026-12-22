import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "Erinnern und einschätzen",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "Du erinnerst dich zuerst an einige Alltagssituationen und beantwortest danach zwei kurze Fragen. Schreibe nur knappe Stichwörter und keine Namen oder vertraulichen Einzelheiten auf. Deine Notizen werden nicht im Kurs angezeigt.",
        "Afterwards, answer according to your impression at this moment. ": "Antworte anschließend nach deinem momentanen Eindruck. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "Die Erklärung und die Ergebnisse erscheinen nach gemeinsamer Freigabe.",
        "The explanation and your result appear right after the task.": "Die Erklärung und dein Ergebnis erscheinen direkt nach der Aufgabe."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "Fortschritt",
        "Remember": "Erinnern",
        "Judge": "Einschätzen",
        "Finish": "Abschluss",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "Erinnerungsphase starten",
        "Continue to judging": "Weiter zur Einschätzung",
        "I can't think of anything else right now – continue": "Mir fällt gerade nichts Weiteres ein\u00a0– weiter",
        "Save answer": "Antwort speichern",
        "Skip question": "Frage auslassen",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "Verbleibende Sekunden",
        "seconds left": "Sekunden übrig",
        "Time is up.": "Die Zeit ist abgelaufen.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "Situation",
        "Available once every field holds at least three characters, or when the time is up.": "Wird aktiv, sobald jedes Feld mindestens drei Zeichen enthält oder die Zeit abgelaufen ist.",
        "Choose a value first, then save it.": "Wähle zuerst einen Wert und speichere ihn dann.",
        "Your answers are saved.": "Deine Antworten sind gespeichert.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "Deine Stichwörter dienen nur dir. Für die Auswertung bleiben die Anzahl, die benötigte Zeit und deine Antworten auf die beiden Skalen erhalten."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "Verfügbarkeitsheuristik: Leichtigkeit des Erinnerns",
        "Situations requested": "Angeforderte Situationen",
        "Keywords entered": "Eingetragene Stichwörter",
        "fields with at least 3 characters": "Felder mit mindestens 3 Zeichen",
        "Your self-rating": "Deine Selbsteinschätzung",
        "Ease of recall": "Leichtigkeit des Erinnerns",
        "Skipped": "Ausgelassen",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "Das ist deine Einschätzung in diesem Durchgang. Die Aufgabe ist kein Persönlichkeitstest.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "Dieses Gerät hatte die Erinnerungsphase in dieser Sitzung schon begonnen. Ein solcher Durchgang wird getrennt gezählt und gehört nicht zu den Klassenergebnissen."
    })
} satisfies TaskRuntimeCopyEntry
