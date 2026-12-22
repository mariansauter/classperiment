import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "Una stanza e i suoi oggetti",
        "Look at the room carefully. A few short tasks follow.": "Guarda con attenzione la stanza. Seguono alcuni brevi compiti.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "Prima un breve controllo delle dimensioni mostra quanto apparirà grande la stanza; rispondi con i pulsanti sullo schermo.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "Più avanti rispondi con due pulsanti sullo schermo oppure con i tasti F e J.",
        "Later you answer with two buttons on the screen.": "Più avanti rispondi con due pulsanti sullo schermo.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Tieni questa pagina in primo piano finché vedi la stanza: se la pagina viene nascosta, se un’altra finestra passa in primo piano o se la visualizzazione cambia, il compito si interrompe. Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "A size check, a room for 30 seconds, then a few short tasks": "Un controllo delle dimensioni, una stanza per 30 secondi, poi alcuni brevi compiti"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Visto: pulsante a sinistra. Non visto: pulsante a destra.",
        "Not seen: left button. Seen: right button.": "Non visto: pulsante a sinistra. Visto: pulsante a destra.",
        "Seen: left button or F. Not seen: right button or J.": "Visto: pulsante a sinistra o F. Non visto: pulsante a destra o J.",
        "Not seen: left button or F. Seen: right button or J.": "Non visto: pulsante a sinistra o F. Visto: pulsante a destra o J.",
        // the size check
        "Before the start: a short size check.": "Prima di iniziare: un breve controllo delle dimensioni.",
        "The room will be shown at this size. Can you clearly make out both objects?": "La stanza apparirà in questa dimensione. Riesci a distinguere con chiarezza entrambi gli oggetti?",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "Usa una visualizzazione più grande o ruota il dispositivo.",
        "Please zoom the page back to its normal size before you start.": "Prima di iniziare, riporta lo zoom della pagina alla dimensione normale.",
        "I can clearly make out both": "Li distinguo bene entrambi",
        "Not clearly": "Non bene",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "Ora la stanza resta visibile per 30 secondi. Guardala con attenzione.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "Poi seguono dieci cifre, una ogni 3 secondi. Per ogni cifra decidi se è pari o dispari.",
        "Even: left button or F. Odd: right button or J.": "Pari: pulsante a sinistra o F. Dispari: pulsante a destra o J.",
        "Even: left button. Odd: right button.": "Pari: pulsante a sinistra. Dispari: pulsante a destra.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "Tieni questa pagina in primo piano finché vedi la stanza, altrimenti il compito si interrompe.",
        "Show the room": "Mostra la stanza",
        // the picture's neutral accessible name
        "Picture of a room": "Immagine di una stanza",
        // the digits
        "Even or odd?": "Pari o dispari?",
        "even": "pari",
        "odd": "dispari",
        // the test
        "Object ": "Oggetto ",
        " of 16": " di 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "Questo oggetto era visibile nell’immagine?",
        "Seen": "Visto",
        "Not seen": "Non visto",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "Per ogni oggetto decidi se era visibile nell’immagine. Rispondi a memoria: ora non puoi più rivedere l’immagine.",
        "You have up to 6 seconds for each object.": "Per ogni oggetto hai al massimo 6 secondi.",
        "Start": "Inizia",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "La pagina era in secondo piano o un’altra finestra era in primo piano. Questo oggetto non viene conteggiato e non viene più mostrato. Continua quando vuoi.",
        "Continue": "Continua",
        "Run interrupted": "Compito interrotto",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "Mentre la stanza era visibile, la pagina è stata nascosta, un’altra finestra è passata in primo piano o la visualizzazione è cambiata. Questa partecipazione viene salvata come interrotta e non entra nei risultati del gruppo; la stanza non viene più mostrata.",
        "OK": "OK",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "Memoria di scene guidata da schemi: che cosa c’era nell’ufficio?",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "Compito interrotto: mentre la stanza era visibile, la pagina è stata nascosta, un’altra finestra è passata in primo piano o la visualizzazione è cambiata. Questa partecipazione non viene valutata e non entra nei risultati del gruppo.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato, quindi questa partecipazione è una ripetizione. Viene conteggiata a parte e non entra nel risultato del gruppo.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "La tua differenza nei falsi riconoscimenti (oggetti mancanti tipici d’ufficio meno oggetti mancanti insoliti): ",
        " points.": " punti.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "Con quattro oggetti per tipo, questo valore cambia a passi ampi ed è molto incerto.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "Per il confronto mancano le risposte su diversi oggetti.",
        // the four cells
        "In the picture: judged as seen": "Presenti nell’immagine: giudicati come visti",
        "Not in the picture: judged as seen": "Assenti dall’immagine: giudicati come visti",
        "Office-typical objects": "Oggetti tipici d’ufficio",
        "Unusual objects": "Oggetti insoliti",
        " of ": " di ",
        "no valid answer": "nessuna risposta valida",
        "No answer in time:": "Nessuna risposta in tempo:",
        " of 16": " di 16",
        "Not counted after an interruption:": "Non conteggiate dopo un’interruzione:",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "Le due immagini contenevano oggetti diversi. Così si può confrontare, per ogni oggetto, quanto spesso è stato ricordato quando era davvero presente e quando era assente.",
        "Picture A": "Immagine A",
        "Picture B": "Immagine B",
        "your picture": "la tua immagine",
        "Office-typical: ": "Tipici d’ufficio: ",
        "Unusual: ": "Insoliti: ",
        "Object": "Oggetto",
        "In picture": "Nell’immagine",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "Righe evidenziate: oggetti presenti nella tua immagine. Risposte in grassetto: «Visto» anche se l’oggetto mancava dalla tua immagine.",
        "Your answer": "La tua risposta",
        "office-typical": "tipico d’ufficio",
        "unusual": "insolito",
        "Seen": "Visto",
        "Not seen": "Non visto",
        "No answer in time": "Nessuna risposta in tempo",
        "Not counted (interruption)": "Non conteggiato (interruzione)",
        "not asked": "non chiesto"
    })
} satisfies TaskRuntimeCopyEntry
