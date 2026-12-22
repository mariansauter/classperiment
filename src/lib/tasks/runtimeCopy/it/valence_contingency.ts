import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "Classificare parole in fretta",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "Decidi se la parola in basso indica qualcosa di piacevole o di spiacevole, il più velocemente possibile, cercando di non sbagliare. Prima compare ogni volta una sequenza di lettere senza significato. Rispondi alla parola in basso. I tasti da usare sono indicati in fondo allo schermo.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "Puoi anche toccare i due riquadri in basso. Tieni questa pagina in primo piano mentre compaiono le parole. Puoi saltare il compito in qualsiasi momento.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 prove di pratica, poi 3 blocchi da 48 prove e 4 brevi domande"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "Piacevole",
        "Unpleasant": "Spiacevole",
        "pleasant": "piacevole",
        "unpleasant": "spiacevole",
        "left": "sinistra",
        "right": "destra",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F o il riquadro a sinistra: piacevole. J o il riquadro a destra: spiacevole.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F o il riquadro a sinistra: spiacevole. J o il riquadro a destra: piacevole.",
        "Left area: pleasant. Right area: unpleasant.": "Riquadro a sinistra: piacevole. Riquadro a destra: spiacevole.",
        "Left area: unpleasant. Right area: pleasant.": "Riquadro a sinistra: spiacevole. Riquadro a destra: piacevole.",
        // the start screen
        "These six words appear. Sort each one into its category:": "Nel compito compaiono queste sei parole. Assegna ciascuna alla sua categoria:",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "Prima 12 prove di pratica con il segno XXXX, poi 3 blocchi da 48 prove e 4 brevi domande.",
        "Start 12 practice trials": "Inizia le 12 prove di pratica",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "Pratica",
        "Trial ": "Prova ",
        " of 12": " di 12",
        "Block ": "Blocco ",
        " of 3": " di 3",
        " of 48": " di 48",
        // the specification's feedback
        "Wrong category": "Categoria sbagliata",
        "No answer": "Nessuna risposta",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "La fase di pratica è finita.",
        " of 12 correct and in time": " risposte su 12 corrette e in tempo",
        "For these words the answer did not fit or came too late:": "Per queste parole la risposta era sbagliata o è arrivata troppo tardi:",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "Alcune risposte sono arrivate in meno di 200 ms, troppo in fretta per essere conteggiate. Rispondi solo dopo aver letto la parola in basso.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "Alcune prove hanno avuto problemi tecnici (pagina in secondo piano, un’altra finestra in primo piano, finestra modificata o tempi di visualizzazione irregolari); qui non vengono conteggiate.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "Se le parole o il compito ti mettono in difficoltà, puoi saltare il compito con «Salta il compito». Va bene così.",
        "The words and their categories:": "Le parole e le loro categorie:",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "Nel compito vero e proprio, in alto compare una sequenza di lettere al posto di XXXX. Continua a rispondere alla parola in basso. 3 blocchi da 48 prove, con una pausa tra un blocco e l’altro.",
        "Start main task": "Passa al compito",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "Pausa. Quando vuoi, prosegui con «Continua».",
        "Next: block ": "Si continua con il blocco ",
        " of 3.": " di 3.",
        "Continue": "Continua",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "Per finire seguono quattro brevi domande sulle sequenze di lettere, ciascuna con al massimo 6 secondi.",
        "Question ": "Domanda ",
        " of 4": " di 4",
        "Which kind of word followed more often?": "Quale tipo di parola seguiva più spesso?",
        "don't know": "non so",
        "Keys 1 to 3, or the arrow keys and Enter.": "Tasti da 1 a 3, oppure i tasti freccia e Invio.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "Il compito è in pausa: la pagina era in secondo piano, un’altra finestra era in primo piano, oppure la dimensione della finestra o lo zoom sono cambiati durante una prova. Questa prova non viene conteggiata. Con «Riprendi» si passa alla prova successiva.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "Il compito è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano. L’ultima risposta è stata salvata. Con «Riprendi» si passa alla prova successiva.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "Il compito è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano. Con «Riprendi» si passa alla prova successiva.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "Il compito è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano. Con «Riprendi» si passa alla domanda successiva.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "Il compito è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano. Con «Riprendi» la domanda ricompare.",
        "Resume": "Riprendi",
        "Done. Thank you.": "Fine, grazie.",
        // "Skip task" and its question
        "Skip task": "Salta il compito",
        "Skip the task? Your run is then not part of the class results.": "Vuoi saltare il compito? In questo caso la tua partecipazione non entra nei risultati del gruppo.",
        "Back to the task": "Torna al compito",
        "The question follows after this trial.": "La domanda arriva dopo questa prova.",
        "You can confirm skipping after this question.": "Potrai confermare di voler saltare il compito dopo questa domanda."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "Apprendimento di contingenze di valenza: categorie di parole prevedibili",
        "You skipped the task. This run gives no values and is not part of the class results.": "Hai saltato il compito. Questa partecipazione non fornisce valori e non entra nei risultati del gruppo.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato. Questa partecipazione viene contata a parte e non entra nei risultati del gruppo.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "Più di 7 prove hanno avuto problemi tecnici (pagina in secondo piano, un’altra finestra in primo piano, finestra modificata o tempi di visualizzazione irregolari). Per questo la partecipazione non entra nel confronto del gruppo.",
        // the specification's main value
        "Additional time for rare combinations: ": "Tempo aggiuntivo nelle combinazioni rare: ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "Per ogni sequenza di lettere, la mediana dei tempi delle tue risposte corrette nelle combinazioni rare meno quella nelle combinazioni frequenti (blocchi 2 e 3), poi la media delle quattro differenze. Un valore negativo significa che eri più veloce nelle combinazioni rare.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "Per un confronto completo dei TR non ci sono abbastanza risposte corrette per tutte e quattro le sequenze di lettere.",
        "Frequent combination": "Combinazione frequente",
        "Rare combination": "Combinazione rara",
        "mean of four medians": "media di quattro mediane",
        "Errors, frequent": "Errori, comb. frequenti",
        "Errors, rare": "Errori, comb. rare",
        "blocks 2 and 3": "blocchi 2 e 3",
        "No answer in time": "Nessuna risposta in tempo",
        "blocks 2 and 3, of 96": "blocchi 2 e 3, su 96",
        "Under 200 ms": "Sotto 200 ms",
        "logged, not scored": "registrate, non valutate",
        "Rare − frequent, category named": "Rare − frequenti, categoria indicata",
        "Rare − frequent, category not named": "Rare − frequenti, categoria non indicata",
        " of 4 letter strings": " su 4 sequenze di lettere",
        "Block 1 (lead-in, not in the main value): ": "Blocco 1 (fase iniziale, non nel valore principale): ",
        "Block 2: ": "Blocco 2: ",
        "Block 3: ": "Blocco 3: ",
        "frequent ": "frequenti ",
        " · rare ": " · rare ",
        "Your four letter strings": "Le tue quattro sequenze di lettere",
        "Letter string": "Sequenza di lettere",
        "Mostly followed by": "Seguita per lo più da",
        "Your answer": "La tua risposta",
        "Fits?": "Corrisponde?",
        "pleasant words": "parole piacevoli",
        "unpleasant words": "parole spiacevoli",
        "pleasant": "piacevole",
        "unpleasant": "spiacevole",
        "don't know": "non so",
        "no answer": "nessuna risposta",
        "fits": "corrisponde",
        "does not fit": "non corrisponde",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "Risposte mancanti o sbagliate non dimostrano che hai imparato senza esserne consapevole.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "Questi valori descrivono solo questa partecipazione. Non sono una diagnosi e non dicono nulla su quanto ti piaccia una sequenza di lettere."
    })
} satisfies TaskRuntimeCopyEntry
