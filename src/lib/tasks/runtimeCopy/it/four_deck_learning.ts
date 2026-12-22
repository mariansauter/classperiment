import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "Quattro mazzi",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "Parti con 2.000 punti. Scegli 100 volte uno dei quattro mazzi. Ogni pescata fa guadagnare punti e può anche farne perdere. Cerca di avere più punti possibile alla fine. A ogni pescata decidi liberamente da quale mazzo pescare.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "I punti sono ipotetici. Un punteggio basso non ha conseguenze. I quattro mazzi restano sempre disponibili e le loro regole non cambiano durante la tua partecipazione.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "Con F, G, H e J scegli i mazzi da 1 a 4, da sinistra a destra; puoi anche toccare un mazzo o selezionarlo con il mouse. Dopo ogni scelta vedi prima il guadagno, poi il risultato completo con il nuovo punteggio.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 pescate di pratica, poi 100 decisioni; circa 8–12 minuti, anche di più se vai al tuo ritmo"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "Decisione ",
        " of 100": " di 100",
        "Score ": "Punteggio ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "Prima due pescate di pratica da un mazzo di pratica a parte. Non vengono conteggiate.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "Nella fase di pratica peschi una carta con F, G, H o J oppure selezionando il mazzo di pratica con il mouse.",
        "In the practice, tap the practice deck.": "Nella fase di pratica, tocca il mazzo di pratica.",
        "Start two practice draws": "Inizia le due pescate di pratica",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "Le decisioni prese finora sono salvate. Il compito riprende da dove l’avevi lasciato.",
        // the practice
        "Practice draw ": "Pescata di pratica ",
        " of 2": " di 2",
        "Practice score ": "Punteggio di pratica ",
        "Practice": "Pratica",
        "Practice deck": "Mazzo di pratica",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "Mazzo ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "Mostrato di nuovo dopo un’interruzione",
        "Gain ": "Guadagno ",
        "Gain": "Guadagno",
        "Extra loss": "Perdita aggiuntiva",
        "Change": "Variazione",
        "New practice score": "Nuovo punteggio di pratica",
        "New score": "Nuovo punteggio",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "Ti serve una pausa? Puoi continuare da qui.",
        // the whole result for screen readers
        ", extra loss ": ", perdita aggiuntiva ",
        ", change ": ", variazione ",
        ", new practice score ": ", nuovo punteggio di pratica ",
        ", new score ": ", nuovo punteggio ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "Ora il compito inizia con 2.000 punti e quattro mazzi nuovi.",
        "The practice deck tells you nothing about the four new decks.": "Il mazzo di pratica non dice nulla sui quattro mazzi nuovi.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "Con F, G, H e J scegli i mazzi da 1 a 4, da sinistra a destra; puoi anche selezionare un mazzo con il mouse.",
        "Tap a deck to choose it.": "Tocca un mazzo per sceglierlo.",
        "Start 100 decisions": "Inizia le 100 decisioni",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Le decisioni prese finora sono state registrate. Il confronto completo dell’apprendimento richiede 100 decisioni.",
        "Done. Thank you.": "Fine, grazie.",
        // the specification's button and the drafted dialog
        "End task": "Interrompi il compito",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "Vuoi interrompere il compito adesso? Le decisioni prese finora restano salvate, ma il confronto completo dell’apprendimento richiede 100 decisioni.",
        "Continue": "Continua",
        "The question to end the task follows after this feedback.": "La domanda per interrompere compare dopo l’esito di questa scelta."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "Quattro mazzi: imparare da guadagni e perdite",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Le decisioni prese finora sono state registrate. Il confronto completo dell’apprendimento richiede 100 decisioni.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato in questa sessione. Questa partecipazione viene contata a parte e non entra nei risultati del gruppo.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "I tuoi quattro mazzi",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "Ogni mazzo seguiva uno di quattro schemi di punti. Posizioni e schemi sono rimasti uguali per tutte le 100 decisioni.",
        "Deck ": "Mazzo ",
        "A: frequent losses, unfavourable": "A: perdite frequenti, sfavorevole",
        "B: rare large loss, unfavourable": "B: perdita grande e rara, sfavorevole",
        "C: frequent small losses, favourable": "C: perdite piccole e frequenti, favorevole",
        "D: rare medium loss, favourable": "D: perdita media e rara, favorevole",
        "Gain per draw ": "Guadagno per pescata ",
        " · extra losses in ten draws ": " · perdite aggiuntive in dieci pescate ",
        " · net per ten draws ": " · saldo ogni dieci pescate ",
        "Your choices: ": "Le tue scelte: ",
        " of ": " di ",
        // the own curve
        "Your choices from C and D per block": "Le tue scelte da C e D per blocco",
        "Your share of choices from C and D per block": "La tua quota di scelte da C e D per blocco",
        "Block ": "Blocco ",
        " from C or D": " da C o D",
        " (incomplete block)": " (blocco incompleto)",
        "Show your incomplete curve": "Mostra la tua curva incompleta",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "Incompleta: solo i blocchi con tutte le 20 decisioni hanno una quota. Questa curva non compare in nessun grafico del gruppo.",
        // the tiles
        "Block 5 minus block 1": "Blocco 5 meno blocco 1",
        "percentage points": "punti percentuali",
        "share of choices from C and D": "quota di scelte da C e D",
        "Net choice score": "Punteggio netto",
        "choices from C and D minus A and B, from −100 to +100": "scelte da C e D meno A e B, da −100 a +100",
        "Final score": "Punteggio finale",
        "game points": "punti di gioco",
        "after ": "dopo ",
        " decisions": " decisioni",
        " decision": " decisione",
        "Extra losses": "Perdite aggiuntive",
        "in ": "in ",
        " draws": " pescate",
        " draw": " pescata",
        "Switches": "Cambi",
        "between consecutive decisions": "tra decisioni consecutive",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "Questi valori descrivono solo questa partecipazione. I singoli guadagni e il totale finale possono risultare favorevoli o sfavorevoli per caso; non sono una diagnosi né un voto.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "Ogni persona aveva i quattro tipi di mazzo in posizioni proprie da 1 a 4 (24 ordini bilanciati); il risultato personale mostra quelle di ciascuno. In ogni serie di dieci pescate da un mazzo, le perdite aggiuntive arrivavano in ordine casuale.",
        "Type": "Tipo",
        "Gain on every draw": "Guadagno a ogni pescata",
        "Extra losses in ten own draws": "Perdite aggiuntive in dieci pescate dal mazzo",
        "Net / ten draws": "Saldo / dieci pescate",
        "Mean net / draw over a full cycle": "Saldo medio / pescata su un ciclo completo",
        "Always A or always B: ": "Sempre A o sempre B: ",
        " points after 100 draws; always C or always D: ": " punti dopo 100 pescate; sempre C o sempre D: ",
        " points (start: ": " punti (partenza: "
    })
} satisfies TaskRuntimeCopyEntry
