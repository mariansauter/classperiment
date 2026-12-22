import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "Due parole e un punto",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Guarda il segno al centro. Poi appaiono due parole. Quando compare il punto, indica se è a sinistra o a destra, il più velocemente possibile, cercando di non sbagliare. Non devi giudicare le parole.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "Premi F o tocca il riquadro a sinistra se il punto è a sinistra, J o il riquadro a destra se è a destra. Hai fino a 1,5 secondi; conta la prima risposta.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Prima fai 8 prove di pratica e dopo ogni risposta vedi se era corretta. Durante la lezione, la spiegazione e i risultati compaiono quando vengono mostrati a tutto il gruppo.",
        "8 practice trials, then 96 trials in 2 blocks": "8 prove di pratica, poi 96 prove in 2 blocchi",
        // the example on the instructions page
        "Two words": "Due parole",
        "Then a dot: here on the left": "Poi un punto: qui a sinistra",
        "left": "sinistra",
        "right": "destra"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "Due parole",
        "Then a dot: here on the left": "Poi un punto: qui a sinistra",
        // the answer areas (the specification's sides)
        "left": "sinistra",
        "right": "destra",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Guarda il segno al centro. Poi appaiono due parole. Quando compare il punto, indica se è a sinistra o a destra, il più velocemente possibile, cercando di non sbagliare. Non devi giudicare le parole.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "Premi F o tocca il riquadro a sinistra se il punto è a sinistra, J o il riquadro a destra se è a destra.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "Alcune parole riguardano paura, conflitti e dolore. Puoi saltare il compito.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the status line
        "Get ready …": "Preparati…",
        "Practice trial ": "Prova di pratica ",
        " of 8": " di 8",
        "Trial ": "Prova ",
        " of 96": " di 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "Corretto",
        "The dot was on the left.": "Il punto era a sinistra.",
        "The dot was on the right.": "Il punto era a destra.",
        "No answer recorded": "Nessuna risposta registrata",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "La fase di pratica è finita. Seguono 96 prove in due blocchi, con una breve pausa dopo 48; da adesso non vedi più se la risposta è corretta.",
        "Start 96 trials": "Inizia le 96 prove",
        "Short break. Continue when you are ready.": "Breve pausa. Continua quando vuoi.",
        "Continue": "Continua",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "Interrompi qui il compito",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "Vuoi interrompere qui il compito? Le risposte date finora vengono salvate, ma questa volta non si ottiene un valore di differenza.",
        "Continue the task": "Continua il compito",
        "End the task": "Interrompi il compito",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "Controlla che il campo grigio con i due riquadri di risposta sia completamente visibile, poi continua.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Il compito è in pausa perché durante una prova sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova non viene conteggiata. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Questa prova non viene conteggiata. Continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Continua quando vuoi.",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "Dot-probe emotivo: una dimostrazione metodologica",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "You ended the task early. This round gives no difference value.": "Hai interrotto il compito prima della fine. Questa volta non si ottiene un valore di differenza.",
        "Your difference in this round:": "La tua differenza in questa partecipazione:",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(punto sulla parola neutra meno punto sulla parola emotiva). Descrive solo questa partecipazione e non dice nulla sul tuo livello di ansia.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "Per il confronto mancano risposte: servono almeno 16 risposte corrette e valide in ciascuna delle quattro combinazioni.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "Per i valori dei due blocchi servono almeno 8 risposte corrette e valide per combinazione e per blocco.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "Una parola di ogni coppia era emotiva (negativa), l’altra neutra. Congruente: il punto compariva dove c’era la parola emotiva. Incongruente: compariva dove c’era la parola neutra. I due tipi erano ugualmente frequenti. Una differenza positiva significa che questa volta hai risposto più in fretta ai punti sulla parola emotiva; valori pari a zero o negativi sono altrettanto validi.",
        "Difference": "Differenza",
        "incongruent minus congruent": "incongruente meno congruente",
        "Block 1": "Blocco 1",
        "Block 2": "Blocco 2",
        "Block 1 (ms)": "Blocco 1 (ms)",
        "Block 2 (ms)": "Blocco 2 (ms)",
        "difference in block 1": "differenza nel blocco 1",
        "difference in block 2": "differenza nel blocco 2",
        "Correct answers": "Risposte corrette",
        "of": "di",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "Il tuo tempo di reazione mediano per combinazione (risposte corrette tra 150 e 1500 ms), con le risposte valide sul totale delle prove mostrate e le mediane dei due blocchi. Congruente è la media delle prime due righe, incongruente la media delle ultime due.",
        "Combination": "Combinazione",
        "Median": "Mediana",
        "Valid": "Valide",
        "Emotional left, dot left": "Emotiva a sinistra, punto a sinistra",
        "Emotional right, dot right": "Emotiva a destra, punto a destra",
        "Emotional left, dot right": "Emotiva a sinistra, punto a destra",
        "Emotional right, dot left": "Emotiva a destra, punto a sinistra",
        "congruent": "congruente",
        "incongruent": "incongruente",
        "Correct answers when the dot was at the emotional word:": "Risposte corrette quando il punto era sulla parola emotiva:",
        ", at the neutral word:": ", sulla parola neutra:",
        ". Errors:": ". Errori:",
        ", no answer within 1.5 seconds:": ", nessuna risposta entro 1,5 secondi:",
        ", too early (under 150 ms):": ", troppo presto (sotto 150 ms):",
        ", technically disturbed:": ", con problemi tecnici:"
    })
} satisfies TaskRuntimeCopyEntry
