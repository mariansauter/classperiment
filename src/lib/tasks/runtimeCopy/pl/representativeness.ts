import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "Cztery krótkie oceny",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "Przeczytasz cztery krótkie, zmyślone przypadki. W dwóch porównujesz stwierdzenia, a w dwóch podajesz prawdopodobieństwo w procentach. Korzystaj tylko z informacji zawartych w danym tekście i odpowiadaj samodzielnie.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "Stwierdzenia rozumiej dosłownie: jeśli stwierdzenie nie wspomina o jakiejś dodatkowej cesze, ta cecha pozostaje nieokreślona. Nie ma limitu czasu. Każdy przypadek możesz pominąć. Wyjaśnienie pojawi się po wspólnym pokazaniu wyników.",
        "How to respond": "Jak odpowiadać",
        "Choose a statement or type a percentage": "Wybierz stwierdzenie albo wpisz wartość w procentach",
        "Total cases: 4": "Liczba przypadków: 4"
    }),
    runner: section({
        "Case 1 of 2": "Przypadek 1 z 2",
        "Which statement is more probable?": "Które stwierdzenie jest bardziej prawdopodobne?",
        "Statement 1": "Stwierdzenie 1",
        "Statement 2": "Stwierdzenie 2",
        "Both equally probable": "Oba równie prawdopodobne",
        "Then two probability questions": "Potem dwa pytania o prawdopodobieństwo",
        "Continue": "Dalej",
        "Confirm answer": "Potwierdź odpowiedź",
        "Confirm probability": "Potwierdź prawdopodobieństwo",
        "Skip this case": "Pomiń ten przypadek",
        "Your answers are saved.": "Twoje odpowiedzi są zapisane.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "Teraz dwa pytania o prawdopodobieństwo.",
        "Please enter a whole number from 0 to 100, or skip the case.": "Wpisz liczbę całkowitą od 0 do 100 albo pomiń przypadek."
    }, {
        "Part 1 · Compare statements · Case ": "Część 1 · Porównaj stwierdzenia · Przypadek ",
        "Part 2 · Estimate probabilities · Case ": "Część 2 · Oszacuj prawdopodobieństwo · Przypadek ",
        " of 2": " z 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "Reprezentatywność: koniunkcja i częstości bazowe",
        "Part 1: comparing statements": "Część 1: porównywanie stwierdzeń",
        "Part 2: estimating probabilities": "Część 2: szacowanie prawdopodobieństwa",
        "Your answer: ": "Twoja odpowiedź: ",
        "skipped / not answered": "pominięte / brak odpowiedzi",
        "Your probability": "Twoja ocena prawdopodobieństwa",
        "Share given": "Udział podany w tekście",
        "Deviation": "Odchylenie",
        "matches the share given": "zgodne z podanym udziałem",
        "pts": "p.p."
    })
} satisfies TaskRuntimeCopyEntry
