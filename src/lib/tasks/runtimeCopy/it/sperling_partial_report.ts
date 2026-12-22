import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "Lettere in un lampo",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "Guarda il centro. Tra poco comparirà per un attimo una griglia con tre righe. Cerca di ricordare il più possibile dell’intera griglia. Solo dopo, una freccia indica quale riga devi riportare. Inserisci le",
        "four letters": "quattro lettere",
        "three letters": "tre lettere",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "della riga da sinistra a destra. Se non ne conosci una, scegli «Non so». Conferma la riga; hai fino a",
        "seconds for this.": "secondi.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "Tocca o seleziona le lettere sul tastierino oppure scrivile con la tastiera: ? significa «Non so», Backspace cancella, Invio conferma. Tocca una posizione per correggerla.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Prima tre esempi in cui la griglia resta visibile, poi 6 prove di pratica. Durante la lezione, la spiegazione e i risultati compaiono quando vengono mostrati a tutto il gruppo.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 esempi, 6 prove di pratica, poi 36 prove in 3 blocchi"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "Appoggia il dispositivo in modo che resti fermo e durante il compito non cambiare la luminosità né le impostazioni dello schermo.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "Prima tre esempi in cui la griglia resta visibile, poi 6 prove di pratica e 36 prove in 3 blocchi.",
        "Start the examples": "Inizia gli esempi",
        "Skip task": "Salta il compito",
        // the status line
        "Get ready …": "Preparati…",
        "Example ": "Esempio ",
        " of 3": " di 3",
        "Practice ": "Prova di pratica ",
        " of 6": " di 6",
        "Block ": "Blocco ",
        "Trial ": "Prova ",
        " of 36": " di 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "La freccia indica la riga superiore. Inserisci le sue quattro lettere da sinistra a destra, poi conferma.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "La freccia indica la riga centrale. Inserisci le sue quattro lettere da sinistra a destra, poi conferma.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "La freccia indica la riga inferiore. Inserisci le sue quattro lettere da sinistra a destra, poi conferma.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "La freccia indica la riga superiore. Inserisci le sue tre lettere da sinistra a destra, poi conferma.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "La freccia indica la riga centrale. Inserisci le sue tre lettere da sinistra a destra, poi conferma.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "La freccia indica la riga inferiore. Inserisci le sue tre lettere da sinistra a destra, poi conferma.",
        " of 3 letters in the right position.": " su 3 lettere nella posizione giusta.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "Negli esempi la griglia resta visibile e non c’è un limite di tempo. Più avanti la griglia compare solo per un attimo e la freccia arriva dopo.",
        " of 4 letters in the right position.": " su 4 lettere nella posizione giusta.",
        "Next": "Avanti",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "Riga superiore",
        "Middle row": "Riga centrale",
        "Bottom row": "Riga inferiore",
        "Answer positions": "Posizioni di risposta",
        "Position ": "Posizione ",
        "empty": "vuota",
        "right position": "posizione giusta",
        "not right": "errata",
        // the letter pad
        "Letter pad": "Tastierino delle lettere",
        "Don’t know": "Non so",
        "Confirm row": "Conferma la riga",
        // the practice feedback
        "Correct row": "Riga corretta",
        "Your answer": "La tua risposta",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "Ora seguono 6 prove di pratica con i tempi reali: la griglia compare solo per un attimo, poi la freccia. Dopo ogni prova vedi per un momento la riga corretta e la tua risposta.",
        "Start practice": "Inizia la pratica",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "Ora seguono 36 prove. Dopo ogni prova inserisci solo la riga indicata. In questa fase non mostriamo le risposte corrette.",
        "Start": "Inizia",
        "Short break. Continue when you are ready.": "Breve pausa. Continua quando vuoi.",
        "Continue": "Continua",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Poco fa non è stato possibile mostrare in modo affidabile la presentazione breve. Chiudi le altre finestre attive o fai il compito su un altro dispositivo.",
        "Turn off power-saving mode.": "Disattiva il risparmio energetico.",
        "Try again": "Ripeti",
        "Skip today": "Salta per oggi",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Questa prova non viene conteggiata. Continua quando vuoi.",
        "The task paused because the page was in the background. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Continua quando vuoi.",
        "To continue, set the zoom back to how it was when this block began.": "Per continuare, riporta lo zoom com’era all’inizio di questo blocco.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "Fine. Ora i risultati si possono guardare insieme."
    }),
    summary: section({
        "Sperling partial report: cue delay": "Resoconto parziale di Sperling: ritardo del segnale",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "Letters in the right position: with the immediate cue": "Lettere nella posizione giusta: con il segnale immediato",
        ", with the cue after 1 second": ", con il segnale dopo 1 secondo",
        ". Your difference:": ". La tua differenza:",
        "points. The values describe this run only.": "punti. I valori si riferiscono solo a questa partecipazione.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "Lo schermo mostrava meno di 50 fotogrammi al secondo, quindi la griglia breve non poteva essere mostrata in modo affidabile e il compito è finito prima del previsto.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "Per un confronto servono almeno 12 prove valide dal punto di vista tecnico per ciascun tempo del segnale, di cui almeno 3 per ogni riga.",
        "The task was ended early.": "Il compito è stato interrotto prima della fine.",
        "Advantage of the immediate cue": "Vantaggio del segnale immediato",
        "points": "punti",
        "immediately minus after 1 second": "immediato meno dopo 1 secondo",
        "Cue immediately": "Segnale immediato",
        "Cue after 1 second": "Segnale dopo 1 secondo",
        "letters in the right position; valid trials": "lettere nella posizione giusta; prove valide",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " su ",
        "of": "su",
        "Technical failures": "Problemi tecnici",
        "Letters in the right position per row (valid trials in brackets)": "Lettere nella posizione giusta per riga (prove valide tra parentesi)",
        "Row": "Riga",
        "Top row": "Riga superiore",
        "Middle row": "Riga centrale",
        "Bottom row": "Riga inferiore",
        "Of your valid trials – deadline passed:": "Tra le tue prove valide, tempo scaduto:",
        "; all positions empty:": "; tutte le posizioni vuote:",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "Impostazioni di questa partecipazione: lettere mostrate per",
        "ms;": "ms;",
        "letters per row;": "lettere per riga;",
        "seconds to answer.": "secondi per rispondere.",
        "; empty positions:": "; posizioni vuote:",
        "%; “Don’t know”:": "%; «Non so»:",
        "A letter counts only at its original position.": "Una lettera conta solo nella sua posizione originale."
    })
} satisfies TaskRuntimeCopyEntry
