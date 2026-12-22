import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "C’è il volto?",
        "You search for a given face among other faces and decide whether it is there.": "Cerchi un volto indicato tra altri volti e decidi se è presente.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "Prima di ogni blocco vedi il volto da cercare. Poi compaiono diversi volti su un campo chiaro. Decidi se il volto è tra questi, il più velocemente possibile, cercando di non sbagliare: «Presente» o «Assente». Rispondi con i due riquadri di risposta sotto il campo o con i tasti F e J; toccare o selezionare un volto con il mouse non ha effetto. Quale lato significa «Presente» viene mostrato prima della fase di pratica.",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "Prima fai 8 prove di pratica, in cui vedi la soluzione. Poi seguono 4 blocchi da 16 prove, con una pausa tra un blocco e l’altro. Alla fine puoi dare la tua impressione su due volti. Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Per questo compito devi poter vedere e distinguere i simboli dei volti. Puoi saltare il compito.",
        "8 practice trials, then 64 trials in 4 blocks": "8 prove di pratica, poi 64 prove in 4 blocchi"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "Un campo di esempio con quattro volti",
        // the answer fields and the mapping (the specification's words)
        "Present": "Presente",
        "Absent": "Assente",
        ": F (left field)": ": F (riquadro a sinistra)",
        ": J (right field)": ": J (riquadro a destra)",
        ": left field": ": riquadro a sinistra",
        ": right field": ": riquadro a destra",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "In questo blocco cerca questo volto.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "Decidi se questo volto compare tra gli altri volti, il più velocemente possibile, cercando di non sbagliare. Scegli «Presente» o «Assente». Può comparire al massimo una volta.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "Appoggia il dispositivo su un piano stabile e tieni questa pagina in primo piano durante il compito.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Per questo compito devi poter vedere e distinguere i simboli dei volti. Puoi saltare il compito.",
        "Start the practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "Pratica: 4 prove con questo volto, poi 4 con un altro. Dopo ogni prova vedi la soluzione.",
        "Practice: now 4 trials with another face.": "Pratica: ora 4 prove con un altro volto.",
        "Continue the practice": "Continua la pratica",
        "The practice is over. Now the main part follows. There is no feedback any more.": "La fase di pratica è finita. Ora inizia il compito vero e proprio. Da adesso non vedi più se la risposta è corretta.",
        "Block ": "Blocco ",
        " of 4 done. Take a break for as long as you like.": " di 4 concluso. Fai una pausa finché vuoi.",
        "Start block ": "Inizia il blocco ",
        " of 4": " di 4",
        "Get ready …": "Preparati…",
        // the practice solution and the timeout note
        "Correct": "Corretto",
        "Not correct": "Non corretto",
        "No answer recorded": "Nessuna risposta registrata",
        "The face was there.": "Il volto c’era.",
        "The face was not there.": "Il volto non c’era.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Il compito è in pausa perché durante una prova sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova non viene conteggiata. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "Il compito è in pausa: l’area con i volti e i due riquadri di risposta non erano completamente visibili. Continua quando vuoi.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Questa prova non viene conteggiata. Continua quando vuoi.",
        "The task paused because the page was in the background. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Continua quando vuoi.",
        "Continue": "Continua",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "Per finire, due domande facoltative sui due volti che hai cercato.",
        "Question ": "Domanda ",
        " of 2": " di 2",
        "How does this face seem to you?": "Che impressione ti fa questo volto?",
        "very unfriendly": "molto ostile",
        "very friendly": "molto amichevole",
        "Save": "Salva",
        "Skip": "Salta",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "Ricerca visiva emotiva: volti schematici",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "Your search difference friendly − angry: at 4 faces": "La tua differenza di ricerca amichevole − arrabbiato: con 4 volti",
        ", at 8 faces": ", con 8 volti",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". Valori positivi significano che questa volta hai trovato più in fretta il volto dall’aria arrabbiata. I valori descrivono solo questa partecipazione.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "Il confronto di ricerca non è ancora completo. Per ogni tipo di bersaglio e numero di volti servono almeno 5 risposte corrette e valide con il bersaglio presente.",
        "The task was ended early.": "Il compito è stato interrotto prima della fine.",
        "Your median response times with the face present (correct, valid answers only):": "I tuoi tempi di reazione mediani con il volto presente (solo risposte corrette e valide):",
        "Searched face": "Volto cercato",
        "4 faces": "4 volti",
        "8 faces": "8 volti",
        "friendly-looking": "dall’aria amichevole",
        "angry-looking": "dall’aria arrabbiata",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "Le tue risposte corrette per cella, con il volto presente e assente (se non rispondi entro 3 secondi, la prova conta come non corretta; risposte premature e prove non valide per motivi tecnici non vengono conteggiate):",
        "Trials": "Prove",
        "Present · 4 faces": "Presente · 4 volti",
        "Present · 8 faces": "Presente · 8 volti",
        "Absent · 4 faces": "Assente · 4 volti",
        "Absent · 8 faces": "Assente · 8 volti",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "Per questa cella ci sono ancora troppo poche prove valide.",
        "This device had already started the task in this session; this run is kept apart.": "Su questo dispositivo il compito era già stato avviato in questa sessione; questa partecipazione viene tenuta a parte.",
        "Of the ": "Delle ",
        " main trials: ": " prove principali: ",
        " without an answer within 3 s, ": " senza risposta entro 3 s, ",
        " technically invalid, ": " con problemi tecnici, ",
        " premature (under 150 ms).": " troppo presto (sotto 150 ms).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "«dall’aria amichevole»",
        "“angry-looking”": "«dall’aria arrabbiata»",
        "neutral (the other faces)": "neutro (gli altri volti)",
        "Corners of the mouth up": "Angoli della bocca all’insù",
        "Corners of the mouth down": "Angoli della bocca all’ingiù",
        "Mouth straight": "Bocca dritta",
        "Brows higher at the inside": "Sopracciglia più alte all’interno",
        "Brows lower at the inside": "Sopracciglia più basse all’interno",
        "Brows horizontal": "Sopracciglia orizzontali",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "Etichette di lavoro dei nostri disegni: contorno, occhi, naso e spessore del tratto sono uguali; i due volti cercati si distinguono dagli altri per la curvatura della bocca e la direzione delle sopracciglia. Per i disegni non ci sono dati normativi. Nella ricerca ogni volto era largo 40 pixel CSS."
    })
} satisfies TaskRuntimeCopyEntry
