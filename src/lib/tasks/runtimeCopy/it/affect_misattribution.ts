import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "Giudicare simboli",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Vedrai per un attimo una fotografia o un quadrato grigio, seguiti da un simbolo sconosciuto. Giudica solo il simbolo: ti sembra più piacevole o più spiacevole? Non esiste una risposta giusta. Quando compare il motivo in bianco e nero, rispondi seguendo la prima impressione. L’immagine precedente può influenzare la tua impressione; cerca di basare la risposta solo sul simbolo. Ci sono sei prove di pratica e due sezioni da 30 prove. Durante la lezione, la spiegazione e i risultati compaiono quando vengono mostrati a tutto il gruppo.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "Rispondi con F e J oppure con i due riquadri di risposta sotto la cornice dell’immagine. Prima della fase di pratica vedi quale lato corrisponde a «piuttosto piacevole».",
        "Two symbols of the kind you will judge:": "Due simboli del tipo che dovrai giudicare:",
        "6 practice trials, then 60 trials in 2 sections": "6 prove di pratica, poi 60 prove in 2 sezioni"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "F / sinistra: piuttosto piacevole. J / destra: piuttosto spiacevole.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "F / sinistra: piuttosto spiacevole. J / destra: piuttosto piacevole.",
        "rather pleasant": "piuttosto piacevole",
        "rather unpleasant": "piuttosto spiacevole",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "Il compito contiene immagini piacevoli e spiacevoli di scene quotidiane, animali e natura.",
        "Loading the pictures …": "Caricamento delle immagini…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "Le immagini non sono ancora caricate del tutto. Ripeti tra un momento.",
        "Try again": "Ripeti",
        "First six practice trials, then two sections of 30 symbols.": "Prima sei prove di pratica, poi due sezioni da 30 simboli.",
        "Start practice": "Inizia la pratica",
        "Skip today": "Salta per oggi",
        "Get ready …": "Preparati…",
        "Practice": "Fase di pratica",
        "Trial ": "Prova ",
        " of 6": " di 6",
        "Section ": "Sezione ",
        " of 2": " di 2",
        " of 60 done": " di 60 completate",
        // the practice interval (the specification's texts)
        "Answer recorded": "Risposta registrata",
        "Please answer once the pattern appears": "Rispondi quando compare il motivo",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "Meno di quattro risposte sono arrivate in tempo. Rispondi appena compare il motivo in bianco e nero. La fase di pratica viene ripetuta una volta, in un ordine nuovo.",
        "Repeat practice": "Ripeti la pratica",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "Anche nella ripetizione meno di quattro risposte sono arrivate in tempo, quindi il compito finisce qui senza la parte principale.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "Continue": "Continua",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "La fase di pratica è finita. Seguono due sezioni da 30 simboli; da adesso dopo le risposte non compare più nessun messaggio.",
        "Section 1 of 2 – Start": "Sezione 1 di 2 – Inizia",
        "Short break. Continue when you are ready.": "Breve pausa. Continua quando vuoi.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "Sezione 2 di 2 – Continua",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "Il compito è in pausa perché durante una prova sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova di pratica viene mostrata di nuovo. Continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "Il compito è in pausa perché durante una prova sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova non viene conteggiata. Continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Continua quando vuoi.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano o non attiva. Questa prova di pratica viene mostrata di nuovo. Continua quando vuoi.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano o non attiva. Questa prova non viene conteggiata. Continua quando vuoi.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano o non attiva. Continua quando vuoi.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "Le tue risposte si basavano soprattutto sui simboli o sulle immagini precedenti?",
        "The symbols": "I simboli",
        "The preceding pictures": "Le immagini precedenti",
        "Both": "Entrambi",
        "Unsure": "Non so",
        "Prefer not to say": "Preferisco non rispondere",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "Hai finito. Aspetta la discussione dei risultati insieme al gruppo.",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "Affect Misattribution Procedure (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato, quindi questa partecipazione è una ripetizione. Viene conteggiata a parte e non entra nel risultato del gruppo.",
        "You skipped the task today.": "Oggi hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "In entrambe le fasi di pratica meno di quattro risposte sono arrivate in tempo, quindi la parte principale non si è svolta.",
        "Your observed difference (positive minus negative photo): ": "La tua differenza osservata (foto positiva meno foto negativa): ",
        " points.": " punti.",
        "The value describes this run only.": "Il valore si riferisce solo a questa partecipazione.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "Non sono state completate tutte le 60 prove, quindi per te non viene calcolato un valore di confronto.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "In almeno una condizione di immagine ci sono meno di dodici giudizi validi. Per questo per te non viene calcolato un valore di confronto.",
        "Judged rather pleasant, of your valid judgements": "Giudizi «piuttosto piacevole» sul totale dei tuoi giudizi validi",
        "Before the symbol": "Prima del simbolo",
        "Rather pleasant": "Piuttosto piacevole",
        "Share": "Percentuale",
        "Positive photo": "Foto positiva",
        "Grey square": "Quadrato grigio",
        "Negative photo": "Foto negativa",
        " of ": " su ",
        "Difference": "Differenza",
        "points": "punti",
        "positive minus negative photo": "foto positiva meno negativa",
        "Valid judgements": "Giudizi validi",
        "of 60": "su 60",
        "No answer in time": "Nessuna risposta in tempo",
        "Answers under 100 ms": "Risposte sotto i 100 ms",
        "Technically invalid trials (interruptions, display timing):": "Prove non valide per motivi tecnici (interruzioni, tempi di presentazione):",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "Risposte date prima del motivo:",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "La condizione neutra mostrava un quadrato grigio, che quindi si distingueva dalle fotografie anche per contenuto e complessità visiva. Per la conclusione principale confrontiamo le fotografie positive con quelle negative."
    })
} satisfies TaskRuntimeCopyEntry
