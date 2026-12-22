import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "Forma e freccia",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "In ogni prova compaiono due segni in rapida successione: prima una forma a sinistra, poi una freccia a destra. Rispondi a entrambi, sempre prima alla forma e poi alla freccia.",
        "Shape with your left hand: D for a circle, F for a square.": "Forma con la mano sinistra: D per un cerchio, F per un quadrato.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "Freccia con la mano destra: J per una freccia verso sinistra, K per una freccia verso destra.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "Sul telefono, tienilo in verticale e tocca la forma con il pollice sinistro e la freccia con il pollice destro. Sul portatile usa i tasti, non il mouse.",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "Rispondi alla forma appena compare, senza aspettare la freccia. Poi rispondi alla freccia il più velocemente possibile, cercando di non sbagliare.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "Si comincia con 8 prove di pratica, in cui vedi se la risposta era corretta. Poi seguono 80 prove in due blocchi con una breve pausa. In tutto il compito dura circa 4 minuti."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "Pratica · prova ",
        " of 8": " di 8",
        "Block ": "Blocco ",
        " of 2 · trial ": " di 2 · prova ",
        " of 40": " di 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "Cerchio (D)",
        "Square (F)": "Quadrato (F)",
        "Arrow pointing left (J)": "Freccia verso sinistra (J)",
        "Arrow pointing right (K)": "Freccia verso destra (K)",
        // the feedback lines, verbatim
        "Correct": "Corretto",
        "Shape: wrong key": "Forma: tasto sbagliato",
        "Arrow: wrong key": "Freccia: tasto sbagliato",
        "Shape first, then the arrow": "Prima la forma, poi la freccia",
        "Too slow": "Troppo tardi",
        "Too early": "Troppo presto",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "Risposte quasi simultanee: rispondi subito alla forma, senza aspettare la freccia",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "Un solo puntatore per entrambe le risposte non vale: usa i tasti D, F, J, K oppure due dita",
        // the screens, verbatim
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        "Practice is over: ": "Pratica conclusa: ",
        " of 8 trials were fully correct.": " su 8 prove del tutto corrette.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "Ora inizia il compito vero e proprio: 80 prove in due blocchi. Da adesso vedi un messaggio solo dopo un errore o quando rispondi quasi contemporaneamente.",
        "Start the main part": "Passa al compito",
        "Repeat practice": "Ripeti la pratica",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "Pausa. Blocco 1 di 2 concluso. Ricorda: rispondi alla forma appena compare, poi alla freccia.",
        "Continue": "Continua",
        "The task is paused. The last trial does not count.": "Il compito è in pausa. L’ultima prova non conta.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "Il compito è in pausa.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "Il compito è in pausa. Controlla che l’area grigia e i quattro riquadri di risposta si vedano per intero.",
        "Resume": "Riprendi",
        "Done – thank you!": "Fine, grazie!",
        // "End task" and its dialog, verbatim
        "End task": "Interrompi il compito",
        "End the task? Your answers so far will then not count towards the class result.": "Vuoi davvero interrompere il compito? Le risposte date finora non entreranno nel risultato del gruppo.",
        "Keep going": "Continua",
        "End": "Interrompi",
        "The question about ending appears after this trial.": "La domanda per interrompere compare dopo questa prova."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "Periodo refrattario psicologico (PRP): due compiti in rapida successione",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "You ended the task early. This round gives no PRP effect.": "Hai interrotto il compito prima della fine. Per questa volta non si può calcolare un effetto PRP.",
        "It does not count towards the class result.": "Le risposte non entrano nel risultato del gruppo.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "Freccia con intervallo di 50 ms",
        "Arrow at a 950 ms interval": "Freccia con intervallo di 950 ms",
        "Your PRP effect": "Il tuo effetto PRP",
        "Shape at 50 / 950 ms": "Forma a 50 / 950 ms",
        "Correct: shape / arrow": "Corrette: forma / freccia",
        "Answered almost at the same time": "Risposte quasi simultanee",
        "missing": "mancante",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "I tuoi tempi di risposta mediani nei quattro intervalli, ciascuno misurato dalla comparsa del proprio segno",
        "Shape (first)": "Forma (prima)",
        "Arrow (second)": "Freccia (seconda)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "Per il tuo effetto PRP servono più prove valide: in ogni intervallo almeno 8 prove con entrambe le risposte corrette, prima la forma, non contemporanee e non entrambe con il mouse o una penna.",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "Con un intervallo di 50 ms hai impiegato lo stesso tempo (mediana, misurata dalla comparsa della freccia) che con l’intervallo di 950 ms.",
        "At a 50 ms interval you needed ": "Con un intervallo di 50 ms hai impiegato ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " ms in più (mediana, misurata dalla comparsa della freccia) rispetto all’intervallo di 950 ms.",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " ms in meno (mediana, misurata dalla comparsa della freccia) rispetto all’intervallo di 950 ms.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Era una ripetizione su questo dispositivo: qui vedi i tuoi valori, ma per il risultato del gruppo conta solo la prima volta.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "Hai risposto soprattutto con il mouse o con una penna. Un solo puntatore per entrambi i compiti rallenta ancora di più la seconda risposta.",
        "That is why this round does not count towards the class result.": "Per questo le risposte non entrano nel risultato del gruppo."
    })
} satisfies TaskRuntimeCopyEntry
