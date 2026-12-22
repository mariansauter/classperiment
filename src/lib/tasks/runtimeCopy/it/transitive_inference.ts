import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "Scoprire una classifica",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "Sei nomi inventati formano un’unica classifica fissa. Per ogni coppia scegli il nome che sta più in alto. All’inizio puoi tirare a indovinare. Durante l’apprendimento vedi quale nome sta più in alto. Più avanti ti verranno proposte coppie note e nuove, e non vedrai più se la risposta è corretta. La classifica resta la stessa. Non prendere appunti.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "Rispondi con la carta a sinistra o a destra, oppure con i tasti F (sinistra) e J (destra). Ogni coppia resta sullo schermo al massimo 4 secondi. Non c’è l’opzione «Non so» e non si possono saltare singole coppie; puoi interrompere il compito in qualsiasi momento con «Interrompi il compito».",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 confronti di pratica, da 2 a 4 blocchi di apprendimento da 20 confronti, poi 48 confronti di test"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "Prima quattro confronti di pratica con altri due nomi. Non vengono valutati.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "Scegli il nome che sta più in alto: carta a sinistra o F, carta a destra o J.",
        "Choose the name that ranks higher: tap its card.": "Scegli il nome che sta più in alto: tocca la sua carta.",
        // the specification's buttons
        "Start practice": "Inizia la pratica",
        "Start learning": "Inizia l’apprendimento",
        "Start test": "Inizia il test",
        // the specification's counters
        "Practice comparison ": "Confronto di pratica ",
        " of 4": " di 4",
        "Learning block ": "Blocco di apprendimento ",
        " of at most 4": " su un massimo di 4",
        "Comparison ": "Confronto ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · Confronto ",
        " of 20": " di 20",
        " of 48": " di 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "Corretto: ",
        " ranks higher.": " sta più in alto.",
        "No answer. ": "Nessuna risposta. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "Breve pausa. Tra poco inizia il blocco di apprendimento ",
        " of at most 4 follows in a moment.": " su un massimo di 4.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "La fase di pratica è finita. Ora inizia la fase di apprendimento con i sei nomi della classifica.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "Dopo ogni risposta vedi quale nome sta più in alto. Ci sono da 2 a 4 blocchi di apprendimento da 20 confronti.",
        // the end of learning, called neutrally
        "The learning phase is over.": "La fase di apprendimento è finita.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "Ora seguono 48 confronti e non vedrai più se la risposta era corretta. Alcune coppie le conosci dalla fase di apprendimento, altre sono nuove. Come prima, scegli il nome che sta più in alto; la classifica è la stessa. Se hai dubbi, decidi come meglio puoi.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "La fase di pratica è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano. Questo confronto di pratica viene mostrato di nuovo. Continua quando vuoi.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "La fase di pratica è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano. Si passa al prossimo confronto di pratica. Continua quando vuoi.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "La fase di pratica è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano. La fase di pratica è conclusa. Continua quando vuoi.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "La pagina era in secondo piano o un’altra finestra era in primo piano. Per questo la partecipazione non entra nel risultato del gruppo; vedrai comunque il tuo risultato. Continua quando vuoi.",
        "Continue": "Continua",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "La partecipazione resterà incompleta. Vuoi interrompere il compito?",
        "End task": "Interrompi il compito",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "Inferenza transitiva: apprendere un ordine nascosto",
        "You ended the task early. This run gives no transfer value.": "Hai interrotto il compito prima della fine. Questa partecipazione non fornisce un valore di trasferimento.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "La partecipazione è stata interrotta: la pagina era in secondo piano, un’altra finestra era in primo piano oppure durante un confronto è stata aperta la finestra di interruzione. Non entra nel risultato del gruppo; i tuoi valori si riferiscono solo a questa partecipazione.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato (esposizione precedente). Questa partecipazione viene conteggiata a parte e non entra nel risultato del gruppo.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "Il criterio di apprendimento è stato raggiunto.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "Il criterio di apprendimento non è stato raggiunto entro i blocchi disponibili. Il valore del test descrive quindi una classifica che forse non era ancora appresa con sicurezza.",
        "Learning blocks completed:": "Blocchi di apprendimento completati:",
        "Block ": "Blocco ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": ": ",
        " of 20 correct": " corrette su 20",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "Troppe decisioni mancanti:",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " confronti di test su 48 senza risposta. I valori del test vengono mostrati solo a te, a titolo descrittivo.",
        "Untrained inner pairs": "Coppie interne non esercitate",
        "correct: ": "corrette: ",
        " of 24": " su 24",
        "Trained neighbouring pairs": "Coppie adiacenti esercitate",
        " of 10": " su 10",
        "Untrained pairs with an endpoint": "Coppie non esercitate con un estremo",
        " of 14": " su 14",
        "First encounter with each inner pair": "Primo incontro con ogni coppia interna",
        "correct out of 3 – very few comparisons, very uncertain": "corrette su 3: pochissimi confronti, valore molto incerto",
        "Rank distance": "Distanza di rango",
        "Distance 2: ": "Distanza 2: ",
        "Distance 3: ": "Distanza 3: ",
        "Accuracy at distance 3 minus distance 2:": "Accuratezza a distanza 3 meno distanza 2:",
        " points": " punti",
        "Time of correct answers (median): distance 2 ": "Tempo delle risposte corrette (mediana): distanza 2 ",
        " ms, distance 3 ": " ms, distanza 3 ",
        " ms; distance 2 minus distance 3: ": " ms; distanza 2 meno distanza 3: ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "Per il confronto dei tempi non ci sono abbastanza risposte corrette in tutte e tre le coppie interne.",
        "No answer within 4 s:": "Nessuna risposta entro 4 s:",
        " of 48": " di 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "Questi valori si riferiscono solo a questa partecipazione. Non sono una diagnosi né un voto; da questo compito da solo non si può stabilire come è stata appresa la classifica.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "Mostra la classifica",
        "highest rank": "rango più alto",
        "lowest rank": "rango più basso"
    })
} satisfies TaskRuntimeCopyEntry
