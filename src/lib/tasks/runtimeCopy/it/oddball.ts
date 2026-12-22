import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "Quadrato o rombo?",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "Al centro compare di continuo una forma: un quadrato o un rombo (un quadrato appoggiato su una punta). Indica quale forma vedi, il più velocemente possibile, cercando di non sbagliare: F per il quadrato, J per il rombo. Tieni un indice su F e uno su J e non rispondere con il mouse o il touchpad. Su telefono o tablet, tocca il riquadro a sinistra o a destra sotto l’immagine e tieni un dito pronto sopra ogni riquadro (sul telefono, i due pollici). La forma resta sullo schermo finché non rispondi, al massimo per 1,5 secondi; conta la prima risposta.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Si comincia con 8 prove di pratica, in cui vedi se la risposta è corretta. Poi seguono due parti da 84 prove ciascuna, con una breve pausa in mezzo. Il compito dura in tutto circa 4 minuti.",
        "8 practice trials, then 2 parts of 84 trials each": "8 prove di pratica, poi 2 parti da 84 prove ciascuna"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "Quadrato: tasto F o riquadro a sinistra",
        "Diamond: key J or right field": "Rombo: tasto J o riquadro a destra",
        // the answer fields
        "Square": "Quadrato",
        "Diamond": "Rombo",
        // the progress line
        "Get ready …": "Preparati…",
        "Practice · trial ": "Pratica · prova ",
        " of 8": " di 8",
        "Part ": "Parte ",
        " of 2 · trial ": " di 2 · prova ",
        " of 84": " di 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "Al centro compare di continuo una forma: un quadrato o un rombo (un quadrato appoggiato su una punta). Indica quale forma vedi, il più velocemente possibile, cercando di non sbagliare: F per il quadrato, J per il rombo. Tieni un indice su F e uno su J e non rispondere con il mouse o il touchpad. Su telefono o tablet, tocca il riquadro a sinistra o a destra sotto l’immagine e tieni un dito pronto sopra ogni riquadro (sul telefono, i due pollici). La forma resta sullo schermo finché non rispondi, al massimo per 1,5 secondi; conta la prima risposta.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Si comincia con 8 prove di pratica, in cui vedi se la risposta è corretta. Poi seguono due parti da 84 prove ciascuna, con una breve pausa in mezzo. Il compito dura in tutto circa 4 minuti.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "Pratica conclusa: ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " su 8 prove corrette. Ora inizia la parte 1 con 84 prove. Da adesso vedi un messaggio solo se premi il tasto sbagliato o rispondi troppo presto o troppo tardi.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "Nella parte principale non rispondere con mouse, touchpad o penna: sul portatile usa F e J (un indice su ciascun tasto), su telefono o tablet tieni un dito sopra ogni riquadro.",
        "Start part 1": "Inizia la parte 1",
        "Repeat practice": "Ripeti la pratica",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "Pausa. La parte 1 di 2 è conclusa. Continua quando vuoi.",
        "Start part 2": "Inizia la parte 2",
        "Done – thank you!": "Fine, grazie!",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "Corretto",
        "Wrong key – that was the square (F)": "Tasto sbagliato: era il quadrato (F)",
        "Wrong key – that was the diamond (J)": "Tasto sbagliato: era il rombo (J)",
        "Wrong key": "Tasto sbagliato",
        "Too slow": "Troppo tardi",
        "Too early": "Troppo presto",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "Il compito è in pausa.",
        "The last trial does not count.": "L’ultima prova non conta.",
        "Resume": "Riprendi",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Controlla che l’area grigia con i due riquadri di risposta si veda per intero, poi continua.",
        "Continue": "Continua",
        // "End task" and its dialog, verbatim
        "End task": "Interrompi il compito",
        "End the task? Your answers so far will then not count towards the class result.": "Vuoi davvero interrompere il compito? Le risposte date finora non entreranno nel risultato del gruppo.",
        "Keep going": "Continua",
        "End": "Interrompi",
        "The question about ending appears after this trial.": "La domanda per interrompere compare dopo questa prova."
    }),
    summary: section({
        "Oddball task: rare and frequent shapes": "Paradigma oddball: forme rare e frequenti",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "You ended the task early. This round gives no difference value.": "Hai interrotto il compito prima della fine. Questa volta non si ottiene un valore di differenza.",
        "It does not count towards the class result.": "Le risposte non entrano nel risultato del gruppo.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "Forma frequente",
        "Rare shape": "Forma rara",
        "Your difference": "La tua differenza",
        "Right after a change of shape": "Subito dopo un cambio di forma",
        "varies a lot: fewer trials": "molto variabile: meno prove",
        "Wrong key: frequent / rare": "Tasto sbagliato: frequente / rara",
        "Too slow / too early": "Troppo tardi / troppo presto",
        "missing": "mancante",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "Per la differenza servono più risposte valide: in entrambe le parti almeno 10 risposte corrette alla forma rara e 40 a quella frequente, ciascuna tra 150 ms e 1,5 s.",
        "Averaged over both parts, you answered the same shape ": "In media sulle due parti, hai risposto alla stessa forma ",
        " ms more slowly when it was rare than when it was frequent.": " ms più lentamente quando era rara che quando era frequente.",
        " ms faster when it was rare than when it was frequent.": " ms più velocemente quando era rara che quando era frequente.",
        "You answered the same shape just as fast whether it was rare or frequent.": "Hai risposto alla stessa forma con la stessa velocità, che fosse rara o frequente.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "Più di una risposta su dieci è arrivata da mouse, touchpad o penna. In quel caso ogni cambio di forma richiede un movimento verso l’altro riquadro, e la forma rara segue quasi sempre l’altra forma: la tua differenza contiene quindi anche questo tempo di movimento.",
        "That is why it does not count towards the class result.": "Per questo le risposte non entrano nel risultato del gruppo.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "Nella parte 1 era raro il quadrato, nella parte 2 il rombo.",
        "In part 1 the diamond was rare, in part 2 the square.": "Nella parte 1 era raro il rombo, nella parte 2 il quadrato.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Era una ripetizione su questo dispositivo: qui vedi i tuoi valori, ma per il risultato del gruppo conta solo la prima volta."
    })
} satisfies TaskRuntimeCopyEntry
