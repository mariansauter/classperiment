import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "Dyskontowanie odroczonych nagród",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "Wyobraź sobie, że możesz wybrać między 500 € teraz a 1000 € po pewnym czasie. W tym eksperymencie myślowym obie wypłaty są pewne i nie ma żadnych opłat. Pieniądze nie zostaną naprawdę wypłacone.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "Pięć razy z rzędu wybierz opcję, którą wolisz. Czas oczekiwania zmienia się w zależności od twoich odpowiedzi. Nie ma dobrych ani złych odpowiedzi.",
        "How to respond": "Jak odpowiadać",
        "Choose a card, then confirm": "Wybierz kartę, a potem potwierdź",
        "Total decisions: 5": "Liczba decyzji: 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "Zanim zaczniesz: czy te pieniądze zostaną naprawdę wypłacone?",
        "Yes": "Tak",
        "No": "Nie",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "Nie. Kwoty są hipotetyczne: nic nie zostanie wypłacone. Decyduj tak, jakby wypłaty były prawdziwe.",
        "What would you prefer?": "Co wolisz?",
        "€500 now": "500 € teraz",
        "€1,000 in": "1000 € po upływie",
        "Confirm choice": "Potwierdź wybór",
        "Your five decisions are complete.": "To już wszystkie pięć decyzji.",
        "€500 now or €1,000 later?": "500 € teraz czy 1000 € później?",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "godziny", "hours": "godzin",
        "day": "dnia", "days": "dni",
        "week": "tygodnia", "weeks": "tygodni",
        "month": "miesiąca", "months": "miesięcy",
        "year": "roku", "years": "lat"
    }, {
        "Decision ": "Decyzja ",
        " of 5": " z 5"
    }),
    summary: section({
        "Equivalence delay": "Równoważne po upływie",
        "€1,000 later is worth about as much as €500 now": "1000 € później jest warte mniej więcej tyle, ile 500 € teraz",
        "Lower limit of the scale": "Dolna granica skali",
        "Upper limit of the scale": "Górna granica skali",
        "Later chosen": "Wybór „później”",
        "of 5": "z 5",
        "decisions for €1,000 later": "decyzje: 1000 € później",
        "Discount Rate": "Stopa dyskontowa",
        "/day": "/dzień",
        "k per day, hyperbolic model V = A / (1 + kD)": "k na dzień, model hiperboliczny V = A / (1 + kD)",
        "hour": "godziny", "hours": "godzin",
        "day": "dnia", "days": "dni",
        "week": "tygodnia", "weeks": "tygodni",
        "month": "miesiąca", "months": "miesięcy",
        "year": "roku", "years": "lat"
    })
} satisfies TaskRuntimeCopyEntry
