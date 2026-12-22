import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "Ricordare coppie di parole",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Tra poco vedrai delle coppie di parole, una alla volta, per quattro secondi ciascuna. Per ogni prima parola, memorizza la seconda. Le liste sono due, una dopo l’altra. Poi vedrai la prima parola di una coppia e scriverai la seconda: prima per la prima lista, poi per la seconda. Se hai dei dubbi, puoi tirare a indovinare. Non prendere appunti.",
        "First you practise with two word pairs.": "Prima fai pratica con due coppie di parole.",
        "Keep this page in front while the word pairs are shown.": "Tieni questa pagina in primo piano mentre compaiono le coppie di parole.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "2 coppie di pratica, poi due liste di 15 coppie di parole e 20 domande"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Tra poco vedrai delle coppie di parole, una alla volta, per quattro secondi ciascuna. Per ogni prima parola, memorizza la seconda. Le liste sono due, una dopo l’altra. Poi vedrai la prima parola di una coppia e scriverai la seconda: prima per la prima lista, poi per la seconda. Se hai dei dubbi, puoi tirare a indovinare. Non prendere appunti.",
        "First you practise with two word pairs.": "Prima fai pratica con due coppie di parole.",
        "Keep this page in front while the word pairs are shown.": "Tieni questa pagina in primo piano mentre compaiono le coppie di parole.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "Tieni il telefono in verticale: in orizzontale la tastiera sullo schermo copre le parole.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the progress lines
        "Practice · Pair ": "Pratica · coppia ",
        " of 2": " di 2",
        "List 1 · Pair ": "Lista 1 · coppia ",
        "List 2 · Pair ": "Lista 2 · coppia ",
        " of 15": " di 15",
        "Practice · Question ": "Pratica · domanda ",
        "First list · Question ": "Prima lista · domanda ",
        "Second list · Question ": "Seconda lista · domanda ",
        " of 10": " di 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "Ora due domande di pratica. Vedi la prima parola di una coppia. Scrivi la seconda parola e conferma con Invio o «Avanti».",
        "Start practice questions": "Inizia le domande di pratica",
        "Second word": "Seconda parola",
        "Correct.": "Corretto.",
        "The word was: ": "La parola era: ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "La pratica è finita. Tra poco inizia la prima lista con 15 coppie di parole.",
        "Start the first list": "Inizia la prima lista",
        "The practice was paused. Continue when you are ready.": "La fase di pratica è in pausa. Continua quando vuoi.",
        "Continue": "Continua",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "La prima lista è finita. Tra poco inizia la seconda lista con 15 coppie di parole. Memorizza anche queste coppie: più avanti ti faremo domande su entrambe le liste.",
        "Start the second list": "Inizia la seconda lista",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "La lista si è interrotta perché la pagina non era in primo piano. Puoi continuare; le tue risposte compariranno solo nel tuo risultato, non nel confronto con il gruppo.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "Ora ti chiediamo della prima lista. Vedi la prima parola di una coppia. Scrivi la seconda parola che la accompagnava nella prima lista e conferma con Invio o «Avanti». Se non ti viene in mente, scegli «Non so». Hai dodici secondi per ogni domanda.",
        "Questions about the first list": "Domande sulla prima lista",
        "Word from the first list": "Parola della prima lista",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "Ora ti chiediamo della seconda lista. Ogni volta scrivi la parola che, nella seconda lista, era in coppia con la parola mostrata.",
        "Questions about the second list": "Domande sulla seconda lista",
        "Word from the second list": "Parola della seconda lista",
        "Next": "Avanti",
        "Don’t know": "Non so",
        "Type a word or choose “Don’t know”.": "Scrivi una parola o scegli «Non so».",
        "Only one word, please.": "Scrivi una sola parola.",
        "At most 40 characters.": "Al massimo 40 caratteri.",
        "Time is up": "Tempo scaduto",
        "This question was interrupted and is not scored.": "Questa domanda è stata interrotta e non viene conteggiata.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "Un’ultima domanda: nella seconda lista c’erano parole che erano già comparse nella prima?",
        "Yes": "Sì",
        "No": "No",
        "Not sure": "Non saprei",
        "Save answer": "Salva la risposta",
        "Continue without answering": "Continua senza rispondere",
        "Done. Thank you!": "Fine, grazie!",
        // "End task" (the platform's EndTaskControl)
        "End task": "Interrompi il compito",
        "End the task now? Your answers will then not be analysed.": "Vuoi interrompere il compito adesso? In questo caso le risposte non vengono analizzate.",
        "Keep going": "Continua",
        "End": "Interrompi",
        "The task will pause after this word pair.": "Il compito si ferma dopo questa coppia di parole.",
        "The task will pause after this question.": "Il compito si ferma dopo questa domanda."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "Il tuo risultato",
        "You skipped the task.": "Hai saltato il compito.",
        "You ended the task early. Your answers were not analysed.": "Hai interrotto il compito prima della fine. Le tue risposte non sono state analizzate.",
        "A study list was interrupted; your answers are not part of the class comparison.": "Una delle liste da memorizzare si è interrotta; le tue risposte non entrano nel confronto con il gruppo.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato, quindi questa partecipazione è una ripetizione. Viene conteggiata a parte e non entra nel risultato del gruppo.",
        "First list asked": "Domande sulla prima lista",
        "Second list asked": "Domande sulla seconda lista",
        "Cue word only in the first list": "Parola indizio solo nella prima lista",
        "Cue word also in the second list": "Parola indizio anche nella seconda lista",
        "Cue word only in the second list": "Parola indizio solo nella seconda lista",
        "Cue word also in the first list": "Parola indizio anche nella prima lista",
        " of ": " su ",
        "Retroactive interference": "Interferenza retroattiva",
        "Proactive interference": "Interferenza proattiva",
        "Answers from the other list": "Risposte dall’altra lista",
        "points": "punti",
        "not available": "non determinabile",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "Ecco com’era costruito il compito: dieci parole indizio comparivano in entrambe le liste, ogni volta con una seconda parola diversa; nel tuo caso, per esempio, prima «",
        "”, then “": "», poi «",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "». Altre dieci parole indizio comparivano solo in una delle due liste. Quando la seconda lista disturba il ricordo della prima si parla di interferenza retroattiva; quando la prima lista disturba il ricordo della seconda, di interferenza proattiva. Un valore positivo significa che con le parole indizio presenti in entrambe le liste hai ricordato meno parole. Con cinque coppie per condizione, ogni singola risposta sposta il tuo valore di 20 punti o più, quindi il tuo valore non dice nulla sulla tua memoria. Poche risposte corrette sono normali dopo aver visto 30 coppie una sola volta.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "Parola indizio",
        "First list": "Prima lista",
        "Second list": "Seconda lista",
        "Asked about": "Domanda su",
        "only in the first list": "solo nella prima lista",
        "in both lists": "in entrambe le liste",
        "only in the second list": "solo nella seconda lista",
        "cue – word": "indizio – parola",
        "cue – word 1": "indizio – parola 1",
        "cue – word 2": "indizio – parola 2",
        "first list": "prima lista",
        "second list": "seconda lista",
        "Example of a cue word in both lists: “": "Esempio di parola indizio presente in entrambe le liste: «",
        "” in the first list, “": "» nella prima lista, «",
        "” in the second.": "» nella seconda.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "Cinque parole indizio per riga; ogni parola indizio è stata chiesta una volta. Interferenza retroattiva: riga 1 meno riga 2. Interferenza proattiva: riga 3 meno riga 4."
    })
} satisfies TaskRuntimeCopyEntry
