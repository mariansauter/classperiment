import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "Un oggetto e il suo prezzo"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Disegno: un quaderno A5 grigio scuro in verticale, con il dorso più scuro a sinistra e il bordo delle pagine grigio chiaro a destra",
        "Amount in euros": "Importo in euro",
        "Or choose an alternative answer:": "Oppure scegli una risposta alternativa:",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "Inserisci un importo da 0 a 1000 € o scegli la risposta alternativa adatta.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "Inserisci un numero con al massimo due decimali e senza separatore delle migliaia.",
        "After you press “Continue”, the answer can no longer be changed.": "Dopo «Continua» non puoi più cambiare la risposta.",
        "Your role": "Il tuo ruolo",
        "Thank you. This run ends here; no price is recorded.": "Grazie. Il compito finisce qui; nessun prezzo viene registrato.",
        "The object and your role": "L’oggetto e il tuo ruolo",
        "A question about your role": "Una domanda sul tuo ruolo",
        "Your price": "Il tuo prezzo",
        "One last question": "Un’ultima domanda",
        "Continue": "Continua",
        "Thank you. Your answers are saved.": "Grazie. Le risposte sono state salvate."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Disegno: un quaderno A5 grigio scuro in verticale, con il dorso più scuro a sinistra e il bordo delle pagine grigio chiaro a destra",
        "Endowment effect: hypothetical valuations": "Effetto dotazione: valutazioni ipotetiche",
        "“My amount is above 1000 €”": "«Il mio importo è superiore a 1000 €»",
        "“I would not give it up for any amount of money”": "«Non lo cederei per nessuna cifra»",
        "“I do not want to give an amount”": "«Non voglio indicare un importo»",
        "“I would not buy it” (a highest buying price of 0 €)": "«Non lo comprerei» (prezzo massimo di acquisto pari a 0 €)",
        "Your imagined role": "Il ruolo che hai immaginato",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "Ruolo di chi vende: il prezzo più basso a cui cederesti il quaderno (WTA, disponibilità ad accettare)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "Ruolo di chi compra: il prezzo più alto che pagheresti per il quaderno (WTP, disponibilità a pagare)",
        "Was it clear to you that the situation was only imagined?": "Ti era chiaro che la situazione era solo immaginaria?",
        "not asked": "non chiesto",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato svolto. Questa partecipazione viene contata a parte e non entra nei risultati del gruppo.",
        "The object": "L’oggetto",
        "You answered in the imagined selling role: ": "Hai risposto nel ruolo immaginario di chi vende: ",
        "You answered in the imagined buying role: ": "Hai risposto nel ruolo immaginario di chi compra: ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". Da questo dato non si possono ricavare né il tuo effetto dotazione personale né una misura della tua avversione alla perdita.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Il ruolo che hai immaginato era quello di chi vende. Per due volte la risposta alla domanda sul ruolo non corrispondeva al ruolo, quindi questa partecipazione non contiene un prezzo. Da questo non si possono ricavare né il tuo effetto dotazione personale né una misura della tua avversione alla perdita.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Il ruolo che hai immaginato era quello di chi compra. Per due volte la risposta alla domanda sul ruolo non corrispondeva al ruolo, quindi questa partecipazione non contiene un prezzo. Da questo non si possono ricavare né il tuo effetto dotazione personale né una misura della tua avversione alla perdita."
    })
} satisfies TaskRuntimeCopyEntry
