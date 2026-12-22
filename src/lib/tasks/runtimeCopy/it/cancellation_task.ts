import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "Barra i cerchi",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Trova tutti i cerchi aperti in alto e selezionali con un tocco o un clic. I cerchi che hai segnato restano barrati. Cerca di non tralasciarne nessuno. Quando hai finito, scegli «Fine». La griglia termina al più tardi dopo un minuto.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Ogni nuovo tocco o clic segna un cerchio; toccarlo di nuovo non toglie il segno. Nelle due griglie di ricerca non vedi se le selezioni sono corrette. Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "1 griglia di pratica (fino a 30 s), poi 2 griglie di ricerca (fino a 60 s ciascuna)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Trova tutti i cerchi chiusi (cerchi senza apertura) e selezionali con un tocco o un clic. I cerchi che hai segnato restano barrati. Cerca di non tralasciarne nessuno. Quando hai finito, scegli «Fine». La griglia termina al più tardi dopo un minuto.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "Le griglie di ricerca sono larghe. Se usi un telefono, giralo in orizzontale."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "Bersaglio: aperto in alto",
        "Target: closed": "Bersaglio: chiuso",
        "Not a target": "Non è un bersaglio",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Per questo compito ti serve un mouse, un touchpad, una penna o un touchscreen.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "Prima una griglia di pratica con 12 cerchi (fino a 30 s), poi due griglie di ricerca con 60 cerchi ciascuna (fino a 60 s ciascuna). Ogni cerchio che tocchi o su cui fai clic resta barrato.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "Tutta la griglia di ricerca deve essere visibile. Ingrandisci la finestra o ruota il dispositivo.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "I bersagli sono i cerchi chiusi, cioè i cerchi senza apertura.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "La griglia di ricerca larga ha bisogno di più spazio in larghezza. Allarga la finestra o gira il dispositivo in orizzontale.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the field
        "Practice": "Griglia di pratica",
        "Field ": "Griglia ",
        " of 2": " di 2",
        "Done": "Fine",
        "Search field": "Griglia di ricerca",
        "The time for this field is up.": "Il tempo per questa griglia è scaduto.",
        // the practice resolution
        "Resolution of the practice field": "Soluzione della griglia di pratica",
        " of 4 targets found": " di 4 bersagli trovati",
        "target found": "bersaglio trovato",
        "target left out": "bersaglio omesso",
        "circle marked without a target": "cerchio segnato per errore",
        "Continue": "Continua",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "Ora seguono due griglie di ricerca, in cui non vedi se le selezioni sono corrette. Scegli «Fine» quando hai finito; dopo 60 secondi una griglia termina da sola.",
        "Start": "Inizia",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "Breve pausa: si consigliano circa 5 secondi. Continua quando vuoi.",
        "Recommended pause: ": "Pausa consigliata: ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "La griglia di pratica si è interrotta per motivi tecnici (la pagina era in secondo piano, oppure sono cambiati la finestra, lo zoom o l’orientamento). Il compito prosegue senza la soluzione.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "Questa griglia si è interrotta per motivi tecnici (la pagina era in secondo piano, oppure sono cambiati la finestra, lo zoom o l’orientamento). Non viene sostituita.",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        "Cancellation task: visualizing search paths": "Compito di cancellazione: visualizzare i percorsi di ricerca",
        "You skipped the task. Your participation is counted.": "Hai saltato il compito. La tua partecipazione viene conteggiata.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato. Questa partecipazione viene contata a parte e non entra nei risultati del gruppo.",
        "Your hit share over both fields:": "La tua percentuale di bersagli trovati nelle due griglie:",
        "% of the targets (both fields with equal weight).": "% dei bersagli (le due griglie hanno lo stesso peso).",
        "Only one field ended regularly. Its hit share:": "Solo una griglia è terminata regolarmente. La sua percentuale di bersagli trovati:",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "% dei 20 bersagli di quella griglia. Per un riepilogo sulle due griglie servono due griglie terminate regolarmente.",
        "No field ended regularly, so there is no result for this run.": "Nessuna griglia è terminata regolarmente, quindi per questa partecipazione non c’è un risultato.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "In nessuna delle due griglie hai omesso un bersaglio. In questo compito succede spesso (effetto soffitto); in questo caso dice di più l’ordine delle tue selezioni.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "Cerchi che hai segnato per errore:",
        "open on the left,": "aperti a sinistra,",
        "open on the right.": "aperti a destra.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "Il percorso delle selezioni mostra l’ordine in cui hai selezionato i cerchi, non i movimenti degli occhi. Queste griglie, create apposta per l’app, non sono un test clinico.",
        "Show larger": "Ingrandisci",
        "Show smaller": "Riduci",
        // the legend of the path
        "first selection of a target": "prima selezione di un bersaglio",
        "circle marked without a target": "cerchio segnato per errore",
        "revisit": "ritorno",
        "target left out": "bersaglio omesso",
        // one field
        "Field ": "Griglia ",
        "This field was not reached.": "Questa griglia non è stata raggiunta.",
        "This field was interrupted for technical reasons and is not evaluated.": "Questa griglia si è interrotta per motivi tecnici e non viene valutata.",
        "Targets found": "Bersagli trovati",
        "of 20": "su 20",
        "Targets left out": "Bersagli omessi",
        "left ": "sinistra ",
        " · right ": " · destra ",
        "Side measure": "Differenza tra i lati",
        "left out on the left − on the right": "omessi a sinistra − a destra",
        "Marked without a target": "Segnati per errore",
        "of 40": "su 40",
        "Revisits": "Ritorni",
        "immediately ": "subito ",
        " · later ": " · più tardi ",
        "Presses beside the circles": "Selezioni a vuoto",
        "Time": "Tempo",
        "ended with “Done”": "terminata con «Fine»",
        "ended after 60 s (no time to completion)": "terminata dopo 60 s (tempo di completamento non disponibile)",
        "First search side": "Primo lato esplorato",
        "left": "sinistra",
        "right": "destra",
        "not determinable": "non determinabile",
        // the playback of the path
        "Step back": "Passo indietro",
        "Step forward": "Passo avanti",
        "Play": "Riproduci",
        "Pause": "Pausa",
        "Show all": "Mostra tutto",
        "Step ": "Passo ",
        " of ": " di ",
        "Further presses not in the record:": "Altre selezioni non registrate:",
        "All steps as a list": "Elenco di tutti i passi",
        "Row ": "Riga ",
        ", column ": ", colonna ",
        "target, first selection": "bersaglio, prima selezione",
        "no target, marked": "non bersaglio, segnato",
        "revisit (immediately)": "ritorno (subito)",
        "revisit (later)": "ritorno (più tardi)",
        "beside the circles": "a vuoto",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "Ancora nessuna griglia di ricerca completa.",
        "Cell map": "Mappa delle celle",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "Colonna ",
        "no target": "nessun bersaglio",
        "For this summary, two regularly ended fields per person are needed.": "Per questo riepilogo servono due griglie terminate regolarmente per persona.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "Percentuale di bersagli trovati in ogni posizione della griglia (%), sulle due griglie delle persone con due griglie terminate regolarmente; n = i bersagli che si trovavano in quella posizione. Le posizioni vuote non contenevano bersagli.",
        "Search paths (anonymous)": "Percorsi di ricerca (anonimi)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "I singoli percorsi di ricerca sono disponibili a partire da 3 persone con una griglia terminata regolarmente.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "Percorso di ricerca",
        "Choose": "Scegli",
        "Choose a search path to show it. Nothing is shown before.": "Scegli un percorso di ricerca per vederlo. Prima non viene mostrato nulla.",
        "This field did not end regularly.": "Questa griglia non è terminata regolarmente.",
        "The selection path shows the order of the selections, not eye movements.": "Il percorso delle selezioni mostra l’ordine delle selezioni, non i movimenti degli occhi.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "Non disponibili (l’elenco ha un limite): "
    })
} satisfies TaskRuntimeCopyEntry
