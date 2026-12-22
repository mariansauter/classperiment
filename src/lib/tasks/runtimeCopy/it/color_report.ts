import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "Colori nella memoria",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "Memorizza i colori e la loro posizione. Dopo una breve pausa una posizione viene evidenziata. Sulla ruota dei colori scegli il colore che c’era, il più precisamente possibile, e conferma la scelta. La precisione conta più della velocità. Hai fino a 8 secondi.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "Prima impari a usare la ruota dei colori, poi fai 6 prove di pratica. Durante la lezione, la spiegazione e i risultati compaiono quando vengono mostrati a tutto il gruppo.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "1 esempio, 6 prove di pratica, poi 48 prove in 2 blocchi"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "Per questo compito devi saper distinguere i colori. Puoi saltare il compito.",
        "Start": "Inizia",
        "Skip task": "Salta il compito",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "Impara a usare la ruota dei colori. Qui il colore bersaglio resta visibile. Tocca o seleziona la tonalità corrispondente, poi scegli «Conferma il colore».",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "Puoi anche trascinare lungo l’anello. Con la tastiera, i tasti freccia spostano la scelta a piccoli passi partendo dall’alto della ruota, tenendo premuto Maiusc a passi più grandi; Invio o la barra spaziatrice confermano.",
        "Get ready …": "Preparati…",
        "Try-out": "Esempio",
        "Practice": "Fase di pratica",
        "Block ": "Blocco ",
        " of 2": " di 2",
        "Colour wheel": "Ruota dei colori",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "I tasti freccia scelgono un colore, Invio o la barra spaziatrice confermano.",
        "Confirm colour": "Conferma il colore",
        "Target": "Bersaglio",
        "Your colour": "Il tuo colore",
        "Deviation: ": "Deviazione: ",
        "° on the colour wheel": "° sulla ruota dei colori",
        "No confirmed colour recorded": "Nessun colore confermato",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "Scegli un colore sulla ruota e confermalo entro 8 secondi.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "Ora seguono 6 prove di pratica, con gli stessi tempi del compito. Dopo ognuna vedi il colore bersaglio, il tuo colore e la deviazione.",
        "Start practice": "Inizia la pratica",
        "Now 48 trials follow. You will get a summary only at the end.": "Ora seguono 48 prove. Vedrai un riepilogo solo alla fine.",
        "Short break. Continue when you are ready.": "Breve pausa. Continua quando vuoi.",
        "Continue": "Continua",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Il compito è in pausa perché durante una prova sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova non viene conteggiata. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Questa prova non viene conteggiata. Continua quando vuoi.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Continua quando vuoi.",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "Riproduzione continua del colore: due o sei colori",
        "Continuous colour report: two or four colours": "Riproduzione continua del colore: due o quattro colori",
        "You skipped the task. Your participation is counted.": "Hai saltato il compito. La tua partecipazione viene conteggiata.",
        "Your additional deviation with 6 colours is": "La tua deviazione aggiuntiva con 6 colori è",
        "Your additional deviation with 4 colours is": "La tua deviazione aggiuntiva con 4 colori è",
        ": the mean deviation on the colour wheel with six colours minus that with two.": ": la deviazione media sulla ruota dei colori con sei colori meno quella con due.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": ": la deviazione media sulla ruota dei colori con quattro colori meno quella con due.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "Il valore descrive questa partecipazione; una partecipazione breve non indica un numero fisso di slot di memoria.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "Per un confronto servono almeno 16 risposte confermate e valide dal punto di vista tecnico con due colori e 16 con sei colori.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "Per un confronto servono almeno 16 risposte confermate e valide dal punto di vista tecnico con due colori e 16 con quattro colori.",
        "Additional deviation with 6 colours": "Deviazione aggiuntiva con 6 colori",
        "Additional deviation with 4 colours": "Deviazione aggiuntiva con 4 colori",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "compito saltato",
        "fewer than 16 valid answers with 2 or 6 colours": "meno di 16 risposte valide con 2 o 6 colori",
        "fewer than 16 valid answers with 2 or 4 colours": "meno di 16 risposte valide con 2 o 4 colori",
        "6 minus 2 colours": "6 colori meno 2",
        "4 minus 2 colours": "4 colori meno 2",
        "2 colours": "2 colori",
        "6 colours": "6 colori",
        "4 colours": "4 colori",
        "mean deviation; valid": "deviazione media; risposte valide",
        "of 24": "su 24",
        "Your answers by the size of the deviation (share of your valid answers)": "Le tue risposte in base all’ampiezza della deviazione (percentuale delle tue risposte valide)",
        "Deviation": "Deviazione",
        "Omissions:": "Omissioni:",
        "(2 colours),": "(2 colori),",
        "(6 colours); technically invalid:": "(6 colori); non valide per motivi tecnici:",
        "(4 colours); technically invalid:": "(4 colori); non valide per motivi tecnici:",
        "(6 colours).": "(6 colori).",
        "(4 colours).": "(4 colori).",
        "Degrees refer to the colour wheel, not to visual angle.": "I gradi si riferiscono alla ruota dei colori, non all’angolo visivo."
    })
} satisfies TaskRuntimeCopyEntry
