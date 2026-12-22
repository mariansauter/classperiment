import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "Ricordare e valutare",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "Prima ricordi alcune situazioni quotidiane, poi rispondi a due brevi domande. Scrivi solo brevi parole chiave, senza nomi né dettagli riservati. Le tue note non vengono mostrate al gruppo.",
        "Afterwards, answer according to your impression at this moment. ": "Poi rispondi in base all’impressione che hai in questo momento. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "La spiegazione e i risultati compaiono quando vengono mostrati a tutti.",
        "The explanation and your result appear right after the task.": "La spiegazione e il tuo risultato compaiono subito dopo il compito."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "Avanzamento",
        "Remember": "Ricordare",
        "Judge": "Valutare",
        "Finish": "Fine",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "Inizia la fase di ricordo",
        "Continue to judging": "Passa alla valutazione",
        "I can't think of anything else right now – continue": "Non mi viene in mente altro, continua",
        "Save answer": "Salva la risposta",
        "Skip question": "Salta la domanda",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "Secondi rimasti",
        "seconds left": "secondi rimasti",
        "Time is up.": "Tempo scaduto.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "Situazione",
        "Available once every field holds at least three characters, or when the time is up.": "Si attiva quando ogni campo contiene almeno tre caratteri o quando il tempo è scaduto.",
        "Choose a value first, then save it.": "Prima scegli un valore, poi salvalo.",
        "Your answers are saved.": "Le tue risposte sono state salvate.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "Le parole chiave servono solo a te. Per l’analisi si conservano il loro numero, il tempo che hai impiegato e le risposte sulle due scale."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "Euristica della disponibilità: facilità di recupero",
        "Situations requested": "Situazioni richieste",
        "Keywords entered": "Parole chiave inserite",
        "fields with at least 3 characters": "campi con almeno 3 caratteri",
        "Your self-rating": "La tua autovalutazione",
        "Ease of recall": "Facilità di ricordo",
        "Skipped": "Saltata",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "È il tuo giudizio in questa partecipazione. Il compito non è un test di personalità.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "Su questo dispositivo la fase di ricordo era già stata avviata in questa sessione. Una partecipazione così viene conteggiata a parte e non entra nel risultato del gruppo."
    })
} satisfies TaskRuntimeCopyEntry
