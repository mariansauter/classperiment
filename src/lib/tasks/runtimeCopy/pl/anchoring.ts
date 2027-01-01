import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "Cztery pytania o oszacowanie",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "Odpowiadasz na cztery pytania o fakty. Przy każdym najpierw porównujesz podaną liczbę z wartością, której się spodziewasz. Potem wpisujesz własne oszacowanie. Zaokrąglaj do liczb całkowitych.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "Szacuj bez szukania odpowiedzi, bez kalkulatora i bez rozmowy z innymi. Nie ma limitu czasu. Każde pytanie możesz pominąć. Skąd się wzięły podane liczby i jaki jest cel zadania, dowiesz się po wspólnym pokazaniu wyników.",
        "How to respond": "Jak odpowiadać",
        "Compare, then type your estimate": "Porównaj, a potem wpisz oszacowanie",
        "Total questions: 4": "Liczba pytań: 4"
    }),
    runner: section({
        "Question 1 of 4": "Pytanie 1 z 4",
        "Smaller or larger than a given number?": "Wartość mniejsza czy większa od podanej liczby?",
        "Then your own estimate as a whole number": "Potem własne oszacowanie jako liczba całkowita",
        "Continue to the estimate": "Przejdź do oszacowania",
        "Skip the comparison": "Pomiń porównanie",
        "Confirm estimate": "Potwierdź oszacowanie",
        "Skip this estimate": "Pomiń to oszacowanie",
        "Your answers are saved.": "Twoje odpowiedzi są zapisane.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "Tylko liczby całkowite; oszacowanie możesz pominąć.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "Wpisz liczbę całkowitą od 1 do 999999999 bez spacji i kropek między cyframi albo pomiń oszacowanie."
    }, {
        "Question ": "Pytanie ",
        " of 4 · Comparison": " z 4 · Porównanie",
        " of 4 · Estimate": " z 4 · Oszacowanie"
    }),
    summary: section({
        "Anchoring": "Zakotwiczenie",
        "Your four estimates": "Twoje cztery oszacowania",
        "Your estimate": "Twoje oszacowanie",
        "skipped / not answered": "pominięte / brak odpowiedzi",
        "Number you compared with": "Liczba do porównania",
        "Reference value": "Wartość odniesienia",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "Wartości odniesienia służą tylko do orientacji. Dokładność oszacowań i efekt zakotwiczenia to dwie różne sprawy."
    })
} satisfies TaskRuntimeCopyEntry
