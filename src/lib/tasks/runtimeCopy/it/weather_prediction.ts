import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "Prevedere il tempo dagli indizi",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "Su ogni schermata vedi alcune carte. Prevedi se seguirà sole o pioggia. I legami li impari dal tempo che compare dopo ogni risposta. Le stesse carte possono portare a un tempo diverso. Cerca quindi la previsione più probabile sul lungo periodo. Non prendere appunti.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "F indica la risposta a sinistra, J quella a destra. Puoi anche toccare una risposta. Rispondi anche quando hai dubbi.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 prove di pratica, poi 112 previsioni in 4 blocchi, con una pausa dopo ciascuno dei primi tre"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "Sole",
        "Rain": "Pioggia",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "Prima quattro prove di pratica con una carta a stella, che non contano.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "F indica la risposta a sinistra, J quella a destra. Puoi anche toccare o fare clic su una risposta.",
        "Tap the answer Sun or Rain.": "Tocca la risposta «Sole» o «Pioggia».",
        // the specification's buttons
        "Start 4 practice trials": "Inizia le 4 prove di pratica",
        "Start 112 predictions": "Inizia le 112 previsioni",
        "Continue": "Continua",
        "End task": "Interrompi il compito",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "Prova di pratica ",
        " of 4": " di 4",
        "Prediction ": "Previsione ",
        " of 112": " di 112",
        // the specification's feedback
        "Today: Sun": "Oggi: sole",
        "Today: Rain": "Oggi: pioggia",
        "Your prediction was right": "La tua previsione era giusta",
        "It turned out differently today": "Oggi è andata diversamente",
        "No prediction made": "Nessuna previsione",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "La fase di pratica è finita. Ora seguono 112 previsioni con altre quattro carte.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "Dopo ogni previsione vedi il tempo di quel giorno. Dopo 28, 56 e 84 previsioni c’è una pausa.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "Pausa. Quando vuoi, prosegui con «Continua».",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "La fase di pratica è in pausa perché la pagina era in secondo piano o un’altra finestra era in primo piano. Questa prova di pratica viene mostrata di nuovo.",
        "Run interrupted": "Compito interrotto",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "La pagina era in secondo piano, un’altra finestra era in primo piano oppure la dimensione della finestra o lo zoom sono cambiati durante una previsione. Per questo la partecipazione finisce qui e non entra nel risultato del gruppo.",
        "The run will remain incomplete and will give no learning curve. End the task?": "La partecipazione resterà incompleta e non darà una curva di apprendimento. Vuoi interrompere il compito?",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "Apprendimento probabilistico di categorie: previsione del tempo",
        "You ended the task early. This run gives no learning curve.": "Hai interrotto il compito prima della fine. Questa partecipazione non dà una curva di apprendimento.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "La partecipazione è stata interrotta: la pagina era in secondo piano, un’altra finestra era in primo piano oppure la dimensione della finestra o lo zoom sono cambiati durante una previsione. Non entra nel risultato del gruppo; i tuoi valori si riferiscono solo a questa partecipazione.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato, quindi l’apprendimento si è ripetuto. Questa partecipazione viene contata a parte e non entra nei risultati del gruppo.",
        // the specification's figure title
        "Choice of the more frequent category": "Scelta della categoria più frequente",
        "Your choices of the more frequent category per block": "Le tue scelte della categoria più frequente per blocco",
        "Block ": "Blocco ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        " of ": " su ",
        "no value": "nessun valore",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "Curva di apprendimento non ancora completa: in ogni blocco servono almeno 18 prove con risposta, escluse le combinazioni 50/50.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "Si contano le dodici combinazioni con una categoria più frequente: una previsione è coerente se indica la categoria più frequente per quelle carte, qualunque fosse il tempo quel giorno.",
        "Block 4 minus block 1": "Blocco 4 meno blocco 1",
        "points": "punti",
        "choice of the more frequent category": "scelta della categoria più frequente",
        "Hits on the actual weather": "Previsioni giuste sul tempo reale",
        " answered predictions": " previsioni date",
        "only for a complete run with at least 84 answered predictions": "solo con una partecipazione completa e almeno 84 previsioni date",
        "No prediction in time": "Nessuna previsione in tempo",
        "of ": "su ",
        " predictions shown": " previsioni mostrate",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "Chi sceglie sempre la categoria più frequente (e nelle due combinazioni 50/50 dà sempre la stessa risposta) indovina, con qualsiasi sequenza preparata, esattamente 76 giorni su 112, cioè il ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": "%: una buona previsione può comunque sbagliare in un singolo giorno.",
        "On the two 50/50 combinations (16 predictions): Sun ": "Nelle due combinazioni 50/50 (16 previsioni): sole ",
        ", Rain ": ", pioggia ",
        ", no prediction ": ", nessuna previsione ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "Questi valori descrivono solo questa partecipazione. Non sono una diagnosi né un voto e non misurano la capacità di memoria.",
        // the specification's button and the table
        "View the probability table": "Mostra la tabella delle probabilità",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "Ogni combinazione è comparsa 8 volte. La tabella mostra quante volte è stata seguita dal sole, quale tempo era più frequente e come hai previsto tu. Le carte sono negli stessi punti in cui erano sul tuo schermo.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "Ogni combinazione era programmata 8 volte. La tabella mostra quante volte era programmato il sole, quale tempo era più frequente e quali previsioni hai dato tu prima dell’interruzione. Le carte sono negli stessi punti in cui erano sul tuo schermo.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "cerchio",
        "triangle": "triangolo",
        "square": "quadrato",
        "plus": "segno più",
        "Your symbols for cues 1 to 4:": "I tuoi simboli per gli indizi da 1 a 4:",
        "Cards": "Carte",
        "Sun of 8": "Sole su 8",
        "More frequent": "Più frequente",
        "Your predictions": "Le tue previsioni",
        "Sun": "Sole",
        "Rain": "Pioggia",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "Per questa combinazione i due tipi di tempo sono ugualmente frequenti.",
        "Sun ": "Sole ",
        " · Rain ": " · Pioggia ",
        " · none ": " · nessuna ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "Ogni persona aveva i propri simboli per gli indizi da 1 a 4 (24 assegnazioni bilanciate); il risultato personale mostra i suoi. Ogni combinazione è comparsa 8 volte; 56 giorni erano di sole e 56 di pioggia.",
        "Cues present": "Indizi presenti",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "Indizio ",
        "Cues ": "Indizi ",
        "P(sun)": "P(sole)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "Gli indizi 1 e 2 indicano pioggia, gli indizi 3 e 4 sole, 1 e 4 più fortemente. I pesi −2, −1, +1 e +2 sono serviti solo a costruire la tabella: P(sole) = (4 + somma dei pesi) / 8."
    })
} satisfies TaskRuntimeCopyEntry
