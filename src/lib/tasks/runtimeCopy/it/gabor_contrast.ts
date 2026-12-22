import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "Trova le strisce",
        "Decide which way the stripes were tilted.": "Indica in che direzione erano inclinate le strisce.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "Guarda il punto al centro. Poi compare per un attimo un motivo a strisce. Scegli «Inclinate a sinistra» o «Inclinate a destra». Se hai dubbi, scegli comunque una direzione. Rispondi appena compaiono i due pulsanti di risposta.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "Premi F per «Inclinate a sinistra» e J per «Inclinate a destra», oppure usa i due pulsanti sotto l’area grigia.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Prima fai 8 prove di pratica e dopo ogni risposta vedi se era corretta. Durante la lezione, la spiegazione e i risultati compaiono quando vengono mostrati a tutto il gruppo.",
        "8 practice trials, then 60 trials in 2 blocks": "8 prove di pratica, poi 60 prove in 2 blocchi"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Appoggia il dispositivo su un piano stabile. Durante il compito non cambiare la luminosità né le impostazioni dello schermo.",
        "Start 8 practice trials": "Inizia le 8 prove di pratica",
        "Skip task": "Salta il compito",
        "Get ready …": "Preparati…",
        "Practice trial ": "Prova di pratica ",
        " of 8": " di 8",
        "Trial ": "Prova ",
        " of 60": " di 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "Inclinate a sinistra",
        "Tilted right": "Inclinate a destra",
        "Correct": "Corretto",
        "Correct answer:": "Risposta corretta:",
        "No answer recorded.": "Nessuna risposta registrata.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "La fase di pratica è finita. Seguono 60 prove, con una breve pausa dopo 30; da adesso non vedi più se la risposta è corretta.",
        "Start 60 trials": "Inizia le 60 prove",
        "Short break. Continue when you are ready.": "Breve pausa. Continua quando vuoi.",
        "Continue": "Continua",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Il compito è in pausa perché durante una prova sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova non viene conteggiata. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Questa prova non viene conteggiata. Continua quando vuoi.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Continua quando vuoi.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "Per continuare, riporta lo zoom com’era all’inizio di questo blocco.",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "Stimoli di Gabor: contrasto e rilevabilità",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "La tua percentuale di risposte corrette per ciascuno dei sei livelli di contrasto. Con dieci risposte per livello i valori variano molto; non è un test della vista.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "Per la curva del gruppo servono almeno 8 risposte valide per ogni livello di contrasto.",
        "The task was ended early.": "Il compito è stato interrotto prima della fine.",
        "Correct answers, mean of the six levels": "Risposte corrette, media dei sei livelli",
        "chance level: 50 %": "livello del caso: 50%",
        "Valid answers": "Risposte valide",
        "of 60": "su 60",
        "No answer in time": "Nessuna risposta in tempo",
        "Technical failures": "Problemi tecnici",
        "Your answers per nominal image contrast": "Le tue risposte per contrasto nominale dell’immagine",
        "Contrast": "Contrasto",
        "Correct": "Risposte corrette",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "Le percentuali descrivono il file dell’immagine (contrasto nominale), non quello che è arrivato ai tuoi occhi: schermo, luminosità, distanza di osservazione e durata della presentazione cambiano ciò che è visibile."
    })
} satisfies TaskRuntimeCopyEntry
