import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "Che cosa cambia?",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Vedrai immagini di scene quotidiane. Ogni immagine si alterna di continuo con una seconda versione in cui è diversa esattamente una cosa: un oggetto un attimo c’è e l’attimo dopo non c’è più. A volte tra le due versioni compare per un attimo una schermata grigia, così l’immagine sfarfalla.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Cerca il cambiamento. Appena l’hai visto con certezza, premi «Trovato» (il pulsante sotto l’immagine, o la barra spaziatrice). Poi scegli il riquadro in cui è cambiato qualcosa e conferma. Per ogni immagine hai un solo tentativo. Non tirare a indovinare: se non trovi niente, dopo 30 secondi l’immagine successiva arriva in automatico.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Si comincia con 2 immagini di pratica. Poi arrivano 12 immagini. Il compito dura in tutto da 3 a 5 minuti circa.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "Trovato",
        "Space": "Spazio",
        "Each picture alternates with a changed version.": "Ogni immagine si alterna con una versione modificata."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Vedrai immagini di scene quotidiane. Ogni immagine si alterna di continuo con una seconda versione in cui è diversa esattamente una cosa: un oggetto un attimo c’è e l’attimo dopo non c’è più. A volte tra le due versioni compare per un attimo una schermata grigia, così l’immagine sfarfalla.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Cerca il cambiamento. Appena l’hai visto con certezza, premi «Trovato» (il pulsante sotto l’immagine, o la barra spaziatrice). Poi scegli il riquadro in cui è cambiato qualcosa e conferma. Per ogni immagine hai un solo tentativo. Non tirare a indovinare: se non trovi niente, dopo 30 secondi l’immagine successiva arriva in automatico.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Si comincia con 2 immagini di pratica. Poi arrivano 12 immagini. Il compito dura in tutto da 3 a 5 minuti circa.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "In questo compito le immagini si alternano con una schermata grigia circa due volte e mezzo al secondo, quindi sfarfallano. Se le immagini che sfarfallano ti danno fastidio o sei sensibile alle luci intermittenti, salta il compito. Puoi scegliere «Interrompi il compito» in qualsiasi momento: lo sfarfallio si ferma subito.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "Sul dispositivo è attiva l’opzione «Riduci movimento». Le immagini di questo compito sfarfallano: puoi saltarlo.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the status row (the numbers in their own text nodes)
        "One moment …": "Un momento…",
        "Practice · picture ": "Pratica · immagine ",
        " of 2": " di 2",
        "Picture ": "Immagine ",
        " of 12": " di 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "Premi «Trovato» appena vedi il cambiamento.",
        "Where did something change? Choose the box.": "Dove è cambiato qualcosa? Scegli il riquadro.",
        "Correct – this is where something changed.": "Corretto: qui è cambiato qualcosa.",
        "Not quite – the change was here.": "Non proprio: il cambiamento era qui.",
        "Time is up – the change was here.": "Tempo scaduto: il cambiamento era qui.",
        // the picture, the grid and the action button
        "Picture": "Immagine",
        "Box of the change": "Riquadro del cambiamento",
        "Found it": "Trovato",
        "Space": "Spazio",
        "Confirm choice": "Conferma la scelta",
        "Next picture": "Immagine successiva",
        "Continue": "Continua",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "La pratica è finita. Ora arrivano 12 immagini. In ognuna cerca il cambiamento, premi «Trovato» e poi scegli il riquadro. Per ogni immagine hai un solo tentativo e al massimo 30 secondi. Non dire a nessuno che cosa hai trovato.",
        "Start the pictures": "Avvia le immagini",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "In questo momento l’immagine non entra per intero nella finestra. Ingrandisci la finestra o ruota il dispositivo, poi tocca «Riprendi».",
        "The task is paused. The last picture does not count.": "Il compito è in pausa. L’ultima immagine non conta.",
        "The task is paused. The picture starts again when you continue.": "Il compito è in pausa. Quando riprendi, l’immagine ricomincia da capo.",
        "Resume": "Riprendi",
        "Done – thank you!": "Fine, grazie!",
        // "End task" and its dialog, verbatim
        "End task": "Interrompi il compito",
        "End the task? Your answers so far will then not count towards the class result.": "Vuoi davvero interrompere il compito? Le risposte date finora non entreranno nel risultato del gruppo.",
        "Keep going": "Continua",
        "End": "Interrompi"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "Riga ",
        ", column ": ", colonna "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "Cecità al cambiamento: il paradigma flicker con e senza intervallo",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "You ended the task early. This round gives no comparison.": "Hai interrotto il compito prima della fine. Questa volta non c’è un confronto.",
        "It does not count towards the class result.": "Le risposte non entrano nel risultato del gruppo.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "Con intervallo (mediana)",
        "Without the blank (median)": "Senza intervallo (mediana)",
        "Your difference": "La tua differenza",
        "Found with / without the blank": "Trovati con / senza intervallo",
        "With the blank: central object / marginal detail": "Con intervallo: oggetto centrale / dettaglio marginale",
        "30 s (time limit)": "30 s (tempo limite)",
        " of 6": " su 6",
        "missing": "mancante",
        "Blank = the brief grey field between the two versions.": "Intervallo = la breve schermata grigia tra le due versioni.",
        // the personal figure
        "Your 12 searches": "Le tue 12 ricerche",
        "with the blank": "con intervallo",
        "without the blank": "senza intervallo",
        "found": "trovato",
        "wrong box (counts as 30 s)": "riquadro sbagliato (conta come 30 s)",
        "not found (30 s)": "non trovato (30 s)",
        "median": "mediana",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "Con intervallo, il tuo tempo mediano di ricerca è stato di ",
        " s; without it, ": " s; senza, di ",
        " s, that is ": " s, cioè ",
        " s longer.": " s in più.",
        " s shorter.": " s in meno.",
        " s, the same.": " s, quindi lo stesso tempo.",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "Con intervallo, entro 30 s non hai trovato correttamente la maggior parte dei cambiamenti (mediana al tempo limite); senza intervallo, la mediana è stata di ",
        " s, that is at least ": " s, cioè almeno ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "Per il confronto servono più immagini valide: almeno 4 immagini valide sia con sia senza intervallo, e almeno 4 cambiamenti trovati correttamente senza intervallo.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "Su questo dispositivo queste immagini erano già state mostrate in precedenza. Qui vedi i tuoi valori, ma non entrano nel risultato del gruppo.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "Oggetti centrali",
        "Marginal details": "Dettagli marginali",
        "with the blank: ": "con intervallo: ",
        "without the blank: ": "senza intervallo: ",
        " s · ": " s · ",
        " % found (n = ": "% trovati (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "Le scene sono molto diverse tra loro; il confronto tra oggetti centrali e dettagli marginali si basa proprio su questi dodici disegni.",
        "Play with the blank": "Riproduci con intervallo",
        "Play without the blank": "Riproduci senza intervallo",
        "Stop": "Ferma",
        "Show the change": "Mostra il cambiamento",
        "Back to all scenes": "Torna a tutte le scene",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "La riproduzione con intervallo sfarfalla circa due volte e mezzo al secondo. Avvisa prima il gruppo: chi è sensibile può distogliere lo sguardo.",
        // the scenes' names (the material table)
        "Kitchen": "Cucina",
        "Harbour": "Porto",
        "Street": "Strada",
        "Market": "Mercato",
        "Living room": "Soggiorno",
        "Farm": "Fattoria",
        "Workshop": "Officina",
        "Station": "Stazione",
        "Beach": "Spiaggia",
        "Playground": "Parco giochi"
    })
} satisfies TaskRuntimeCopyEntry
