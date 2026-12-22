import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "Pari o dispari?",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "In ogni prova compare una cifra al centro. Decidi se è pari o dispari, il più velocemente possibile, cercando di non sbagliare.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "Una risposta corrisponde al lato sinistro, l’altra al lato destro. Il compito ha due parti; dopo la prima parte l’assegnazione si inverte. Prima di ogni parte vedi l’assegnazione e fai 8 prove di pratica: dopo ognuna vedi se era corretta.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "Sul portatile: indice sinistro su F, indice destro su J, e non usare il mouse. Sul telefono: tienilo in verticale con entrambe le mani e tocca il riquadro a sinistra con il pollice sinistro e quello a destra con il pollice destro.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "In tutto ci sono 160 prove. Il compito dura circa 5 minuti."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "sinistra (F)",
        "right (J)": "destra (J)",
        "Which side is even and which is odd is shown before each part.": "Prima di ogni parte vedi quale lato è pari e quale dispari.",
        // the progress line
        "Get ready …": "Preparati…",
        "Practice · trial ": "Pratica · prova ",
        " of 8": " di 8",
        "Part ": "Parte ",
        " of 2 · trial ": " di 2 · prova ",
        " of 80": " di 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "pari",
        "odd": "dispari",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "Lato sinistro, tasto F: pari · Lato destro, tasto J: dispari",
        "Left side – key F: odd · Right side – key J: even": "Lato sinistro, tasto F: dispari · Lato destro, tasto J: pari",
        "Left field – left thumb: even · Right field – right thumb: odd": "Riquadro sinistro, pollice sinistro: pari · Riquadro destro, pollice destro: dispari",
        "Left field – left thumb: odd · Right field – right thumb: even": "Riquadro sinistro, pollice sinistro: dispari · Riquadro destro, pollice destro: pari",
        // the screens, verbatim
        "Part 1 of 2": "Parte 1 di 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "Rispondi il più velocemente possibile, cercando di non sbagliare. Prima fai 8 prove di pratica, in cui vedi se la risposta è corretta.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        "Practice is over: ": "Pratica conclusa: ",
        " of 8 correct. Part ": " su 8 risposte corrette. Ora inizia la parte ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " di 2: 80 prove con questa assegnazione. Da adesso vedi un messaggio solo dopo un errore.",
        "Please answer with the keys F and J, not with the mouse.": "Rispondi con i tasti F e J, non con il mouse.",
        "Start part 1": "Inizia la parte 1",
        "Start part 2": "Inizia la parte 2",
        "Repeat practice": "Ripeti la pratica",
        "Part 1 is done – take a short break. Now the assignment switches:": "La parte 1 è conclusa: fai una breve pausa. Ora l’assegnazione si inverte:",
        "You first practise 8 trials with feedback again.": "Prima fai di nuovo 8 prove di pratica, in cui vedi se la risposta è corretta.",
        "Done – thank you!": "Fine, grazie!",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "Corretto",
        "Wrong": "Errore",
        "Too slow": "Troppo tardi",
        "Too early": "Troppo presto",
        "Left: even · Right: odd": "Sinistra: pari · Destra: dispari",
        "Left: odd · Right: even": "Sinistra: dispari · Destra: pari",
        "Too early – wait until the digit appears.": "Troppo presto: aspetta che compaia la cifra.",
        // the pause page, verbatim
        "The task is paused.": "Il compito è in pausa.",
        "The last trial does not count.": "L’ultima prova non conta.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "Controlla che l’area grigio chiaro con la cifra e i due riquadri di risposta si vedano per intero, poi scegli «Riprendi».",
        "Resume": "Riprendi",
        // "End task" and its dialog, verbatim
        "End task": "Interrompi il compito",
        "End the task? Your answers so far will then not count towards the class result.": "Vuoi davvero interrompere il compito? Le risposte date finora non entreranno nel risultato del gruppo.",
        "Keep going": "Continua",
        "End": "Interrompi",
        "The question about ending appears after this trial.": "La domanda per interrompere compare dopo questa prova."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "Effetto SNARC: numeri e spazio nel giudizio di parità",
            "You skipped the task.": "Hai saltato il compito.",
            "Your participation is counted.": "La tua partecipazione viene conteggiata.",
            "You ended the task early. This round gives no slope.": "Hai interrotto il compito prima della fine. Questa volta non c’è una pendenza.",
            "It does not count towards the class result.": "Le risposte non entrano nel risultato del gruppo.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "La tua pendenza",
            "per number step": "per unità",
            "Large minus small digits": "Cifre grandi meno piccole",
            "Correct": "Risposte corrette",
            "Response time (median)": "Tempo di reazione (mediana)",
            "missing": "mancante",
            // the personal figure
            "right minus left (ms)": "destra meno sinistra (ms)",
            "Digit": "Cifra",
            "Above 0: faster on the left · below 0: faster on the right": "Sopra 0: più veloce a sinistra · sotto 0: più veloce a destra",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "Per ogni unità in più, il lato destro ha guadagnato in media ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " ms rispetto al sinistro: le risposte ai numeri piccoli erano relativamente più rapide a sinistra, quelle ai numeri grandi a destra.",
            "With every number one step larger, the left side gained ": "Per ogni unità in più, il lato sinistro ha guadagnato in media ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " ms rispetto al destro: è la direzione opposta allo schema tipico di chi legge da sinistra a destra.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "Nel tuo caso la differenza tra destra e sinistra non dipendeva dalla grandezza del numero (pendenza 0,0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "Un singolo valore da 160 prove è molto incerto: ripetendo il compito si otterrebbe probabilmente un valore ben diverso, e anche con un effetto reale molte persone mostrano per caso la direzione opposta.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "Per la pendenza servono più risposte valide: per ogni cifra, almeno 5 risposte corrette tra 200 e 1500 ms su ciascun lato.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Era una ripetizione su questo dispositivo: qui vedi i tuoi valori, ma per il risultato del gruppo conta solo la prima volta.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "Hai risposto soprattutto con il mouse o una penna. Un puntatore che si sposta tra i riquadri cambia i tempi di reazione di ciascun lato.",
            "That is why this round does not count towards the class result.": "Per questo le risposte non entrano nel risultato del gruppo."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "Differenza destra meno sinistra per cifra, con retta di regressione, pendenza ",
            " ms per number step": " ms per unità"
        }
    )
} satisfies TaskRuntimeCopyEntry
