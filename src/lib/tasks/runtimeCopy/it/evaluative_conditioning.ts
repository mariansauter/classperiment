import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "Nomi e impressioni",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Prima valuti alcuni nomi inventati. Poi compaiono nomi insieme a parole. Guarda con attenzione gli abbinamenti. Alla fine valuti di nuovo i nomi in base alla tua impressione personale. In queste valutazioni non ci sono risposte giuste o sbagliate.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "Rispondi con uno dei sette pulsanti, da −3 (molto spiacevole) a +3 (molto piacevole), toccando o facendo clic; con la tastiera usa i tasti freccia e Invio. Per ogni nome hai al massimo 6 secondi.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Tieni questa pagina in primo piano mentre compaiono nomi e parole: se la pagina viene nascosta o un’altra finestra passa in primo piano, il compito si interrompe. Durante la lezione, la spiegazione e i risultati compaiono quando vengono mostrati a tutto il gruppo.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "1 valutazione di esempio, 6 nomi, 48 abbinamenti in due metà, di nuovo i 6 nomi, 12 parole, 6 brevi domande"
    }),
    runner: section({
        "Names and Impressions": "Nomi e impressioni",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Prima valuti alcuni nomi inventati. Poi compaiono nomi insieme a parole. Guarda con attenzione gli abbinamenti. Alla fine valuti di nuovo i nomi in base alla tua impressione personale. In queste valutazioni non ci sono risposte giuste o sbagliate.",
        // the specification's buttons
        "Start rating": "Inizia a valutare",
        "Start pairings": "Inizia gli abbinamenti",
        "Continue": "Continua",
        "Skip task": "Salta il compito",
        "Pairings: part ": "Abbinamenti: parte ",
        " of 2": " di 2",
        "Name ": "Nome ",
        " of 6": " di 6",
        "Word ": "Parola ",
        " of 12": " di 12",
        "Question ": "Domanda ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "Quanto ti sembra piacevole questo nome?",
        "very unpleasant": "molto spiacevole",
        "neutral": "neutrale",
        "very pleasant": "molto piacevole",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "Quanto ti sembra piacevole questa parola?",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "Quali parole sono comparse più spesso con questo nome?",
        "pleasant words": "parole piacevoli",
        "unpleasant words": "parole spiacevoli",
        "neutral words": "parole neutre",
        "don't know": "non so",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "Nessuna valutazione registrata",
        "No answer recorded": "Nessuna risposta registrata",
        // the practice rating
        "Practice rating: this name does not appear again.": "Valutazione di esempio: questo nome non comparirà più.",
        "With the keyboard: arrow keys, then Enter.": "Con la tastiera: tasti freccia, poi Invio.",
        "Recorded: ": "Valore registrato: ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "Anche nelle valutazioni successive conta la tua prima scelta, come qui; per ogni nome hai al massimo 6 secondi.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "Tra poco compaiono nomi insieme a parole. Guarda con attenzione gli abbinamenti.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "Tieni questa pagina in primo piano mentre scorrono gli abbinamenti (circa un minuto per metà); altrimenti il compito si interrompe.",
        "Short break. When you are ready, press “Continue”.": "Breve pausa. Quando vuoi, prosegui con «Continua».",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "Quanto ti sembrano piacevoli i nomi adesso? Valuta ogni nome in base alla tua impressione attuale.",
        "To finish, you rate single words on the same scale.": "Per finire, valuti singole parole sulla stessa scala.",
        "Last, a few short questions about the pairings.": "Infine, alcune brevi domande sugli abbinamenti.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "Il compito è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano.",
        "This rating will be shown again.": "Questa valutazione viene mostrata di nuovo.",
        "This question will be shown again.": "Questa domanda viene mostrata di nuovo.",
        "This rating is not counted.": "Questa valutazione non viene conteggiata.",
        "This question is not counted.": "Questa domanda non viene conteggiata.",
        "Continue when you are ready.": "Continua quando vuoi.",
        // an interrupted pairing phase
        "Round interrupted": "Compito interrotto",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "Durante gli abbinamenti la pagina è stata nascosta, un’altra finestra è passata in primo piano o la visualizzazione è cambiata. Questa partecipazione viene salvata come interrotta e non entra nel risultato del gruppo; gli abbinamenti non vengono mostrati di nuovo.",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "Condizionamento valutativo: nomi e abbinamenti con parole",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "Compito interrotto: durante gli abbinamenti la pagina è stata nascosta, un’altra finestra è passata in primo piano o la visualizzazione è cambiata. Questa partecipazione non viene analizzata e non entra nel risultato del gruppo.",
        "You skipped the task.": "Hai saltato il compito.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato, quindi questa partecipazione è una ripetizione. Viene conteggiata a parte e non entra nel risultato del gruppo.",
        "Your difference: pleasantly − unpleasantly paired names": "La tua differenza: nomi con parole piacevoli − nomi con parole spiacevoli",
        "scale points": "punti della scala",
        "change after minus before, mean of the two names in each group": "variazione dopo meno prima, media dei due nomi di ogni condizione",
        "Names paired with pleasant words": "Nomi abbinati a parole piacevoli",
        "Names paired with unpleasant words": "Nomi abbinati a parole spiacevoli",
        "Names paired with neutral words": "Nomi abbinati a parole neutre",
        "mean change": "variazione media",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "Per il confronto prima-dopo mancano valutazioni degli stessi nomi.",
        "Your names": "I tuoi nomi",
        "Name": "Nome",
        "Paired with": "Abbinato a",
        "Before": "Prima",
        "After": "Dopo",
        "Change": "Variazione",
        "pleasant words": "parole piacevoli",
        "unpleasant words": "parole spiacevoli",
        "neutral words": "parole neutre",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "Valutazioni da −3 (molto spiacevole) a +3 (molto piacevole); — nessuna valutazione valida.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "Le tue valutazioni dei nomi",
        "The pairings did not run for every name, so the names are shown without word groups.": "Gli abbinamenti non sono stati mostrati per tutti i nomi, quindi i nomi compaiono senza gruppo di parole.",
        "Rating": "Valutazione",
        "Your word ratings": "Le tue valutazioni delle parole",
        "Pleasant words": "Parole piacevoli",
        "Unpleasant words": "Parole spiacevoli",
        "Neutral words": "Parole neutre",
        "The mean of the four words of a group, with at least three of them rated.": "La media delle quattro parole di un gruppo, se ne sono state valutate almeno tre.",
        "Which words appeared most often with each name?": "Quali parole sono comparse più spesso con ciascun nome?",
        "Your answer": "La tua risposta",
        "pleasant": "piacevoli",
        "unpleasant": "spiacevoli",
        "neutral": "neutre",
        "don't know": "non so",
        "no answer in time": "nessuna risposta in tempo",
        "not counted (interruption)": "non conteggiata (interruzione)",
        "No rating in time: ": "Nessuna valutazione in tempo: ",
        " of 12 names, ": " su 12 nomi, ",
        " of 12 words; questions without an answer in time: ": " su 12 parole; domande senza risposta in tempo: ",
        " of 6.": " su 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "Una differenza positiva significa che, nelle tue valutazioni, i nomi abbinati a parole piacevoli sono saliti più dei nomi abbinati a parole spiacevoli. Con due nomi per condizione, una singola partecipazione varia molto; il risultato del gruppo dice di più. Questo breve compito non permette di giudicare le singole persone."
    })
} satisfies TaskRuntimeCopyEntry
