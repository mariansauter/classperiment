import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "Imparare e valutare parole",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "Vedrai 24 parole, una alla volta. Cerca di ricordarne il più possibile. Dopo ogni parola stima la probabilità di ricordarla alla fine, dallo 0% al 100%.",
        "You will then have one minute to type the words you remember in any order.": "Poi hai un minuto per scrivere le parole che ricordi, in qualsiasi ordine.",
        "You will then have 45 seconds to type the words you remember in any order.": "Poi hai 45 secondi per scrivere le parole che ricordi, in qualsiasi ordine.",
        "Please do not take notes.": "Non prendere appunti.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "Si comincia con una fase di pratica: due parole e 10 secondi per scriverle. In aula, spiegazione e risultati compaiono solo quando vengono mostrati a tutto il gruppo.",
        "2 practice words, then 24 words and one recall": "2 parole di pratica, poi 24 parole e una rievocazione"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "Prima una breve fase di pratica: due parole, ognuna seguita dalla tua stima, poi 10 secondi per scriverle.",
        "Start practice": "Inizia la pratica",
        "Practice word ": "Parola di pratica ",
        " of 2": " di 2",
        "Word ": "Parola ",
        " of 24": " di 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "Quanto è probabile che alla fine ricordi questa parola?",
        "0% – certainly not": "0%: sicuramente no",
        "100% – certainly": "100%: sicuramente sì",
        "Choose a value within 5 seconds. The bar shows the time left.": "Scegli un valore entro 5 secondi. La barra mostra il tempo che resta.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "Scrivi tutte le parole che ricordi, in qualsiasi ordine. Dopo ogni parola premi Invio o scegli «Aggiungi». Le parole inserite finora restano visibili.",
        "Remaining: ": "Tempo rimasto: ",
        "Remembered word": "Parola ricordata",
        "Add": "Aggiungi",
        "Remove": "Rimuovi",
        "Your entries": "Parole inserite",
        "Time is up. Your entries have been recorded.": "Tempo scaduto. Le parole inserite sono state salvate.",
        "Added: ": "Hai aggiunto: ",
        "Please enter one word per entry.": "Inserisci una sola parola per volta.",
        "At most 40 characters per entry.": "Massimo 40 caratteri per inserimento.",
        "This word is already in your list.": "Questa parola è già nel tuo elenco.",
        "Input limit reached: 40 entries.": "Limite raggiunto: 40 inserimenti.",
        "The practice is over. Next come the 24 words, then the recall.": "La fase di pratica è finita. Ora arrivano le 24 parole, poi la rievocazione.",
        "Start main task": "Passa al compito",
        "Run interrupted": "Compito interrotto",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "Durante il compito la pagina è stata nascosta, oppure sono cambiati le dimensioni della finestra o lo zoom. Il compito viene salvato come interrotto e non entra nei risultati del gruppo.",
        "Continue": "Continua"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "Metamemoria: dimensione dei caratteri e giudizi di apprendimento",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "Compito interrotto: questa esecuzione non viene analizzata e non entra nei risultati del gruppo.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato. Questa partecipazione viene contata a parte e non entra nel risultato del gruppo.",
        "There are too few ratings in one or both font sizes to compare expectations.": "Le stime in una o in entrambe le dimensioni dei caratteri sono troppo poche per un confronto.",
        "You did not enter any words. The recall rate is 0 %.": "Non hai inserito nessuna parola. La percentuale di parole ricordate è dello 0%.",
        "Expectation: large − small": "Stima: grandi − piccoli",
        "Recall: large − small": "Ricordo: grandi − piccoli",
        "pts": "punti",
        "mean rating, large minus small print": "stima media, caratteri grandi meno piccoli",
        "recalled share, large minus small print": "quota ricordata, caratteri grandi meno piccoli",
        "Small print": "Caratteri piccoli",
        "Large print": "Caratteri grandi",
        "mean rating; recalled": "stima media; ricordate",
        "of 12": "su 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "Stima meno ricordo sulle parole che hai valutato (sovrastima o sottostima): caratteri piccoli",
        ", large print": ", caratteri grandi",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "Il risultato vale solo per questa volta. Con sole 24 parole i valori oscillano molto; il confronto con il gruppo dice di più.",
        "Show the words": "Mostra le parole",
        "Word": "Parola",
        "Print": "Carattere",
        "Your rating": "La tua stima",
        "Recalled": "Ricordata",
        "large": "grande",
        "small": "piccolo",
        "none": "nessuna",
        "yes": "sì",
        "with a typo": "con un refuso",
        "no": "no",
        "Other entries are counted but not kept.": "Gli altri inserimenti vengono contati ma non salvati."
    })
} satisfies TaskRuntimeCopyEntry
