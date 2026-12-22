import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "Riconoscere forme brevissime",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "Guarda il punto al centro. Per un istante comparirà una T. Ricorda in che direzione punta la sua barra trasversale. Subito dopo possono comparire delle linee. Poi scegli la T corrispondente. Rispondi anche quando hai dubbi.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "Quattro riquadri di risposta mostrano la T nelle sue quattro direzioni: 1 in alto, 2 a destra, 3 in basso, 4 a sinistra. Premi la cifra o tocca il riquadro; hai al massimo 2 secondi e conta la prima scelta.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Prima fai 8 prove di pratica e dopo ogni risposta vedi se era corretta. Durante la lezione, la spiegazione e i risultati compaiono quando vengono mostrati a tutto il gruppo.",
        "8 practice trials, then 64 trials in 2 blocks": "8 prove di pratica, poi 64 prove in 2 blocchi"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "Una T (barra in alto)",
        "Lines that may follow": "Linee che possono seguire",
        // the answer fields (the specification's labels)
        "up": "in alto",
        "right": "a destra",
        "down": "in basso",
        "left": "a sinistra",
        "Answer fields": "Riquadri di risposta",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Appoggia il dispositivo su un piano stabile. Durante il compito non cambiare la luminosità né le impostazioni dello schermo.",
        "Start 8 practice trials": "Inizia le 8 prove di pratica",
        "Skip task": "Salta il compito",
        "Get ready …": "Preparati…",
        "Practice trial ": "Prova di pratica ",
        " of 8": " di 8",
        "Trial ": "Prova ",
        " of 64": " di 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "Corrisponde",
        "This T was shown": "È stata mostrata questa T",
        "This T was shown:": "È stata mostrata questa T:",
        "No answer recorded": "Nessuna risposta registrata",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "La fase di pratica è finita. Seguono 64 prove, con una breve pausa dopo 32; da adesso non vedi più se la risposta è corretta.",
        "Start 64 trials": "Inizia le 64 prove",
        "Short break. Continue when you are ready.": "Breve pausa. Continua quando vuoi.",
        "Continue": "Continua",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Poco fa non è stato possibile mostrare in modo affidabile la presentazione breve. Chiudi le altre finestre attive o fai il compito su un altro dispositivo.",
        "Turn off power-saving mode.": "Disattiva il risparmio energetico.",
        "Try again": "Ripeti",
        "Skip today": "Salta per oggi",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Poco fa la presentazione breve è stata irregolare. Chiudi le altre finestre, disattiva il risparmio energetico e tieni questa pagina in primo piano.",
        "Continue when you are ready.": "Continua quando vuoi.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Il compito è in pausa perché durante una prova sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova non viene conteggiata. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Questa prova non viene conteggiata. Continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Continua quando vuoi.",
        "To continue, set the zoom back to how it was when this block began.": "Per continuare, riporta lo zoom com’era all’inizio di questo blocco.",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "Mascheramento visivo: maschera retroattiva a pattern",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "Correct identifications without a mask:": "Risposte corrette senza maschera:",
        ", with the mask right after the T (ISI 0):": ", con la maschera subito dopo la T (ISI 0):",
        ". Your difference:": ". La tua differenza:",
        "points. The values describe this run only.": "punti. I valori si riferiscono solo a questa partecipazione.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "Lo schermo mostrava meno di 50 fotogrammi al secondo, quindi la T breve non poteva essere mostrata in modo affidabile e il compito è finito prima del previsto.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "Per un confronto servono almeno 12 risposte valide in ogni condizione, di cui almeno 2 per ogni direzione.",
        "The task was ended early.": "Il compito è stato interrotto prima della fine.",
        "Difference": "Differenza",
        "points": "punti",
        "without a mask minus ISI 0": "senza maschera meno ISI 0",
        "Valid answers": "Risposte valide",
        "of": "su",
        "No answer in time": "Nessuna risposta in tempo",
        "Technical failures": "Problemi tecnici",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "Le tue risposte per condizione: percentuale di risposte corrette, risposte valide sulle prove mostrate, nessuna risposta entro 2 secondi, prove non valide per motivi tecnici (ISI: l’intervallo tra la fine della T e la maschera).",
        "Condition": "Condizione",
        "Correct": "Corrette",
        "Valid": "Valide",
        "No answer": "Senza risposta",
        "Technical": "Tecnici",
        "No mask": "Senza maschera",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "Con quattro possibili risposte, tirando a indovinare si ottiene circa il 25% di risposte corrette. La percentuale di una condizione è la media delle sue quattro direzioni; le risposte dopo 2 secondi e le prove non valide per motivi tecnici non contano."
    })
} satisfies TaskRuntimeCopyEntry
