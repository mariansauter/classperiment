import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "Muovere parole",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "Vedrai parole positive e negative. A seconda della parte, devi avvicinare alcune parole e allontanarne altre. Se avvicini una parola, diventa più grande; se la allontani, diventa più piccola. Usa i tasti o i riquadri di risposta indicati, il più velocemente possibile, cercando di non sbagliare. I tasti e i riquadri mantengono il loro significato; la regola per le parole positive e negative cambia dopo la prima parte. Prima di ogni parte c’è una fase di pratica.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "I due riquadri di risposta sono sotto la cornice, uno sopra l’altro: quello in alto allontana la parola, quello in basso la avvicina. Con la tastiera usa O (allontana) e M (avvicina) con la mano destra, oppure E e C con la sinistra. Usa sempre la stessa modalità di risposta: i tasti, il mouse o il touchpad, il dito oppure una penna.",
        "2 × 8 practice words and 2 sections of 64 words": "2 × 8 parole di pratica e 2 parti da 64 parole",
        // the example on the instructions page
        "Bring closer": "Avvicina",
        "Move away": "Allontana"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "Avvicina",
        "Move away": "Allontana",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "Avvicina le parole positive; allontana quelle negative.",
        "Move positive words away; bring negative words closer.": "Allontana le parole positive; avvicina quelle negative.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "Riquadro in alto, tasto O o E: allontana. Riquadro in basso, tasto M o C: avvicina.",
        "Upper field: move away. Lower field: bring closer.": "Riquadro in alto: allontana. Riquadro in basso: avvicina.",
        // the start screen
        "The explanation and the results follow after the joint release.": "La spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "Section 1 of 2 follows this rule:": "La parte 1 di 2 segue questa regola:",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Usa sempre la stessa modalità di risposta: i tasti, il mouse o il touchpad, il dito oppure una penna.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "Prima fai pratica con 8 parole, poi segue la parte 1 con 64 parole.",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "La regola, la cornice e i due riquadri devono essere completamente visibili. Scorri la pagina o ingrandisci la finestra, poi continua.",
        "Start practice": "Inizia la pratica",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "Preparati…",
        "Practice": "Pratica",
        "Trial ": "Prova ",
        " of 8": " di 8",
        "Section ": "Parte ",
        " of 2": " di 2",
        " of 128": " di 128",
        // the specification's practice feedback
        "Correct": "Corretto",
        "Other movement": "Movimento opposto",
        "Please answer faster": "Rispondi più velocemente",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "Meno di 6 risposte su 8 erano corrette ed entro il tempo. Rileggi la regola: la fase di pratica viene ripetuta una volta, in un ordine nuovo.",
        "Repeat practice": "Ripeti la pratica",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "Anche questa volta meno di 6 risposte su 8 erano corrette ed entro il tempo, quindi il compito finisce qui senza un confronto principale valido.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "Continue": "Continua",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "La fase di pratica è finita. Segue la parte 1 di 2 con 64 parole; da adesso non vedi più se la risposta è corretta.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "La fase di pratica è finita. Segue la parte 2 di 2 con 64 parole; da adesso non vedi più se la risposta è corretta.",
        "Start section 1 of 2": "Inizia la parte 1 di 2",
        "Start section 2 of 2": "Inizia la parte 2 di 2",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "Parte 1 di 2 conclusa. Fai pure una breve pausa e continua quando vuoi.",
        "New rule for section 2:": "Nuova regola per la parte 2:",
        "The movement fields keep their meaning; the word rule changes.": "I riquadri di movimento mantengono il loro significato; cambia la regola per le parole.",
        "First you practise the new rule with 8 words.": "Prima fai pratica con la nuova regola su 8 parole.",
        "New rule read – start practice": "Regola letta: inizia la pratica",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "Hai risposto con una modalità diversa da prima. D’ora in poi usa sempre la stessa. Continua quando vuoi.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "Hai risposto con una modalità diversa da prima. Questa prova non viene conteggiata. D’ora in poi usa sempre la stessa. Continua quando vuoi.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "Prima:",
        ". Now:": ". Ora:",
        "the keys": "i tasti",
        "the mouse or touchpad": "il mouse o il touchpad",
        "your finger": "il dito",
        "a pen": "una penna",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "Il compito è in pausa: durante una parola sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova di pratica conta come non corretta. Continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "Il compito è in pausa: durante una parola sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova non viene conteggiata. Continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Continua quando vuoi.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "Il compito è in pausa: durante una parola la pagina era in secondo piano o non era la finestra attiva. Questa prova di pratica conta come non corretta. Continua quando vuoi.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "Il compito è in pausa: durante una parola la pagina era in secondo piano o non era la finestra attiva. Questa prova non viene conteggiata. Continua quando vuoi.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano o non attiva. Continua quando vuoi.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "Hai finito. Aspetta la discussione dei risultati insieme al gruppo.",
        "Done. Thank you.": "Fine, grazie!"
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "Approccio–evitamento: adattamento con zoom sulle parole",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato, quindi questa partecipazione è una ripetizione. Viene conteggiata a parte e non entra nel risultato del gruppo.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "In entrambi i tentativi di pratica prima della parte 1, meno di 6 risposte su 8 erano corrette ed entro il tempo, quindi il confronto principale non si è svolto.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "In entrambi i tentativi di pratica prima della parte 2, meno di 6 risposte su 8 erano corrette ed entro il tempo, quindi il confronto principale non si è svolto.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        // the specification's personal text
        "Your observed mapping difference is ": "La differenza tra le regole che hai ottenuto è di ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "Questo valore descrive questa partecipazione, con queste parole, queste regole e la modalità di risposta che hai usato. Non è una diagnosi della tua tendenza all’approccio o all’evitamento.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "Non tutte le 128 prove principali sono state completate, quindi per la tua partecipazione non viene calcolato un valore di confronto.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "In almeno una delle quattro condizioni ci sono meno di 16 risposte utilizzabili, quindi per la tua partecipazione non viene calcolato un valore di confronto.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "Differenza I − C",
        "non-matching minus matching rule": "regola incompatibile meno compatibile",
        "Matching rule (C)": "Regola compatibile (C)",
        "positive closer, negative away": "avvicinare positive, allontanare negative",
        "Non-matching rule (I)": "Regola incompatibile (I)",
        "positive away, negative closer": "allontanare positive, avvicinare negative",
        "Main trials": "Prove principali",
        "of 128": "di 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "Le tue quattro condizioni: mediana dei tempi utilizzabili, prime risposte corrette e prove per motivo",
        "Condition": "Condizione",
        "Median": "Mediana",
        "Correct": "Risposte corrette",
        "Usable": "Utilizzabili",
        "Other movement": "Movimento opposto",
        "Over 2000 ms": "Oltre 2000 ms",
        "Under 200 ms": "Sotto 200 ms",
        "Technical": "Problemi tecnici",
        "Positive · bring closer": "Positive · avvicina",
        "Positive · move away": "Positive · allontana",
        "Negative · bring closer": "Negative · avvicina",
        "Negative · move away": "Negative · allontana",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "Utilizzabili: prime risposte corrette tra 200 e 2000 ms nelle prove tecnicamente valide; ne servono almeno 16 per condizione.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "Corretto: prime risposte corrette tra le prove tecnicamente valide, qualunque sia il tempo.",
        "Presses during the cross (ignored):": "Risposte durante la croce (ignorate):",
        "Input:": "Modalità di risposta:",
        "keys": "tasti",
        "touch": "tocco",
        "mouse": "mouse",
        "pen": "penna",
        "mixed": "mista",
        "none": "nessuna"
    })
} satisfies TaskRuntimeCopyEntry
