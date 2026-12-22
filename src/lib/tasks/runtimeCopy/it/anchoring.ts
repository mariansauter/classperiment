import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "Quattro domande di stima",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "Rispondi a quattro domande di cultura generale. Per ogni domanda confronti prima un numero dato con il valore che pensi sia giusto. Poi inserisci la tua stima. Arrotonda al numero intero.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "Fai le stime senza cercare nulla, senza calcolatrice e senza parlare con altre persone. Non c’è un limite di tempo. Puoi saltare qualsiasi domanda. I numeri dati e lo scopo del compito vengono spiegati dopo la presentazione dei risultati.",
        "How to respond": "Come rispondere",
        "Compare, then type your estimate": "Confronta, poi scrivi la tua stima",
        "Total questions: 4": "Domande totali: 4"
    }),
    runner: section({
        "Question 1 of 4": "Domanda 1 di 4",
        "Smaller or larger than a given number?": "Minore o maggiore di un numero dato?",
        "Then your own estimate as a whole number": "Poi la tua stima, come numero intero",
        "Continue to the estimate": "Vai alla stima",
        "Skip the comparison": "Salta il confronto",
        "Confirm estimate": "Conferma la stima",
        "Skip this estimate": "Salta questa stima",
        "Your answers are saved.": "Le tue risposte sono state salvate.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "Solo numeri interi; puoi saltare la stima.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "Inserisci un numero intero da 1 a 999999999 senza punti delle migliaia, oppure salta la stima."
    }, {
        "Question ": "Domanda ",
        " of 4 · Comparison": " di 4 · Confronto",
        " of 4 · Estimate": " di 4 · Stima"
    }),
    summary: section({
        "Anchoring": "Effetto ancoraggio",
        "Your four estimates": "Le tue quattro stime",
        "Your estimate": "La tua stima",
        "skipped / not answered": "saltata / senza risposta",
        "Number you compared with": "Numero di confronto",
        "Reference value": "Valore di riferimento",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "I valori di riferimento servono solo come orientamento. L’accuratezza delle stime e l’effetto ancoraggio sono due questioni diverse."
    })
} satisfies TaskRuntimeCopyEntry
