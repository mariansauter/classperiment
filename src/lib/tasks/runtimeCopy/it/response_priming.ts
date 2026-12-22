import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "Frecce e motivi",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "In ogni prova compare una freccia grande sopra o sotto il centro. Indica dove punta, il più velocemente possibile, cercando di non sbagliare: F per sinistra, J per destra. Sul telefono, tocca il riquadro a sinistra o a destra sotto l’immagine.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "Tieni lo sguardo al centro. Poco prima della freccia grande, lì compare ogni volta per un attimo una freccia piccola, spesso seguita da un motivo di linee. La freccia piccola non ti dice dove punta quella grande: rispondi solo alla freccia grande.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "Si comincia con 12 prove di pratica, in cui vedi se la risposta è corretta. Poi seguono 168 prove in due blocchi con una breve pausa e, alla fine, una breve parte con 24 prove sulla freccia piccola. Il compito dura in tutto circa 6 minuti.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 prove di pratica, poi 168 prove in 2 blocchi e 24 prove sulla freccia piccola",
        // the preview's captions and the fields' words
        "small arrow": "freccia piccola",
        "pattern": "motivo",
        "large arrow (above or below)": "freccia grande (sopra o sotto)",
        "left": "sinistra",
        "right": "destra"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "freccia piccola",
        "pattern": "motivo",
        "large arrow (above or below)": "freccia grande (sopra o sotto)",
        "left": "sinistra",
        "right": "destra",
        // the fields' accessible names
        "Left (F)": "Sinistra (F)",
        "Right (J)": "Destra (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "Dove puntava la freccia piccola?",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "Appoggia il dispositivo su un piano stabile o tienilo fermo. Non abbassare troppo la luminosità e non cambiarla durante il compito.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Poco fa non è stato possibile mostrare in modo affidabile la presentazione breve. Chiudi le altre finestre attive o fai il compito su un altro dispositivo.",
        "Turn off power-saving mode.": "Disattiva il risparmio energetico.",
        "Try again": "Ripeti",
        "Skip today": "Salta per oggi",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Poco fa la presentazione breve è stata irregolare. Chiudi le altre finestre, disattiva il risparmio energetico e tieni questa pagina in primo piano.",
        "Continue when you are ready.": "Continua quando vuoi.",
        "Continue": "Continua",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Pratica conclusa: ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " su 12 prove corrette. Ora seguono 168 prove in due blocchi con una breve pausa. Da adesso vedi un messaggio solo dopo un errore.",
        "Start the main part": "Passa al compito",
        "Repeat practice": "Ripeti la pratica",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "Pausa. Il blocco 1 di 2 è concluso. Continua a rispondere solo alla freccia grande, il più velocemente possibile, cercando di non sbagliare.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "Hai quasi finito. Per concludere, 24 prove con un compito diverso. La freccia piccola c’era in ogni prova, anche quando arrivava il motivo. Ora fai attenzione alla freccia piccola al centro: dopo ogni prova ti chiediamo dove puntava. Se non l’hai vista, tira a indovinare. Per ogni risposta hai fino a 4 secondi; qui non serve essere veloci. Alla freccia grande non devi rispondere.",
        "Start the identification part": "Inizia la parte di riconoscimento",
        "Done – thank you!": "Fine, grazie!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Preparati…",
        "Practice · trial ": "Pratica · prova ",
        " of 12": " di 12",
        "Identification · trial ": "Riconoscimento · prova ",
        " of 24": " di 24",
        "Block ": "Blocco ",
        " of 2 · trial ": " di 2 · prova ",
        " of 84": " di 84",
        // the feedback line
        "Correct": "Corretto",
        "Wrong direction": "Direzione sbagliata",
        "Too early": "Troppo presto",
        "Too slow": "Troppo tardi",
        "No answer recorded": "Nessuna risposta registrata",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "Il compito è in pausa.",
        "The last trial does not count.": "L’ultima prova non conta.",
        "To continue, set the zoom back to how it was when this block began.": "Per continuare, riporta lo zoom com’era all’inizio di questo blocco.",
        "Resume": "Riprendi",
        // "End task" and its two dialogs, verbatim
        "End task": "Interrompi il compito",
        "End the task? Your answers so far will then not count towards the class result.": "Vuoi davvero interrompere il compito? Le risposte date finora non entreranno nel risultato del gruppo.",
        "End the identification part? Your answers from the main part stay saved.": "Vuoi davvero interrompere la parte di riconoscimento? Le risposte della parte principale restano salvate.",
        "Keep going": "Continua",
        "End": "Interrompi",
        "The question about ending appears after this trial.": "La domanda per interrompere compare dopo questa prova."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "Response priming con frecce: stimoli prime visibili e mascherati",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "Lo schermo ha mostrato meno di 50 fotogrammi al secondo, quindi le frecce brevi non si potevano mostrare in modo affidabile.",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "You ended the task early. This round gives no priming effect.": "Hai interrotto il compito prima della fine. Per questa volta non si può calcolare un effetto priming.",
        "It does not count towards the class result.": "Le risposte non entrano nel risultato del gruppo.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "Senza motivo di linee",
        "Pattern with the large arrow": "Motivo con la freccia grande",
        "Pattern before the large arrow": "Motivo prima della freccia grande",
        "opposite minus same direction": "direzione opposta meno stessa direzione",
        "Small arrow identified – with pattern": "Freccia piccola riconosciuta, con motivo",
        "Small arrow identified – without pattern": "Freccia piccola riconosciuta, senza motivo di linee",
        "Large arrow correct": "Freccia grande: corrette",
        " of ": " su ",
        // the table
        "Your response times (median, ms)": "I tuoi tempi di reazione (mediana, ms)",
        "Condition": "Condizione",
        "same direction": "stessa direzione",
        "opposite direction": "direzione opposta",
        "difference": "differenza",
        "no pattern": "senza motivo di linee",
        "pattern with the large arrow": "motivo con la freccia grande",
        "pattern before the large arrow": "motivo prima della freccia grande",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "Per i tuoi valori servono più prove valide: in ciascuna delle due condizioni con il motivo servono almeno 22 risposte corrette su 36 entro 1,5 s, sia per la stessa direzione sia per quella opposta.",
        "When the pattern came together with the large arrow, your median answer was ": "Quando il motivo arrivava insieme alla freccia grande, hai risposto in mediana ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " ms più lentamente quando la freccia piccola puntava nella direzione opposta rispetto a quando puntava nella stessa direzione.",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " ms più velocemente quando la freccia piccola puntava nella direzione opposta rispetto a quando puntava nella stessa direzione.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "Quando il motivo arrivava insieme alla freccia grande, hai risposto in mediana con la stessa velocità, che la freccia piccola puntasse nella stessa direzione o in quella opposta.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "Per il valore senza motivo di linee servono più prove valide (almeno 6 su 12 per ogni direzione).",
        "You identified the small arrow with the pattern correctly in ": "Hai riconosciuto correttamente la freccia piccola con il motivo in ",
        " trials (": " prove (",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "%). Tirando a indovinare se ne azzecca in media la metà. Meno risposte corrette non dimostrano che non hai visto la freccia piccola: ",
        " trials are too few for that.": " prove sono troppo poche per dirlo.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Era una ripetizione su questo dispositivo: qui vedi i tuoi valori, ma per il risultato del gruppo conta solo la prima volta.",
        "You ended the part about the small arrow; there are no values for it.": "Hai interrotto la parte sulla freccia piccola: per questa parte non ci sono valori."
    })
} satisfies TaskRuntimeCopyEntry
