import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "Ricordare una lista di parole",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "Tra poco vedrai delle parole, una alla volta. Cerca di ricordarle. Dopo un breve compito intermedio, scrivi tutte le parole che ricordi ancora, nell’ordine che vuoi.",
        "Please do not take notes.": "Non prendere appunti.",
        "First you practise with two words and 10 seconds of typing.": "Prima fai pratica con due parole e 10 secondi per scriverle.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "Tieni questa pagina in primo piano mentre compaiono le parole e le cifre. Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 parole di pratica, poi 36 parole, dieci cifre e 90 secondi per scrivere"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "Parola ricordata",
        "Add": "Aggiungi",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "Alcune parole riguardano pericoli o sensazioni spiacevoli. Puoi saltare il compito o interromperlo in qualsiasi momento.",
        "First a short practice: two words, then 10 seconds to type them.": "Prima una breve fase di pratica: due parole, poi 10 secondi per scriverle.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the digits
        "Even or odd?": "Pari o dispari?",
        "even": "pari",
        "odd": "dispari",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "Tempo rimasto: ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "Inserisci una parola alla volta e confermala con Invio o «Aggiungi». Puoi rimuovere o correggere le voci finché il tempo non è scaduto.",
        "Remove": "Rimuovi",
        "Your entries": "Parole inserite",
        "Your entries have been recorded.": "Le parole inserite sono state salvate.",
        "Added: ": "Aggiunta: ",
        "Please enter one word per entry.": "Inserisci una sola parola per volta.",
        "At most 40 characters per entry.": "Massimo 40 caratteri per inserimento.",
        "This word is already in your list.": "Questa parola è già nel tuo elenco.",
        "Input limit reached: 40 entries.": "Limite raggiunto: 40 inserimenti.",
        "Finish recall": "Concludi la rievocazione",
        "Finish the recall now? You cannot enter more words afterwards.": "Vuoi concludere adesso la rievocazione? Dopo non potrai più inserire parole.",
        "Keep typing": "Continua a scrivere",
        "Finish": "Concludi",
        "Your recall took": "La rievocazione è durata",
        " seconds": " secondi",
        " second": " secondo",
        "Time is up.": "Tempo scaduto.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "La fase di pratica è stata messa in pausa. Le due parole di pratica vengono mostrate di nuovo. Continua quando vuoi.",
        "Continue": "Continua",
        "The practice is over. The word list follows now.": "La fase di pratica è finita. Ora arriva la lista di parole.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "Dopo compaiono dieci cifre, per 3 secondi ciascuna. Per ogni cifra decidi se è pari o dispari. Infine hai 90 secondi per scrivere le parole.",
        "Even: left button or F. Odd: right button or J.": "Pari: pulsante a sinistra o F. Dispari: pulsante a destra o J.",
        "Even: left button. Odd: right button.": "Pari: pulsante a sinistra. Dispari: pulsante a destra.",
        "Keep this page in front while the words and the digits are shown.": "Tieni questa pagina in primo piano mentre compaiono le parole e le cifre.",
        "Start the word list": "Inizia la lista di parole",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "La lista di parole è stata interrotta; questa rievocazione non entra nel confronto del gruppo.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "Il compito con le cifre è stato interrotto; questa rievocazione non entra nel confronto del gruppo.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "La lista non viene mostrata di nuovo. Seguono le cifre e la rievocazione; vedrai il tuo risultato.",
        "The remaining digits and the recall follow; you will see your own result.": "Seguono le cifre rimanenti e la rievocazione; vedrai il tuo risultato.",
        "The recall follows; you will see your own result.": "Segue la rievocazione; vedrai il tuo risultato.",
        // "End task" (the platform's EndTaskControl)
        "End task": "Interrompi il compito",
        "End the task now? Your answers so far are then not evaluated.": "Vuoi interrompere il compito adesso? Le risposte date finora non verranno valutate.",
        "Continue the task": "Continua il compito",
        "End the task": "Interrompi il compito",
        "The task ends after the current word or digit.": "Il compito finisce dopo la parola o la cifra attuale."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "Negative / minaccia",
        "Neutral / tools": "Neutre / attrezzi",
        "Neutral / mixed": "Neutre / miste",
        "(recalled)": "(rievocata)",
        "Emotional word memory and semantic relatedness": "Memoria per parole emotive e relazione semantica",
        "You skipped the task.": "Hai saltato il compito.",
        "You ended the task early. No result was computed.": "Hai interrotto il compito prima della fine. Non è stato calcolato alcun risultato.",
        "The word list was interrupted; this recall is not part of the class comparison.": "La lista di parole è stata interrotta; questa rievocazione non entra nel confronto del gruppo.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "Il compito con le cifre è stato interrotto; questa rievocazione non entra nel confronto del gruppo.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato, quindi questa partecipazione è una ripetizione. Viene conteggiata a parte e non entra nel risultato del gruppo.",
        "Your difference, negative minus tool words: ": "La tua differenza, parole negative meno nomi di attrezzi: ",
        " points.": " punti.",
        "Descriptive comparisons: negative minus mixed words": "Confronti descrittivi: parole negative meno parole miste",
        " points, tool minus mixed words": " punti, nomi di attrezzi meno parole miste",
        "With twelve words per group, each value moves in steps of about 8 points.": "Con dodici parole per gruppo, ogni valore cambia a passi di circa 8 punti.",
        " of 12": " di 12",
        "Your recall took": "La rievocazione è durata",
        " seconds": " secondi",
        " second": " secondo",
        " (finished early)": " (conclusa prima del tempo)",
        "Other entries (counted, not kept):": "Altre voci (contate, non salvate):",
        "; repeated entries of a word:": "; voci ripetute di una stessa parola:",
        "You did not enter any words. Your recall counts as 0 %.": "Non hai inserito nessuna parola. La tua rievocazione conta come 0%.",
        "The three word groups": "I tre gruppi di parole",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "Una differenza può dipendere dal contenuto emotivo, dal legame tra le parole, dalla familiarità o da caratteristiche delle singole parole. Il gruppo degli attrezzi offre un confronto neutro con parole legate a uno stesso tema. Per le parole di questa versione didattica non ci sono ancora dati normativi.",
        "Ticked and bold: the words you recalled.": "Con il segno di spunta e in grassetto: le parole che hai ricordato.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "Questo compito è una versione breve creata appositamente, con rievocazione immediata. Non permette di giudicare la memoria a lungo termine, il consolidamento emotivo o tratti psicologici individuali.",
        // the projector's panel (rendered with this section)
        "German word list": "Lista di parole in tedesco",
        "English word list": "Lista di parole in inglese"
    })
} satisfies TaskRuntimeCopyEntry
