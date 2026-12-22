import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "Riconoscere parole",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "Vedrai due brevi liste di parole. Cerca di ricordare le parole. Dopo, per ogni parola del test decidi se compariva in una delle due liste. Giudica la parola esatta e scegli la risposta che ti sembra più probabile, anche se hai dubbi. Non prendere appunti.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "Rispondi con i pulsanti «Vista» e «Non vista» oppure con i tasti F e J; prima della fase di pratica vedi quale lato corrisponde a «Vista».",
        "You have up to 6 seconds for each answer.": "Per ogni risposta hai fino a 6 secondi.",
        "You have up to 10 seconds for each answer.": "Per ogni risposta hai fino a 10 secondi.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Tieni questa pagina in primo piano mentre scorrono le liste di parole: se la pagina viene nascosta o un’altra finestra passa in primo piano, il compito si interrompe. Durante la lezione, la spiegazione e i risultati compaiono quando vengono mostrati a tutto il gruppo.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 parole di pratica, poi 2 liste da 12 parole e 28 domande"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Vista: pulsante a sinistra. Non vista: pulsante a destra.",
        "Not seen: left button. Seen: right button.": "Non vista: pulsante a sinistra. Vista: pulsante a destra.",
        "Seen: left button or F. Not seen: right button or J.": "Vista: pulsante a sinistra o F. Non vista: pulsante a destra o J.",
        "Not seen: left button or F. Seen: right button or J.": "Non vista: pulsante a sinistra o F. Vista: pulsante a destra o J.",
        "First a short practice: two words, then two practice decisions.": "Prima una breve fase di pratica: due parole, poi due decisioni di pratica.",
        // the specification's buttons
        "Start practice": "Inizia la pratica",
        "Start main task": "Passa al compito",
        "Seen": "Vista",
        "Not seen": "Non vista",
        // the specification's screens
        "Next list": "Lista successiva",
        "Decide now for each word whether it appeared in the two lists.": "Ora decidi per ogni parola se compariva in una delle due liste.",
        "Question ": "Domanda ",
        " of 28": " di 28",
        "No answer recorded": "Nessuna risposta registrata",
        "Practice decision ": "Decisione di pratica ",
        " of 2": " di 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "Entrambe le risposte di pratica sono state registrate.",
        "One practice decision was not answered.": "Una decisione di pratica è rimasta senza risposta.",
        "Neither practice decision was answered.": "Nessuna delle due decisioni di pratica ha ricevuto una risposta.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "Ora seguono le due liste di parole. Tieni questa pagina in primo piano mentre scorrono, altrimenti il compito si interrompe.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "La pagina era in secondo piano o un’altra finestra era in primo piano. Questa domanda non viene conteggiata e non verrà mostrata di nuovo. Continua quando vuoi.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "La fase di pratica è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano. Le due parole di pratica vengono mostrate di nuovo. Continua quando vuoi.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "La fase di pratica è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano. Questa decisione di pratica viene mostrata di nuovo. Continua quando vuoi.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano. Continua quando vuoi.",
        // the specification's neutral continue page
        "Continue": "Continua",
        "Run interrupted": "Compito interrotto",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "Mentre scorrevano le liste di parole, la pagina è stata nascosta o un’altra finestra è passata in primo piano. Questa partecipazione viene salvata come interrotta e non entra nel risultato del gruppo; le liste non vengono mostrate di nuovo.",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM: liste semantiche e falso riconoscimento",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "Compito interrotto: durante le liste di parole la pagina è stata nascosta o un’altra finestra è passata in primo piano. Questa partecipazione non viene analizzata e non entra nel risultato del gruppo.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato, quindi questa partecipazione è una ripetizione. Viene conteggiata a parte e non entra nel risultato del gruppo.",
        "Your difference for the theme words (theme studied minus not studied): ": "La tua differenza per le parole del tema (tema studiato meno non studiato): ",
        " points.": " punti.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "Con due parole del tema per condizione, questo valore cambia a passi di 50 punti ed è molto incerto.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "Il confronto delle parole del tema è incompleto; le risposte date vengono mostrate una per una.",
        "You did not judge either of the two theme words of the studied lists as seen.": "Non hai giudicato vista nessuna delle due parole del tema delle liste studiate.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "Parole studiate riconosciute",
        "New control words judged as seen": "Nuove parole di controllo giudicate viste",
        "Never-shown theme words judged as seen": "Parole del tema mai mostrate giudicate viste",
        "Theme studied before": "Tema studiato prima",
        "Theme not studied before": "Tema non studiato prima",
        " of ": " su ",
        "no valid answer": "nessuna risposta valida",
        "No answer in time:": "Nessuna risposta in tempo:",
        " of 28": " di 28",
        "Not counted after an interruption:": "Non conteggiate dopo un’interruzione:",
        // the specification's resolution
        "Show the lists and test words": "Mostra le liste e le parole del test",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "Mostra le liste e le parole del tema",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "Le quattro parole del tema (evidenziate) non sono mai state mostrate in una lista: due appartengono alle liste qui sopra, due a liste che non hai studiato.",
        "List ": "Lista ",
        " · theme word ": " · parola del tema ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "Le quattro parole del tema (evidenziate) non sono mai state mostrate in una lista. Ogni parola del tema è comparsa una volta nel test: due dopo la loro lista, due senza.",
        "Word": "Parola",
        "From": "Provenienza",
        "Your answer": "La tua risposta",
        "Theme word, never shown; list studied": "Parola del tema, mai mostrata; lista studiata",
        "Theme word, never shown; list not studied": "Parola del tema, mai mostrata; lista non studiata",
        "New (in neither list)": "Nuova (in nessuna lista)",
        "Seen": "Vista",
        "Not seen": "Non vista",
        "No answer in time": "Nessuna risposta in tempo",
        "Not counted (interruption)": "Non conteggiata (interruzione)"
    })
} satisfies TaskRuntimeCopyEntry
