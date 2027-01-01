import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "Wybór i oszacowanie",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "Odpowiadasz na cztery krótkie pytania o swoje upodobania. Za każdym razem wybierz to, co teraz bardziej ci odpowiada. Potem oszacuj, ile osób z twojej grupy, które wykonują dziś to zadanie, wybierze opcję A. Policz też siebie.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "Na razie nie rozmawiaj z innymi o swoich odpowiedziach. Możesz pominąć pytanie. ",
        "The explanation and the results are shown after the shared reveal.": "Wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca pokaże je całej grupie.",
        "The explanation appears right after the last question.": "Wyjaśnienie pojawi się zaraz po ostatnim pytaniu.",
        "How to respond": "Jak odpowiadać",
        "Choose A or B, then type a percentage": "Wybierz A lub B, a potem wpisz wartość w procentach",
        "Total questions: 4": "Liczba pytań: 4"
    }),
    runner: section({
        "Question 1 of 4": "Pytanie 1 z 4",
        "A short question about your preferences": "Krótkie pytanie o twoje upodobania",
        "Option A": "Opcja A",
        "Option B": "Opcja B",
        "Then your estimate in percent": "Potem twoje oszacowanie w procentach",
        "Your answers so far are saved. The task continues with the next open question.": "Twoje dotychczasowe odpowiedzi są zapisane. Zadanie jest kontynuowane od następnego pytania bez odpowiedzi.",
        "Continue to the estimate": "Przejdź do oszacowania",
        "Skip question": "Pomiń pytanie",
        "Your choice": "Twój wybór",
        "0 % = nobody; 100 % = everybody": "0% = nikt; 100% = wszyscy",
        "Please enter a whole number from 0 to 100.": "Wpisz liczbę całkowitą od 0 do 100.",
        "Save estimate": "Zapisz oszacowanie",
        "Your answers are saved.": "Twoje odpowiedzi są zapisane."
    }, {
        "Question ": "Pytanie ",
        " of 4": " z 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "Efekt fałszywej powszechności: zakładane podobieństwo",
        "Your four answers": "Twoje cztery odpowiedzi",
        "Your choice": "Twój wybór",
        "skipped": "pominięte",
        "not answered": "bez odpowiedzi",
        "Your estimate for option A": "Twoje oszacowanie dla opcji A",
        "No complete pair: this question is not in the comparison.": "Brak pełnej pary: to pytanie nie wchodzi do porównania.",
        "More people are needed to compare the choice groups.": "Do porównania osób, które wybrały A, z osobami, które wybrały B, potrzeba więcej wyników.",
        "Explanation": "Wyjaśnienie"
    })
} satisfies TaskRuntimeCopyEntry
