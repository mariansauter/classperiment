import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "Ricordare parole",
        "You will see words one at a time. Remember as many as you can. You then have ": "Vedrai delle parole, una alla volta. Cerca di ricordarne il più possibile. Poi hai ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " secondi per inserire le parole che ricordi, in qualsiasi ordine. Scrivi una parola e premi Invio oppure tocca «Aggiungi». Le parole inserite restano visibili e fino allo scadere del tempo puoi rimuoverle e inserirle di nuovo. Inserisci solo parole dell’ultima lista. Non prendere appunti. Prima ti eserciti a inserire tre parole.",
        "One list of 15 words": "Una lista di 15 parole",
        "Two lists of 15 words": "Due liste di 15 parole",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "Dopo l’ultima parola di ogni lista conti all’indietro di tre in tre per 30 secondi. Poi inserisci le parole.",
        "Violin": "Violino",
        "Enter one word": "Inserisci una parola",
        "Add": "Aggiungi"
    }),
    runner: section({
        "First, practise the input with three words.": "Prima ti eserciti a inserire tre parole.",
        "Practise input": "Inizia la pratica",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "Dopo le parole conti per un po’ all’indietro di tre in tre, un numero alla volta. Poi inserisci le parole.",
        "Count backwards in threes from this number.": "Conta all’indietro di tre in tre partendo da questo numero.",
        "Type one number and press Enter or tap Add.": "Scrivi un numero e premi Invio oppure tocca «Aggiungi».",
        "Your next number": "Il prossimo numero",
        "Number": "Numero",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "Dopo ogni lista conti all’indietro di tre in tre per 30 secondi, poi inserisci le parole.",
        // the example word of the preview (in neither pool)
        "Violin": "Violino",
        "Practice": "Fase di pratica",
        "List ": "Lista ",
        " of ": " di ",
        "Which words do you remember?": "Quali parole ricordi?",
        "Which words do you remember from this list?": "Quali parole ricordi di questa lista?",
        "Enter one word": "Inserisci una parola",
        "Add": "Aggiungi",
        "Your entries": "Parole inserite",
        "Remove entry": "Rimuovi",
        "Added: ": "Hai aggiunto: ",
        "Time is up. Your entries have been recorded.": "Tempo scaduto. Le parole inserite sono state salvate.",
        "Please enter one word per entry.": "Inserisci una sola parola per volta.",
        "At most 40 characters per entry.": "Massimo 40 caratteri per inserimento.",
        "You have already added this entry.": "Hai già inserito questa parola.",
        "Input limit reached: 40 entries.": "Limite raggiunto: 40 inserimenti.",
        "The practice is over. Now the words to remember follow.": "La fase di pratica è finita. Ora arrivano le parole da ricordare.",
        "Start the list": "Inizia la lista",
        "Start the two lists": "Inizia le due liste",
        "The next list will begin shortly. Remember the new words.": "Tra poco inizia la lista successiva. Cerca di ricordare le parole nuove."
    }),
    summary: section({
        "Words recalled": "Parole ricordate",
        "of 15": "su 15",
        "of 30": "su 30",
        "run incomplete": "compito incompleto",
        "List 1": "Lista 1",
        "List 2": "Lista 2",
        "Position effects": "Effetti di posizione",
        "Other entries": "Altri inserimenti",
        "From the other list: ": "Dall’altra lista: ",
        "On neither list: ": "In nessuna lista: ",
        "recalled": "ricordate",
        "Primacy:": "Priorità:",
        "Recency:": "Recenza:",
        "pts": "punti",
        "Show the lists": "Mostra le liste",
        "Recalled words are marked; other entries are counted but not kept.": "Le parole ricordate sono evidenziate; gli altri inserimenti vengono contati ma non salvati.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "Prima di inserire le parole di ogni lista hai contato all’indietro di tre in tre per 30 secondi.",
        "In this run you entered the words right after each list, without counting backwards.": "Questa volta hai inserito le parole subito dopo ogni lista, senza contare all’indietro."
    })
} satisfies TaskRuntimeCopyEntry
