import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "Scegliere e stimare",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "Rispondi a quattro brevi domande sulle tue preferenze. Ogni volta scegli l’alternativa che in questo momento ti si addice di più. Poi stimi quante persone, tra chi oggi svolge questo compito a lezione, sceglieranno l’opzione A. Includi anche la tua risposta.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "Per ora non parlare delle risposte con nessuno. Puoi saltare una domanda. ",
        "The explanation and the results are shown after the shared reveal.": "La spiegazione e i risultati compaiono quando vengono mostrati a tutti.",
        "The explanation appears right after the last question.": "La spiegazione compare subito dopo l’ultima domanda.",
        "How to respond": "Come rispondere",
        "Choose A or B, then type a percentage": "Scegli A o B, poi inserisci una percentuale",
        "Total questions: 4": "Domande totali: 4"
    }),
    runner: section({
        "Question 1 of 4": "Domanda 1 di 4",
        "A short question about your preferences": "Una breve domanda sulle tue preferenze",
        "Option A": "Opzione A",
        "Option B": "Opzione B",
        "Then your estimate in percent": "Poi la tua stima in percentuale",
        "Your answers so far are saved. The task continues with the next open question.": "Le risposte date finora sono salvate. Il compito riprende dalla prossima domanda ancora aperta.",
        "Continue to the estimate": "Vai alla stima",
        "Skip question": "Salta la domanda",
        "Your choice": "La tua scelta",
        "0 % = nobody; 100 % = everybody": "0% = nessuno; 100% = tutti",
        "Please enter a whole number from 0 to 100.": "Inserisci un numero intero da 0 a 100.",
        "Save estimate": "Salva la stima",
        "Your answers are saved.": "Le tue risposte sono state salvate."
    }, {
        "Question ": "Domanda ",
        " of 4": " di 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "Effetto del falso consenso: somiglianza presunta",
        "Your four answers": "Le tue quattro risposte",
        "Your choice": "La tua scelta",
        "skipped": "saltata",
        "not answered": "senza risposta",
        "Your estimate for option A": "La tua stima per l’opzione A",
        "No complete pair: this question is not in the comparison.": "Coppia incompleta: questa domanda non entra nel confronto.",
        "More people are needed to compare the choice groups.": "Per confrontare chi ha scelto A e chi ha scelto B servono più persone.",
        "Explanation": "Spiegazione"
    })
} satisfies TaskRuntimeCopyEntry
