import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "Span di cifre",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "Vedrai brevi sequenze di cifre, una cifra alla volta. Ricorda le cifre e il loro ordine.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "Quando compare il campo di risposta, inserisci tutta la sequenza con i pulsanti sullo schermo. Per correggere un errore tocca «Cancella l’ultima cifra». Quando hai finito, tocca «Conferma».",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "Quando compare il campo di risposta, inserisci tutta la sequenza con la tastiera o con i pulsanti sullo schermo. Per correggere un errore usa «Cancella l’ultima cifra» o il tasto Backspace. Quando hai finito, premi Invio o scegli «Conferma».",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "Allo scadere del tempo vale quello che hai inserito fin lì. Non prendere appunti. Per ogni lunghezza vedrai due sequenze diverse.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "In una direzione inserisci le cifre nello stesso ordine, nell’altra in ordine inverso. Ogni direzione comincia con una breve sequenza di pratica.",
        "You enter the digits in the same order. A short practice sequence comes first.": "Inserisci le cifre nello stesso ordine. Prima c’è una breve sequenza di pratica.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "Inserisci le cifre in ordine inverso. Prima c’è una breve sequenza di pratica.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "Vedrai brevi sequenze di cifre, una cifra alla volta.",
        "Some trials ask you to repeat them ": "In alcune prove devi ripeterle ",
        "forward": "nello stesso ordine",
        "; others ask you to repeat them ": ", in altre ",
        "backward": "in ordine inverso",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "Dopo ogni sequenza inserisci le cifre con il tastierino sullo schermo o con i tasti delle cifre, poi tocca ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "Dopo ogni sequenza inserisci le cifre toccando il tastierino sullo schermo, poi tocca ",
        " or press ": " o premi ",
        "Enter": "Invio",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "Conferma"
    }, {
        "Total sequences: up to ": "Sequenze totali: fino a "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "Inserisci le cifre nello stesso ordine. Esempio: 4–1–8 diventa 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "Inserisci le cifre in ordine inverso. Esempio: 6–2 diventa 2–6.",
        "First a practice sequence. It is not scored.": "Prima una sequenza di pratica, che non conta.",
        "Start practice": "Inizia la pratica",
        "Practice complete.": "Pratica conclusa.",
        "Start this direction": "Inizia le sequenze",
        "Recall forward": "Ripeti nello stesso ordine",
        "Recall backward": "Ripeti in ordine inverso",
        "Same order as shown.": "Nello stesso ordine in cui le hai viste.",
        "Reverse order: the last digit first.": "Ordine inverso: prima l’ultima cifra.",
        "Enter the entire sequence": "Inserisci tutta la sequenza",
        "Delete last digit": "Cancella l’ultima cifra",
        "I do not remember": "Non ricordo",
        "Enter a sequence or choose I do not remember.": "Inserisci una sequenza o scegli «Non ricordo».",
        "Sequence complete – submit now or correct it.": "Sequenza completa: conferma ora o correggila.",
        "Time is up; response recorded.": "Tempo scaduto: la risposta è stata registrata.",
        "Paused.": "In pausa.",
        "The sequence was interrupted. A new sequence of the same length follows.": "La sequenza è stata interrotta. Segue una nuova sequenza della stessa lunghezza.",
        "The sequence was interrupted again. This direction ends here.": "La sequenza è stata interrotta di nuovo. Questa direzione finisce qui."
    }),
    summary: section({
        "Correct Sequences": "Sequenze corrette",
        "Timeouts and Replacements": "Fuori tempo e sostituzioni",
        "Correct by Length": "Corrette per lunghezza",
        "no sequence correct": "nessuna sequenza corretta",
        "longest length mastered": "superata la lunghezza massima",
        "not administered": "non previsto",
        "incomplete: provisional": "incompleto: provvisorio",
        "below ": "meno di ",
        "at least ": "almeno ",
        "Forward: ": "Ordine diretto: ",
        "Backward: ": "Ordine inverso: ",
        "Time ran out: ": "Tempo scaduto: ",
        "Replaced sequences: ": "Sequenze sostituite: "
    }, {
        " of ": " su "
    })
} satisfies TaskRuntimeCopyEntry
