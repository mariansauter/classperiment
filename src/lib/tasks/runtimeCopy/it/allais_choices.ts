import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "Due scelte",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "Confronti due volte due offerte di vincita immaginarie. Immagina che una sola delle offerte venga giocata una volta per te. Non c’è una quota di partecipazione e non ci sono perdite; e comunque in questo compito non viene pagato nessun premio. Ogni volta scegli l’offerta che preferiresti avere. Puoi anche dire che sono ugualmente attraenti. La spiegazione e i risultati del gruppo compaiono quando vengono mostrati a tutti.",
        "How to respond": "Come rispondere",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "Prima una breve domanda sulle probabilità di vincita, poi due decisioni. Scegli un’offerta o una delle altre due risposte, poi salva.",
        "Total decisions: 2": "Decisioni totali: 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "Offerta",
        "One question, then two decisions": "Una domanda, poi due decisioni",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "Prima delle decisioni: una domanda",
        "Confirm answer": "Conferma la risposta",
        "Skip the question": "Salta la domanda",
        "Thank you. This run ends here; no decisions will be evaluated.": "Grazie. Il compito finisce qui e non viene valutata nessuna decisione.",
        "Decision 1 of 2": "Decisione 1 di 2",
        "Decision 2 of 2": "Decisione 2 di 2",
        "Offer A": "Offerta A",
        "Offer B": "Offerta B",
        "Offer C": "Offerta C",
        "Offer D": "Offerta D",
        "Skip this decision": "Salta questa decisione",
        "Save decision": "Salva la decisione",
        "Your decisions are saved.": "Le decisioni sono salvate.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "Tutti i valori si riferiscono a una sola estrazione."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "Offerta A",
        "Offer B": "Offerta B",
        "Offer C": "Offerta C",
        "Offer D": "Offerta D",
        "Allais paradox: two lottery choices": "Paradosso di Allais: due scelte tra lotterie",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "Il compito si è fermato alla domanda prima delle decisioni; non è stata registrata nessuna decisione. Segue la spiegazione delle due decisioni.",
        "Your two choices": "Le tue due scelte",
        "Decision between A and B": "Decisione tra A e B",
        "Decision between C and D": "Decisione tra C e D",
        "Both equally attractive": "Entrambe ugualmente attraenti",
        "You skipped this decision": "Hai saltato questa decisione",
        "Your combination": "La tua combinazione",
        "A and C": "A e C",
        "A and D": "A e D",
        "A and both equally attractive (C or D)": "A ed entrambe ugualmente attraenti (C o D)",
        "A and skipped (C or D)": "A e saltata (C o D)",
        "B and C": "B e C",
        "B and D": "B e D",
        "B and both equally attractive (C or D)": "B ed entrambe ugualmente attraenti (C o D)",
        "B and skipped (C or D)": "B e saltata (C o D)",
        "both equally attractive (A or B) and C": "entrambe ugualmente attraenti (A o B) e C",
        "both equally attractive (A or B) and D": "entrambe ugualmente attraenti (A o B) e D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "entrambe ugualmente attraenti (A o B) ed entrambe ugualmente attraenti (C o D)",
        "both equally attractive (A or B) and skipped (C or D)": "entrambe ugualmente attraenti (A o B) e saltata (C o D)",
        "skipped (A or B) and C": "saltata (A o B) e C",
        "skipped (A or B) and D": "saltata (A o B) e D",
        "skipped (A or B) and both equally attractive (C or D)": "saltata (A o B) ed entrambe ugualmente attraenti (C o D)",
        "skipped (A or B) and skipped (C or D)": "saltata (A o B) e saltata (C o D)",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "Qui non c’è una risposta giusta o sbagliata, e due risposte non dicono nulla in generale su quanto una persona sia ragionevole.",
        "Resolution: the same 100 cases": "Spiegazione: gli stessi 100 casi",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "Immagina i 100 casi ugualmente probabili di ogni offerta numerati da 1 a 100. Ogni colonna mostra quanto paga un’offerta in questi casi.",
        "Choice between A and B": "Scelta tra A e B",
        "Choice between C and D": "Scelta tra C e D",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "I casi 1–89 danno 1.000.000 € con A e con B, e 0 € con C e con D.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "I casi 90–99 danno 1.000.000 € con A e con C, e 5.000.000 € con B e con D.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "Il caso 100 dà 1.000.000 € con A e con C, e 0 € con B e con D.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "Così si vede il cambiamento comune: la scelta tra C e D nasce dalla scelta tra A e B portando in entrambe le offerte gli stessi casi 1–89 da 1.000.000 € a 0 €. Nei casi 90–100 A e C sono uguali, e lo stesso vale per B e D.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "Con preferenze strette, lo schema classico A e D, come il cambio inverso B e C, inverte l’ordine di preferenza di fronte allo stesso cambiamento comune; è proprio ciò che l’assioma di indipendenza della teoria dell’utilità attesa esclude.",
        "Show the expected money values": "Mostra i valori monetari attesi",
        "Hide the expected money values": "Nascondi i valori monetari attesi",
        "Expected money values": "Valori monetari attesi",
        "The expected money value weights every amount by its chance and adds the results.": "Il valore monetario atteso pondera ogni importo con la sua probabilità e somma i risultati.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "Per esempio B: 0,89 × 1.000.000 € + 0,10 × 5.000.000 € + 0,01 × 0 € = 1.390.000 €.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "Un valore monetario atteso più alto non fa di un’offerta la scelta giusta che tutti devono fare. La teoria dell’utilità attesa pondera l’utilità degli importi e, con una funzione di utilità curva, preferire 1.000.000 € sicuri può essere coerente con essa.",
        "Cases 1–89": "Casi 1–89",
        "Cases 90–99": "Casi 90–99",
        "Case 100": "Caso 100"
    })
} satisfies TaskRuntimeCopyEntry
