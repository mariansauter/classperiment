import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "Segna il centro",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Segna il centro della linea con la massima precisione possibile. Fai clic o tocca una volta in quel punto. Usa la stessa mano e lo stesso metodo di input per tutte le linee. Conta la tua stima; non devi essere particolarmente veloce.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "Prima di ogni linea premi e rilascia «Vai»; poco dopo compare la linea, che resta visibile al massimo 10 secondi. Conta solo il tuo primo clic o tocco sulla linea, e non si può correggere. Durante la lezione, la spiegazione e i risultati compaiono quando vengono mostrati a tutto il gruppo.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Segna il centro della linea con la massima precisione possibile. Tocca o fai clic in quel punto; compare un segno. Puoi trascinarlo o toccare di nuovo per spostarlo. Poi scegli «Conferma». Usa la stessa mano e lo stesso metodo di input per tutte le linee. Conta la tua stima; non devi essere particolarmente veloce.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "Prima di ogni linea premi e rilascia «Vai»; poco dopo compare la linea, che resta visibile al massimo 10 secondi, fino al tuo primo tocco o clic. Poi hai al massimo 20 secondi per confermare. Durante la lezione, la spiegazione e i risultati compaiono quando vengono mostrati a tutto il gruppo.",
        "4 practice lines, then 24 lines": "4 linee di pratica, poi 24 linee"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Per questo compito ti serve un mouse, un touchpad, una penna o un touchscreen.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "Prima di ogni linea premi e rilascia «Vai»; poco dopo compare la linea. Segna il centro con un clic o un tocco. Prima 4 linee di pratica, poi 24 linee.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "Prima di ogni linea premi e rilascia «Vai»; poco dopo compare la linea. Tocca o fai clic sul centro. Compare un segno; puoi spostarlo e poi scegliere «Conferma». Prima 4 linee di pratica, poi 24 linee.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the status line
        "Practice ": "Linea di pratica ",
        " of 4": " di 4",
        "Line ": "Linea ",
        " of 24": " di 24",
        "Marking recorded": "Segno registrato",
        "No marking recorded": "Nessun segno registrato",
        "Click or tap directly on the line": "Fai clic o tocca direttamente sulla linea",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "Scorri o riduci lo zoom finché vedi tutto il riquadro grigio, poi premi di nuovo «Vai».",
        // the field and its button (also the preview on the instructions page)
        "Task field": "Area del compito",
        "Ready": "Vai",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "Tocca la linea, sposta il segno se serve, poi conferma.",
        "Confirm": "Conferma",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "Ora seguono 24 linee. Non vedi quanto è preciso il tuo segno.",
        "Start": "Inizia",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento mentre era visibile una linea. Questa linea non viene conteggiata. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano mentre era visibile una linea. Questa linea non viene conteggiata. Continua quando vuoi.",
        "The task paused because the page was in the background. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Continua quando vuoi.",
        "Continue": "Continua",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "Bisezione di linee: punto medio e deviazione laterale",
        "You skipped the task. Your participation is counted.": "Hai saltato il compito. La tua partecipazione viene conteggiata.",
        "Your mean deviation from the true middle:": "La tua deviazione media dal centro esatto:",
        "% of the line length": "% della lunghezza della linea",
        "(a leftward deviation in this round).": "(questa volta una deviazione verso sinistra).",
        "(a rightward deviation in this round).": "(questa volta una deviazione verso destra).",
        "(no lateral deviation in this round).": "(questa volta nessuna deviazione laterale).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "Questo descrive solo questa partecipazione. Non indica un neglect (la negligenza di un lato dello spazio) né altre caratteristiche neuropsicologiche.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "Nessun risultato completo per questa partecipazione: per ogni combinazione di lunghezza e posizione della linea servono almeno 3 segni validi su 4, di cui almeno uno dopo «Vai» a sinistra e uno dopo «Vai» a destra.",
        "Signed deviation": "Deviazione con segno",
        "of the line length; minus = left": "della lunghezza della linea; meno = sinistra",
        "Absolute inaccuracy": "Imprecisione assoluta",
        "of the line length, without direction": "della lunghezza della linea, senza direzione",
        "120 px lines": "Linee da 120 px",
        "180 px lines": "Linee da 180 px",
        "240 px lines": "Linee da 240 px",
        "signed deviation": "deviazione con segno",
        "Valid markings:": "Segni validi:",
        "of 24; no marking within 10 s:": "su 24; nessun segno entro 10 s:",
        "; technically interrupted:": "; interrotti per motivi tecnici:",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "Le percentuali si riferiscono alla lunghezza di ogni linea sul tuo schermo; i pixel dello schermo non sono centimetri."
    })
} satisfies TaskRuntimeCopyEntry
