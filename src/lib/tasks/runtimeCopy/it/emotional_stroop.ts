import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "Parole a colori",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "Premi il tasto o tocca il riquadro del colore della scritta, il più velocemente possibile, cercando di non sbagliare. Il significato della parola non conta per la risposta.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "Quattro riquadri fissi, da sinistra a destra: Blu, Verde, Arancione, Viola (tasti F, G, H, J). Restano sempre nella stessa posizione.",
        "Blue": "Blu",
        "Green": "Verde",
        "Orange": "Arancione",
        "Violet": "Viola",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "Prima 12 prove di pratica con ####, poi quattro blocchi con parole, con una breve pausa automatica dopo ciascuno dei primi tre.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "Prove totali: 12 prove di pratica, poi 96 in 4 blocchi"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "Blu",
        "Green": "Verde",
        "Orange": "Arancione",
        "Violet": "Viola",
        "Font colour": "Colore della scritta",
        // the progress lines
        "Block ": "Blocco ",
        " of 4": " di 4",
        "Practice": "Pratica",
        "Trial ": "Prova ",
        " of 12": " di 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "In questo compito compaiono anche parole spiacevoli, per esempio legate al pericolo e alla perdita. Puoi interrompere la partecipazione in qualsiasi momento.",
        "First 12 practice trials with ####, then four blocks with words.": "Prima 12 prove di pratica con ####, poi quattro blocchi con parole.",
        "Can you tell the four font colours apart here?": "Su questo schermo distingui bene i quattro colori della scritta?",
        "Yes, start practice": "Sì, inizia la pratica",
        "Skip today": "Salta per oggi",
        // the specification's practice feedback
        "Correct": "Corretto",
        "Other colour": "Colore sbagliato",
        "Please answer faster": "Rispondi più velocemente",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " di 4 completato",
        "The next block starts in": "Il prossimo blocco inizia tra",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "Il compito si è interrotto perché la pagina era in secondo piano o un’altra finestra era in primo piano. Continua quando vuoi.",
        "Continue": "Continua",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "La fase di pratica è finita. Ora compaiono delle parole. Continua a rispondere solo al colore della scritta. Nel compito vero e proprio non vedi più se la risposta era corretta.",
        "Start main part": "Passa al compito",
        "Please check the colour keys again. You can repeat the practice once.": "Ricontrolla i tasti dei colori. Puoi ripetere la pratica una volta.",
        "Repeat practice": "Ripeti la pratica",
        "Please check the colour keys again before you start.": "Prima di iniziare, controlla di nuovo i tasti dei colori.",
        "Done. Thank you.": "Fine, grazie.",
        // "End task" and its question
        "End task": "Interrompi il compito",
        "The run will remain incomplete and is not part of the comparison. End the task?": "Il compito resterà incompleto e non entrerà nel confronto. Vuoi interromperlo?",
        "The question about ending follows after this trial.": "La domanda per interrompere arriva dopo questa prova."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "Compito di Stroop emotivo: denominare i colori",
        "You skipped the task today. You can still take part in the discussion.": "Oggi hai saltato il compito. Puoi comunque partecipare alla discussione.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "Hai interrotto il compito prima della fine. Questa partecipazione è incompleta e non entra nel confronto.",
        "Your observed difference is": "La differenza che hai ottenuto è di",
        ": negative minus neutral words.": ": parole negative meno parole neutre.",
        "A single run varies a lot; it is not a test result.": "Una singola partecipazione varia molto; non è il risultato di un test.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "Per questo confronto ci sono troppo poche risposte corrette con tempi utilizzabili.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato. Questa partecipazione viene contata a parte e non entra nei risultati del gruppo.",
        "Difference": "Differenza",
        "negative minus neutral words": "parole negative meno neutre",
        "Negative words": "Parole negative",
        "Neutral words": "Parole neutre",
        "Errors:": "Errori:",
        "Your four blocks in the order shown": "I tuoi quattro blocchi nell’ordine in cui sono comparsi",
        "Block": "Blocco",
        "Words": "Parole",
        "Median": "Mediana",
        "Correct of 24": "Corrette su 24",
        "Usable times": "Tempi utilizzabili",
        "Not shown": "Non mostrato",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "Sono tempi utilizzabili le risposte corrette tra 200 e 1800 ms nelle prove senza interruzioni. Un blocco conta se ha almeno 18 risposte corrette su 24 e almeno 12 tempi utilizzabili; per i tuoi valori servono tutti e quattro i blocchi.",
        "Errors: another colour or no answer in time.": "Errori: un altro colore o nessuna risposta in tempo."
    })
} satisfies TaskRuntimeCopyEntry
