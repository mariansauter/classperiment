import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "Prima o nello stesso momento?",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "In ogni prova vedi due caselle, a sinistra e a destra di una croce. In una casella compare un cerchio, nell’altra un quadrato: uno poco dopo l’altro o esattamente nello stesso momento.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "Poco prima, una delle caselle viene segnalata: il suo bordo diventa spesso per un attimo. La segnalazione non dice niente su quale forma arriva per prima: la forma nella casella segnalata arriva per prima con la stessa frequenza dell’altra.",
        "Keep your eyes on the cross in the middle during a trial.": "Durante una prova tieni lo sguardo sulla croce al centro.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "Il compito ha due parti. In una indichi quale forma è comparsa per prima: F per il cerchio, J per il quadrato. Nell’altra indichi se sono comparse insieme: F per «insieme», J per «in successione». Sul telefono, tocca i due riquadri sotto le caselle.",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "La velocità non conta: per ogni risposta hai 2,5 secondi. Se hai dubbi, segui la tua impressione.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "Prima di ogni parte fai 4 prove di pratica, in cui vedi se la risposta è corretta; poi in ogni parte seguono 54 prove senza questa indicazione. Il compito dura in tutto circa 5 minuti.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "Compaiono un cerchio e un quadrato, uno dopo l’altro o insieme."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "Cerchio",
        "Square": "Quadrato",
        "Same time": "Insieme",
        "In sequence": "In successione",
        "A circle and a square appear – one after the other or at the same time.": "Compaiono un cerchio e un quadrato, uno dopo l’altro o insieme.",
        // the question line of a part
        "Which shape came first?": "Quale forma è comparsa per prima?",
        "Did both come at the same time?": "Sono comparse insieme?",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "Parte ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " di 2: quale forma è comparsa per prima? Premi F se è comparso prima il cerchio e J se è comparso prima il quadrato, oppure tocca il riquadro corrispondente. Se ti sono sembrate simultanee, scegli comunque in base alla tua impressione.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " di 2: le due forme sono comparse insieme? Premi F per «insieme» e J per «in successione», oppure tocca il riquadro corrispondente.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "Durante una prova tieni lo sguardo sulla croce. La breve segnalazione di una casella non dice niente sull’ordine.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Pratica conclusa: ",
        " of 4 correct. Now 54 trials follow without feedback.": " su 4 risposte corrette. Ora seguono 54 prove in cui non vedi più se hai risposto correttamente.",
        "Start part 1": "Inizia la parte 1",
        "Start part 2": "Inizia la parte 2",
        "Repeat practice": "Ripeti la pratica",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "La parte 1 è conclusa. Ora cambia la domanda.",
        "Done – thank you!": "Fine, grazie!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Preparati…",
        " of 2 · practice · trial ": " di 2 · pratica · prova ",
        " of 4": " di 4",
        " of 2 · trial ": " di 2 · prova ",
        " of 54": " di 54",
        // the feedback line
        "Correct": "Corretto",
        "The circle came first.": "È comparso prima il cerchio.",
        "The square came first.": "È comparso prima il quadrato.",
        "Both came at the same time.": "Sono comparse insieme.",
        "They came one after the other.": "Sono comparse una dopo l’altra.",
        "No answer recorded": "Nessuna risposta registrata",
        "Too early – wait for both shapes": "Troppo presto: aspetta entrambe le forme",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Questa prova non viene conteggiata. Continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Il compito è in pausa perché durante una prova sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova non viene conteggiata. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Tieni fermo il dispositivo e continua quando vuoi.",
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
        "Prior entry: temporal order vs simultaneity judgments": "Prior entry: giudizi di ordine temporale e di simultaneità",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "You ended the task early.": "Hai interrotto il compito prima della fine.",
        "This round does not count towards the class result.": "Questa volta le risposte non entrano nel risultato del gruppo.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "Ordine: spostamento verso la forma segnalata",
        "Simultaneity: shift towards the marked shape": "Simultaneità: spostamento verso la forma segnalata",
        "At 0 ms: marked shape chosen first": "A 0 ms: forma segnalata scelta per prima",
        "Order correct at 100 and 133 ms": "Ordine corretto a 100 e 133 ms",
        "missing": "mancante",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "Le tue risposte per intervallo",
        "Onset difference:": "Intervallo:",
        "marked shape first (+) or later (−) (ms)": "forma segnalata prima (+) o dopo (−) (ms)",
        "Marked shape first": "Forma segnalata per prima",
        "Answer ‘same time’": "Risposta «insieme»",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "Quando le forme sono comparse insieme, hai scelto come prima la forma nella casella segnalata nel ",
        " % of the trials.": "% delle prove.",
        "Across all onset differences, you chose the marked shape as if it had come ": "Considerando tutti gli intervalli, hai scelto la forma segnalata come se fosse comparsa ",
        " ms earlier.": " ms prima.",
        " ms later.": " ms dopo.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "Considerando tutti gli intervalli, i tuoi giudizi di ordine non erano spostati né verso la forma segnalata né verso l’altra.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "In media, le tue risposte «insieme» si concentravano più o meno nel punto in cui la forma segnalata compariva ",
        " ms later": " ms dopo",
        " ms earlier": " ms prima",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "In media, le tue risposte «insieme» si concentravano più o meno nel punto in cui le due forme comparivano esattamente insieme.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Per il valore di ordine servono più risposte valide: almeno 3 per ogni intervallo e almeno 40 su 54 in totale.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "Per il valore di ordine, agli intervalli grandi (100 e 133 ms) hai scelto troppo di rado la forma che era davvero comparsa per prima (meno del 75%). Forse hai invertito i tasti.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Per il valore di ordine, la frequenza di aggiornamento del dispositivo è cambiata durante la parte, quindi gli intervalli non sono più confrontabili.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Per il valore di simultaneità servono più risposte valide: almeno 3 per ogni intervallo e almeno 40 su 54 in totale.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "Per il valore di simultaneità, hai scelto «insieme» più o meno con la stessa frequenza agli intervalli piccoli e a quelli grandi: da questo non si può determinare un punto centrale.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Per il valore di simultaneità, la frequenza di aggiornamento del dispositivo è cambiata durante la parte, quindi gli intervalli non sono più confrontabili.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Era una ripetizione su questo dispositivo: qui vedi i tuoi valori, ma per il risultato del gruppo conta solo la prima volta."
    })
} satisfies TaskRuntimeCopyEntry
