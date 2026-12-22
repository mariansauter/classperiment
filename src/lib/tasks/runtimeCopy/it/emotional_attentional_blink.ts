import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "Due parole evidenziate",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "Memorizza le due parole chiare nel loro ordine. Alla fine scegli prima la prima e poi la seconda parola chiara. Se non hai riconosciuto nessuna parola, scegli «Non so». Fai attenzione a entrambe le parole.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "Le parole compaiono molto velocemente una dopo l’altra al centro di un riquadro grigio. Quasi tutte sono nere; due sono chiare (bianche). Dopo ogni sequenza, per ciascuna domanda compaiono quattro parole: premi la cifra da 1 a 4 o tocca la parola; 5 o il pulsante sotto le parole significa «Non so». Per ogni domanda hai al massimo 3 secondi, e conta la prima scelta.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "Prima ti eserciti 8 volte; dopo ogni prova vedi per un momento le due parole chiare e le tue scelte. Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "8 practice trials, then 48 trials in 2 blocks": "8 prove di pratica, poi 48 prove in 2 blocchi"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "La maggior parte delle parole: nere",
        "The two words to remember: bright": "Le due parole da ricordare: chiare",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Appoggia il dispositivo su un piano stabile. Durante il compito non cambiare la luminosità né le impostazioni dello schermo.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "Il compito contiene parole legate a paura, conflitti e dolore. Puoi saltarlo.",
        "Start 8 practice trials": "Inizia le 8 prove di pratica",
        "Skip task": "Salta il compito",
        "Get ready …": "Preparati…",
        "Practice trial ": "Prova di pratica ",
        " of 8": " di 8",
        "Trial ": "Prova ",
        " of 48": " di 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "Qual era la prima parola chiara?",
        "Which was the second bright word?": "Qual era la seconda parola chiara?",
        "Don’t know": "Non so",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "Prima parola chiara",
        "Second bright word": "Seconda parola chiara",
        "Your choice: ": "La tua scelta: ",
        "no answer": "nessuna risposta",
        "First bright word: ": "Prima parola chiara: ",
        "Second bright word: ": "Seconda parola chiara: ",
        ". Your choice: ": ". La tua scelta: ",
        "No answer recorded": "Nessuna risposta registrata",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "La fase di pratica è finita. Seguono 48 prove, con una breve pausa dopo 24; ora non vedi più la soluzione.",
        "Start 48 trials": "Inizia le 48 prove",
        "Short break. Continue when you are ready.": "Breve pausa. Continua quando vuoi.",
        "Continue": "Continua",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "Poco fa non è stato possibile mostrare in modo affidabile la sequenza veloce di parole. Chiudi le altre finestre attive o fai il compito su un altro dispositivo.",
        "Turn off power-saving mode.": "Disattiva il risparmio energetico.",
        "Try again": "Ripeti",
        "Skip today": "Salta per oggi",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "La sequenza veloce di parole è stata irregolare. Chiudi le altre finestre, disattiva il risparmio energetico e tieni questa pagina in primo piano.",
        "Continue when you are ready.": "Continua quando vuoi.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "Il compito è in pausa perché durante la sequenza di parole sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova non viene conteggiata. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "Il compito è in pausa perché durante la sequenza di parole sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Questa prova di pratica viene ripetuta. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Il compito è in pausa perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento. Tieni fermo il dispositivo e continua quando vuoi.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Questa prova non viene conteggiata. Continua quando vuoi.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Questa prova di pratica viene ripetuta. Continua quando vuoi.",
        "The task paused because the page was in the background. Continue when you are ready.": "Il compito è in pausa perché la pagina era in secondo piano. Continua quando vuoi.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "Il compito è in pausa perché il riquadro grigio non era del tutto visibile. Chiudi ciò che lo copre e continua quando vuoi.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "Prima riduci lo zoom fino alla dimensione normale della pagina, così che tutto il riquadro grigio stia sullo schermo.",
        "To continue, set the zoom back to how it was when this block began.": "Per continuare, riporta lo zoom com’era all’inizio di questo blocco.",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "Attentional blink emotivo: la seconda parola bersaglio",
        "You skipped the task.": "Hai saltato il compito.",
        "Your participation is counted.": "La tua partecipazione viene conteggiata.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "Seconda parola riconosciuta dopo una prima parola riconosciuta correttamente, negative meno neutre: al Lag 3",
        "points, at Lag 8": "punti, al Lag 8",
        "points. The values describe this run only.": "punti. I valori si riferiscono solo a questa partecipazione.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "Lo schermo ha mostrato meno di 50 fotogrammi al secondo, quindi la sequenza veloce di parole non si poteva mostrare in modo affidabile e il compito è terminato prima del previsto.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "Il confronto non è ancora completo. In ciascuna delle quattro condizioni servono almeno 8 prove con la prima parola riconosciuta correttamente.",
        "The task was ended early.": "Il compito è stato interrotto prima della fine.",
        "Lag 3: negative − neutral": "Lag 3: negative − neutre",
        "Lag 8: negative − neutral": "Lag 8: negative − neutre",
        "Difference of the two": "Differenza tra i due",
        "points": "punti",
        "second word given a correct first word": "seconda parola con la prima corretta",
        "Lag 3 minus Lag 8": "Lag 3 meno Lag 8",
        "Technical failures": "Problemi tecnici",
        "of": "su",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "Le tue risposte per condizione: seconda parola corretta tra le prove con la prima parola corretta (con il numero di queste prove), prima parola corretta, e seconda parola corretta su tutte le prove valide.",
        "Condition": "Condizione",
        "2nd | 1st correct": "2ª | 1ª corretta",
        "1st word": "1ª parola",
        "2nd word": "2ª parola",
        "Negative, Lag 3": "Negative, Lag 3",
        "Negative, Lag 8": "Negative, Lag 8",
        "Neutral, Lag 3": "Neutre, Lag 3",
        "Neutral, Lag 8": "Neutre, Lag 8",
        "“Don’t know”: first word": "«Non so»: prima parola",
        ", second word": ", seconda parola",
        ". No answer within 3 s: first word": ". Nessuna risposta entro 3 s: prima parola",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "Con quattro opzioni, tirando a indovinare si ottiene circa il 25% di risposte corrette; questo riferimento non è una stima di quanto hai tirato a indovinare tu. Una prova con la prima parola sbagliata manca solo nella colonna «2ª | 1ª corretta»; le prove non valide per motivi tecnici non vengono conteggiate."
    })
} satisfies TaskRuntimeCopyEntry
