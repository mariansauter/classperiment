import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "Scelte ripetute a coppie",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "Prima c’è una domanda sulle probabilità di vincita. Poi scegli una delle due offerte, «Entrambe ugualmente attraenti» o «Salta questa decisione», e confermi con «Salva la decisione». Non c’è limite di tempo, dopo una decisione non compare nessuna soluzione e non puoi tornare a una decisione precedente. Tra le quattro sezioni puoi fare una breve pausa.",
        "One question, then 40 decisions in four sections of ten": "Una domanda, poi 40 decisioni in quattro sezioni da dieci",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "Confronti più volte due offerte immaginarie. Ogni offerta può pagare una volta un importo di denaro, altrimenti 0 €. Non viene pagato denaro. A ogni confronto decidi di nuovo quale offerta preferiresti avere, oppure scegli «entrambe ugualmente attraenti». Le offerte possono ripresentarsi. I risultati compaiono quando vengono mostrati a tutti."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "Due offerte per ogni confronto",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "Prima delle decisioni: una domanda",
        "Save answer": "Salva la risposta",
        "Skip this question": "Salta questa domanda",
        // the specification's answers and button
        "Both equally attractive": "Entrambe ugualmente attraenti",
        "Skip this decision": "Salta questa decisione",
        "Save decision": "Salva la decisione",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "Decisione ",
        " of 40": " di 40",
        "Section ": "Sezione ",
        " of 4": " di 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " di 4 completata. Puoi fare una breve pausa. Continua quando vuoi.",
        "Continue": "Continua",
        "Your decisions are saved.": "Le decisioni sono salvate.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "Grazie. Il compito finisce qui e non viene valutata nessuna decisione."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "Intransitività: scelte ripetute a coppie (da Tversky, 1969)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato. Questa partecipazione viene contata a parte e non entra nei risultati del gruppo.",
        "The question about chances was not solved in this run, so it ended without decisions.": "In questa partecipazione la domanda sulle probabilità di vincita non è stata risolta, quindi il compito è finito senza decisioni.",
        "Decisions": "Decisioni",
        "of 40 · equally attractive: ": "su 40 · ugualmente attraenti: ",
        " · skipped: ": " · saltate: ",
        " · equally attractive: ": " · ugualmente attraenti: ",
        "Pair directions": "Direzioni delle coppie",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "su 10 coppie con almeno 3 risposte su 4 per la stessa offerta",
        "Checked triads": "Triadi verificate",
        "of 10, all three directions determined": "su 10, con tutte e tre le direzioni determinate",
        "Observed cycles": "Cicli osservati",
        "in ": "in ",
        " checked triads": " triadi verificate",
        " checked triad": " triade verificata",
        // no checked triad: no statement about cycles
        "no triad checked": "nessuna triade verificata",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "In questa partecipazione non è stato possibile verificare nessuna triade: nessuna triade ha tre direzioni di coppia determinate. Perciò questa partecipazione non permette conclusioni sui cicli.",
        "Directed cycles in your answers:": "Cicli orientati nelle tue risposte:",
        // "L1 over L2": the terms' "A vor B"
        " over ": " preferita a ",
        "No directed cycle in the checked triads of this run.": "Nessun ciclo orientato nelle triadi verificate di questa partecipazione.",
        "Your answers per pair": "Le tue risposte per coppia",
        "Pair": "Coppia",
        "Your four answers": "Le tue quattro risposte",
        "Direction": "Direzione",
        "undetermined": "indeterminata",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "Direzione della coppia",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "Una coppia ha una direzione quando almeno tre delle tue quattro risposte hanno scelto la stessa offerta. Altrimenti resta indeterminata; quattro risposte non dimostrano una preferenza stabile.",
        "Triad": "Triade",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "Tre delle cinque offerte con le loro tre coppie. Una triade viene verificata solo se tutte e tre le coppie hanno una direzione.",
        "Directed cycle": "Ciclo orientato",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "Le tre direzioni di una triade formano un ciclo chiuso: A preferita a B, B preferita a C e C preferita ad A. Anche oscillazioni casuali e indifferenza possono produrre uno schema del genere.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "Questi schemi descrivono solo questa partecipazione; non sono un punteggio né una diagnosi.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "Decisioni ripetute possono produrre cicli orientati. Anche oscillazioni casuali, indifferenza e compromessi che cambiano possono produrre schemi simili. Questo breve compito mostra schemi di scelta descrittivi; non dimostra un’intransitività stabile in nessuna persona."
    })
} satisfies TaskRuntimeCopyEntry
