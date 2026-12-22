import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "Abbinare parole",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "Abbina le parole usando i due lati di risposta. Le etichette delle categorie in alto ti dicono quale lato usare. Rispondi il più velocemente possibile, cercando di non sbagliare. Se compare una croce, correggi la risposta per andare avanti. Quando le categorie cambiano, rileggi le istruzioni. Le sezioni sono sette. Durante la lezione, la spiegazione e i risultati compaiono quando vengono mostrati a tutto il gruppo.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "Premi F per il lato sinistro e J per il lato destro, oppure, su uno schermo touch, tocca i due pulsanti laterali.",
        "Total trials: 190 in 7 sections": "Prove totali: 190 in 7 sezioni"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "In questo compito ogni parola appartiene a una sola di queste categorie. Abbina sempre le parole secondo questa assegnazione.",
        "Start the first section": "Inizia la prima sezione",
        "Back to the section": "Torna alla sezione",
        "End run": "Interrompi il compito",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "Vuoi davvero interrompere il compito? Le risposte date finora vengono salvate, ma senza tutte e sette le sezioni non c’è un punteggio D.",
        "Continue the task": "Continua il compito",
        "Yes, end the run": "Sì, interrompi",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "Ora i lati di Blumen e Insekten sono invertiti. Angenehm e Unangenehm restano dove sono.",
        "The sides for Fiori and Insetti are now swapped. Piacevole and Spiacevole keep their sides.": "Ora i lati di Fiori e Insetti sono invertiti. Piacevole e Spiacevole restano dove sono.",
        "When you are ready, start section 1 of 7.": "Quando vuoi, inizia la sezione 1 di 7.",
        "When you are ready, start section 2 of 7.": "Quando vuoi, inizia la sezione 2 di 7.",
        "When you are ready, start section 3 of 7.": "Quando vuoi, inizia la sezione 3 di 7.",
        "When you are ready, start section 4 of 7.": "Quando vuoi, inizia la sezione 4 di 7.",
        "When you are ready, start section 5 of 7.": "Quando vuoi, inizia la sezione 5 di 7.",
        "When you are ready, start section 6 of 7.": "Quando vuoi, inizia la sezione 6 di 7.",
        "When you are ready, start section 7 of 7.": "Quando vuoi, inizia la sezione 7 di 7.",
        "Start section 1": "Inizia la sezione 1",
        "Start section 2": "Inizia la sezione 2",
        "Start section 3": "Inizia la sezione 3",
        "Start section 4": "Inizia la sezione 4",
        "Start section 5": "Inizia la sezione 5",
        "Start section 6": "Inizia la sezione 6",
        "Start section 7": "Inizia la sezione 7",
        "Show the category overview": "Mostra la panoramica delle categorie",
        "Section ": "Sezione ",
        " of 7": " di 7",
        " of ": " di ",
        "Please sort the word to one of the two sides.": "Abbina la parola a uno dei due lati.",
        "Wrong side": "Lato sbagliato",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "Il compito è in pausa perché il telefono è stato girato in verticale. Questa parola non viene conteggiata. Continua quando vuoi.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "Il compito è in pausa perché il telefono è stato girato in verticale. Continua quando vuoi.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano o non attiva. Questa parola non viene conteggiata. Continua quando vuoi.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano o non attiva. Continua quando vuoi.",
        "Continue": "Continua",
        "Done. Thank you.": "Fine, grazie!"
    }),
    summary: section({
        "IAT: flowers and insects": "IAT: fiori e insetti",
        "Your observed D score is ": "Il tuo punteggio D osservato è ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". In questo compito i valori positivi indicano risposte più rapide per fiori + piacevole; i valori negativi indicano risposte più rapide per insetti + piacevole. Il risultato può variare da una volta all’altra.",
        "No D score could be computed for your run:": "Per la tua partecipazione non è stato possibile calcolare un punteggio D:",
        "The run was ended early.": "Il compito è stato interrotto prima della fine.",
        "Too few usable answers after an interruption.": "Troppo poche risposte utilizzabili dopo un’interruzione.",
        "Too few usable answers because some answers took longer than 10 seconds.": "Troppo poche risposte utilizzabili, perché alcune risposte hanno richiesto più di 10 secondi.",
        "Too many answers were faster than 300 ms.": "Troppe risposte erano più veloci di 300 ms.",
        "Too few usable answers in at least one combined section.": "Troppo poche risposte utilizzabili in almeno una sezione combinata.",
        "The answer times showed no measurable spread.": "I tempi delle risposte non mostravano una variabilità misurabile.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato, quindi questa partecipazione è una ripetizione. Viene conteggiata a parte e non entra nel risultato del gruppo.",
        "D score": "Punteggio D",
        "positive: faster for flowers + pleasant": "positivo: più veloce per fiori + piacevole",
        "Time A: flowers + pleasant": "Tempo A: fiori + piacevole",
        "Time B: insects + pleasant": "Tempo B: insetti + piacevole",
        "mean, incl. error correction": "media, incl. correzione degli errori",
        "First answer wrong, A": "Prima risposta errata, A",
        "First answer wrong, B": "Prima risposta errata, B",
        "of the valid trials": "delle prove valide",
        "Usable answers": "Risposte utilizzabili",
        "of 120 in sections 3, 4, 6 and 7": "su 120 nelle sezioni 3, 4, 6 e 7",
        "Your start: insects + pleasant together in sections 3 and 4.": "Hai cominciato con insetti + piacevole insieme nelle sezioni 3 e 4.",
        "Your start: flowers + pleasant together in sections 3 and 4.": "Hai cominciato con fiori + piacevole insieme nelle sezioni 3 e 4.",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "I tempi vanno dalla comparsa di una parola alla risposta corretta, compresa la correzione dopo una croce. Le risposte oltre 10 s e le prove non valide per motivi tecnici non vengono usate."
    })
} satisfies TaskRuntimeCopyEntry
