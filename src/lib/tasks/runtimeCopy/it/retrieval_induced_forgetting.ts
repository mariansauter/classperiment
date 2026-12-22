import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "Categorie ed esempi",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Vedrai coppie formate da una categoria e un esempio, come METEO – Grandine. Memorizza bene le coppie. Poi ti chiediamo alcuni degli esempi: vedi la categoria e l’inizio della parola e scrivi la parola intera. Dopo un breve compito con le cifre arrivano altre domande sulle coppie. Non prendere appunti e tieni questa pagina in primo piano.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "Avanti",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "Categorie ed esempi",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Vedrai coppie formate da una categoria e un esempio, come METEO – Grandine. Memorizza bene le coppie. Poi ti chiediamo alcuni degli esempi: vedi la categoria e l’inizio della parola e scrivi la parola intera. Dopo un breve compito con le cifre arrivano altre domande sulle coppie. Non prendere appunti e tieni questa pagina in primo piano.",
        "Try the procedure": "Inizia la pratica",
        "Skip task": "Salta il compito",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "La fase di pratica è in pausa. Continua quando vuoi.",
        "Continue": "Continua",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "Ora due domande di esempio. Scrivi la parola intera e premi Invio o «Avanti».",
        "Start the sample questions": "Inizia le domande di esempio",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "Ora vedrai 24 coppie di categoria ed esempio, ognuna per 3 secondi. Memorizza più coppie che puoi. Non prendere appunti.",
        "Start the pairs": "Mostra le coppie",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "La pagina era in secondo piano, quindi la presentazione delle coppie si è interrotta. Queste risposte non entrano nel confronto con il gruppo; puoi comunque finire il compito.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "Ora alcune domande sulle coppie. Vedi la categoria e le prime due lettere di una parola delle coppie. Scrivi la parola intera e premi Invio o «Avanti». Se non ti viene in mente niente, premi semplicemente «Avanti». Hai al massimo 7 secondi per ogni domanda.",
        "Start the questions": "Inizia le domande",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "La pagina era in secondo piano, quindi le domande si sono interrotte. Queste risposte non entrano nel confronto con il gruppo; puoi comunque finire il compito.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "Un breve compito con le cifre: per ogni cifra decidi se è pari o dispari. Tasto F o «pari», tasto J o «dispari». Ogni cifra resta sullo schermo per 3 secondi.",
        "Start the digits": "Inizia con le cifre",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "Per finire: vedi una categoria e la prima lettera di una parola delle coppie. Scrivi la parola intera. Questa volta non vedi se la risposta è corretta. Hai al massimo 8 secondi per ogni domanda.",
        "Start the final questions": "Inizia le domande finali",
        "The page was in the background. This question does not count. The next question follows.": "La pagina era in secondo piano. Questa domanda non conta. Si passa alla domanda successiva.",
        "Done. Your answers are saved.": "Fatto. Le tue risposte sono state salvate.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "Pratica · coppia ",
        " of 2": " di 2",
        "Pair ": "Coppia ",
        " of 24": " di 24",
        "Practice · Question ": "Pratica · domanda ",
        "Question ": "Domanda ",
        " of 18": " di 18",
        "Digit ": "Cifra ",
        " of 10": " di 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "Corretto.",
        "The word was: ": "La parola era: ",
        "word begins with": "la parola inizia con",
        "Please type one word only.": "Scrivi una sola parola.",
        "At most 40 characters.": "Al massimo 40 caratteri.",
        "Nothing comes to mind? Just press “Next”.": "Non ti viene in mente niente? Premi semplicemente «Avanti».",
        // the digits
        "Even or odd?": "Pari o dispari?",
        "even": "pari",
        "odd": "dispari",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "Interrompi il compito",
        "End the task now? Your answers so far will then not be analysed.": "Vuoi interrompere il compito adesso? In questo caso le risposte date finora non vengono analizzate.",
        "Continue task": "Continua il compito",
        "The task stops after the current pair, question or digit.": "Il compito si ferma dopo la coppia, la domanda o la cifra in corso."
    }),
    summary: section({
        "You skipped the task.": "Hai saltato il compito.",
        "You ended the task early. No result was computed.": "Hai interrotto il compito prima della fine. Non è stato calcolato alcun risultato.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "Parole esercitate (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "Parole di confronto per Rp+ (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "Parole non esercitate di categorie esercitate (Rp−)",
        "Comparison words for Rp− (Nrp−)": "Parole di confronto per Rp− (Nrp−)",
        " of ": " su ",
        "Your difference Nrp− minus Rp−: ": "La tua differenza Nrp− meno Rp−: ",
        "Your practice benefit Rp+ minus Nrp+: ": "Il tuo vantaggio dall’esercizio Rp+ meno Nrp+: ",
        "cannot be determined": "non determinabile",
        " points": " punti",
        "In the first questions you practised words from: ": "Nelle prime domande hai esercitato parole di queste categorie: ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "Con sei parole per condizione, una sola parola sposta il tuo valore di circa 17 punti. Il tuo valore personale è quindi molto incerto; dice qualcosa solo la media del gruppo.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "Le tue risposte non sono nel confronto con il gruppo perché su questo dispositivo il compito era già stato avviato.",
        "Your run is not in the class comparison because the first questions were interrupted.": "Le tue risposte non sono nel confronto con il gruppo perché le prime domande sono state interrotte.",
        "Your run is not in the class comparison because the pairs were interrupted.": "Le tue risposte non sono nel confronto con il gruppo perché la presentazione delle coppie è stata interrotta.",
        "Your run is not in the class comparison because the first questions have no answer.": "Le tue risposte non sono nel confronto con il gruppo perché le prime domande sono rimaste senza risposta.",
        "Your run is not in the class comparison because the final questions have no answer.": "Le tue risposte non sono nel confronto con il gruppo perché le domande finali sono rimaste senza risposta.",
        "Your run is not in the class comparison because too few questions were valid.": "Le tue risposte non sono nel confronto con il gruppo perché le domande valide erano troppo poche.",
        "Your run is not in the class comparison because it used an earlier word list.": "Le tue risposte non sono nel confronto con il gruppo perché usavano una versione precedente della lista di parole.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "Le categorie da esercitare ti sono state assegnate a caso. Il server ha distribuito quattro versioni a turno, così nel gruppo ogni categoria e ogni parola è stata esercitata più o meno lo stesso numero di volte. Si voleva vedere come l’esercizio su alcune parole influisce sulle altre parole della stessa categoria.",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "Le categorie da esercitare ti sono state assegnate a caso. Su un gran numero di persone, ogni categoria e ogni parola viene esercitata lo stesso numero di volte. Si voleva vedere come l’esercizio su alcune parole influisce sulle altre parole della stessa categoria.",
        // the projector's panel (rendered with this section)
        "German word material": "Materiale verbale in tedesco",
        "English word material": "Materiale verbale in inglese",
        "Half": "Metà",
        "Category": "Categoria",
        "Set 1": "Serie 1",
        "Set 2": "Serie 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "Il server ha assegnato a ogni persona quale metà e quale serie esercitare (versioni A1, A2, B1, B2)."
    })
} satisfies TaskRuntimeCopyEntry
