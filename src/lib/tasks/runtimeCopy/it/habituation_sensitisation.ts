import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "Dove punta la freccia?",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Al centro compare per un attimo una piccola freccia. Indica dove punta, il più velocemente possibile, cercando di non sbagliare: F per sinistra, J per destra; su telefono o tablet tocca il riquadro a sinistra o a destra sotto l’immagine. A volte ai bordi compaiono per un attimo delle forme. Per il compito non contano: fai attenzione solo alla freccia. Il compito ha una breve fase di pratica e tre parti con pause, e dura circa sei minuti.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "Durante una sessione a lezione, la spiegazione e i risultati compaiono solo quando vengono mostrati a tutto il gruppo.",
        "8 practice trials, then 3 parts with 180 trials in all": "8 prove di pratica, poi 3 parti con 180 prove in tutto",
        // the example on the instructions page
        "A cross in the middle": "Una croce al centro",
        "Then the arrow: here to the left (F)": "Poi la freccia: qui verso sinistra (F)",
        "left": "sinistra",
        "right": "destra"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "Una croce al centro",
        "Then the arrow: here to the left (F)": "Poi la freccia: qui verso sinistra (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Al centro compare per un attimo una piccola freccia. Indica dove punta, il più velocemente possibile, cercando di non sbagliare: F per sinistra, J per destra; su telefono o tablet tocca il riquadro a sinistra o a destra sotto l’immagine. A volte ai bordi compaiono per un attimo delle forme. Per il compito non contano: fai attenzione solo alla freccia. Il compito ha una breve fase di pratica e tre parti con pause, e dura circa sei minuti.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "Nell’ultima parte compare alcune volte, per un attimo, una grande area scura (un solo cambio di immagine, senza sfarfallio). Puoi saltare il compito.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the answer fields
        "left": "sinistra",
        "right": "destra",
        // the status line (updated between two trials only)
        "Practice": "Pratica",
        " of 8": " di 8",
        "Part 1 of 3": "Parte 1 di 3",
        " of 96": " di 96",
        "Part 2 of 3": "Parte 2 di 3",
        " of 36": " di 36",
        "Part 3 of 3": "Parte 3 di 3",
        " of 48": " di 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "Corretto",
        "Wrong side": "Lato sbagliato",
        "Too slow": "Troppo tardi",
        "Too early": "Troppo presto",
        "No answer recorded": "Nessuna risposta registrata",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "Ora inizia la parte 1 di 3 (96 prove, senza indicazioni sulle risposte). Fai attenzione solo alla freccia.",
        "Start part 1": "Inizia la parte 1",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "Nella fase di pratica alcune risposte erano sbagliate. Ricorda: freccia verso sinistra = F (riquadro a sinistra), freccia verso destra = J (riquadro a destra).",
        "Practise again": "Ripeti la pratica",
        "Continue to part 1": "Vai alla parte 1",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "Parte 1 conclusa. Breve pausa. La parte 2 di 3 (36 prove) continua allo stesso modo: fai attenzione solo alla freccia.",
        "Start part 2": "Inizia la parte 2",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "Parte 2 conclusa. La parte 3 di 3 (48 prove) continua allo stesso modo. Ogni tanto, tra due frecce, compare per un attimo un’area al centro; non serve rispondere.",
        "Start part 3": "Inizia la parte 3",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "L’immagine e i riquadri di risposta non sono del tutto visibili. Scorri la pagina finché si vedono entrambi per intero, oppure ruota il dispositivo in verticale o ingrandisci la finestra. Poi si continua.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "Il compito si è interrotto per un attimo (pagina in secondo piano o finestra modificata). Questa prova non conta. Si continua con la prova successiva.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "Il compito si è interrotto per un attimo (pagina in secondo piano o finestra modificata). Si continua con la prova successiva.",
        "Continue": "Continua",
        // the end dialog (the specification's)
        "End task": "Interrompi il compito",
        "End the task? Your answers so far are saved but only partly evaluated.": "Vuoi davvero interrompere il compito? Le risposte date finora vengono salvate, ma analizzate solo in parte.",
        "Continue the task": "Continua il compito",
        "The dialog opens after this trial.": "La finestra di dialogo si apre dopo questa prova.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "Un’ultima domanda: avevi già fatto questo compito (frecce con forme ai bordi) prima di questa volta, anche oggi o solo per provarlo?",
        "Yes": "Sì",
        "No": "No",
        "Not sure": "Non saprei",
        "Done": "Fine",
        "Skip question": "Salta la domanda",
        "Thank you! Your answers are saved.": "Grazie! Le tue risposte sono state salvate."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "Abituazione e sensibilizzazione: distrazione da una forma ripetuta",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "You ended the task early.": "Hai interrotto il compito prima della fine.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "Su questo dispositivo il compito era già stato mostrato. Questi casi vengono contati a parte e non entrano nel risultato del gruppo.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "Rallentamento dovuto alla forma all’inizio (segmento 1)",
        "Slowing at the end of part 1 (section 4)": "Rallentamento alla fine della parte 1 (segmento 4)",
        "Decrease in slowing (section 1 minus 4)": "Riduzione del rallentamento (segmento 1 meno 4)",
        "New minus familiar shape (part 2)": "Forma nuova meno forma nota (parte 2)",
        "After the large minus after the small patch (part 3)": "Dopo l’area grande meno dopo quella piccola (parte 3)",
        "Correct answers": "Risposte corrette",
        "Typical response time without a shape (median)": "Tempo di risposta tipico senza forma (mediana)",
        "not reached (task ended earlier)": "non raggiunto (compito interrotto prima)",
        "not available (too few valid answers)": "non determinabile (troppo poche risposte valide)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "Il tuo rallentamento dovuto alla forma (tempo di risposta con forma meno senza forma, in ms): parte 1 per segmento, parte 2 con la forma nota e con quella nuova, parte 3 dopo l’area piccola e dopo quella grande. La linea tratteggiata indica lo zero.",
        "Your slowing by the shape per part (ms)": "Il tuo rallentamento dovuto alla forma per parte (ms)",
        "familiar": "nota",
        "new": "nuova",
        "after small": "dopo la piccola",
        "after large": "dopo la grande",
        "Part 1": "Parte 1",
        "Part 2": "Parte 2",
        "Part 3": "Parte 3",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "Parte 1, segmento 1",
        "Part 1, section 2": "Parte 1, segmento 2",
        "Part 1, section 3": "Parte 1, segmento 3",
        "Part 1, section 4": "Parte 1, segmento 4",
        "Part 2, familiar shape": "Parte 2, forma nota",
        "Part 2, new shape": "Parte 2, forma nuova",
        "Part 3, after the small patch": "Parte 3, dopo l’area piccola",
        "Part 3, after the large patch": "Parte 3, dopo l’area grande",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "I tuoi valori si basano su poche prove e variano molto; un valore negativo non è un errore."
    })
} satisfies TaskRuntimeCopyEntry
