import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "Sconto temporale",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "Immagina di poter scegliere tra 500 € subito e 1000 € dopo un certo periodo di attesa. In questo esperimento mentale entrambi i pagamenti sono sicuri e non ci sono commissioni. Le somme non vengono pagate davvero.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "Per cinque volte di seguito scegli l’opzione che preferiresti. L’attesa cambia in base alle tue risposte. Non ci sono risposte giuste o sbagliate.",
        "How to respond": "Come rispondere",
        "Choose a card, then confirm": "Scegli un riquadro, poi conferma",
        "Total decisions: 5": "Decisioni totali: 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "Prima di iniziare: le somme verranno pagate davvero?",
        "Yes": "Sì",
        "No": "No",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "No. Le somme sono ipotetiche: non viene pagato nulla. Decidi come se i pagamenti fossero reali.",
        "What would you prefer?": "Che cosa preferiresti?",
        "€500 now": "500 € subito",
        "€1,000 in": "1000 € tra",
        "Confirm choice": "Conferma la scelta",
        "Your five decisions are complete.": "Hai completato le cinque decisioni.",
        "€500 now or €1,000 later?": "500 € subito o 1000 € più tardi?",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "ora", "hours": "ore",
        "day": "giorno", "days": "giorni",
        "week": "settimana", "weeks": "settimane",
        "month": "mese", "months": "mesi",
        "year": "anno", "years": "anni"
    }, {
        "Decision ": "Decisione ",
        " of 5": " di 5"
    }),
    summary: section({
        "Equivalence delay": "Attesa equivalente",
        "€1,000 later is worth about as much as €500 now": "1000 € più tardi valgono circa quanto 500 € subito",
        "Lower limit of the scale": "Limite inferiore della scala",
        "Upper limit of the scale": "Limite superiore della scala",
        "Later chosen": "Scelte «più tardi»",
        "of 5": "su 5",
        "decisions for €1,000 later": "decisioni per 1000 € più tardi",
        "Discount Rate": "Tasso di sconto",
        "/day": "/giorno",
        "k per day, hyperbolic model V = A / (1 + kD)": "k al giorno, modello iperbolico V = A / (1 + kD)",
        "hour": "ora", "hours": "ore",
        "day": "giorno", "days": "giorni",
        "week": "settimana", "weeks": "settimane",
        "month": "mese", "months": "mesi",
        "year": "anno", "years": "anni"
    })
} satisfies TaskRuntimeCopyEntry
