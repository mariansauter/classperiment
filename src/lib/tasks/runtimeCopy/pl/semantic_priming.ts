import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "Słowo czy pseudosłowo?",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "Na krótko pojawiają się dwa ciągi liter, jeden po drugim. Oceniaj tylko drugi ciąg: czy to prawdziwe słowo?",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "Patrz na znak plus na środku. Najpierw na krótko pojawia się słowo, a po nim ciąg liter, który oceniasz. Wybierz „Słowo”, jeśli ten drugi ciąg jest prawdziwym słowem. Wybierz „Pseudosłowo”, jeśli nie jest prawdziwym słowem. Odpowiadaj jak najszybciej i jak najdokładniej. Niczego nie trzeba zapamiętywać.",
        "Use the left button for Word and the right button for Nonword.": "Lewy przycisk to „Słowo”, a prawy to „Pseudosłowo”.",
        "Place one finger on F for Word and one on J for Nonword.": "Połóż jeden palec na klawiszu F („Słowo”), a drugi na klawiszu J („Pseudosłowo”).",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Najpierw 12 prób treningowych: po każdej odpowiedzi zobaczysz, czy była poprawna. Potem 96 prób głównych.",
        "Total trials: 96 in 3 blocks": "Liczba prób: 96 w 3 blokach",
        "Word": "Słowo", "Nonword": "Pseudosłowo", "Left": "Lewo", "Right": "Prawo",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Najpierw 12 prób treningowych: po każdej odpowiedzi zobaczysz, czy była poprawna. Potem 96 prób głównych.",
        "Start practice": "Rozpocznij trening",
        "Skip today": "Pomiń dzisiaj",
        "Practice": "Trening",
        "Correct": "Poprawnie",
        "Too slow": "Za wolno",
        "Wrong – word": "Błędnie: to słowo",
        "Wrong – nonword": "Błędnie: to pseudosłowo",
        "The task paused while the page was in the background. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Przejdź dalej, kiedy zechcesz.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "Koniec treningu. We właściwym zadaniu po odpowiedzi nie zobaczysz już, czy była poprawna. Klawisze i przyciski pozostają takie same.",
        "Start test": "Rozpocznij właściwe zadanie",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "Sprawdź przypisanie odpowiedzi: F / lewo oznacza „Słowo”, J / prawo oznacza „Pseudosłowo”.",
        "Repeat practice once": "Powtórz trening jeden raz",
        "The task does not fit safely today. You can follow the class discussion.": "Na dziś to zadanie kończy się w tym miejscu. Możesz śledzić wspólne omówienie.",
        "Short break. Continue when you are ready.": "Krótka przerwa. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        "Done. Thank you.": "Gotowe. Dziękujemy.",
        "Word": "Słowo", "Nonword": "Pseudosłowo", "Left": "Lewo", "Right": "Prawo",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel",
        "Block ": "Blok ",
        " of 3": " z 3",
        " of 96": " z 96",
        " of 12": " z 12",
        "Trial ": "Próba "
    }),
    summary: section({
        "Semantic priming": "Torowanie semantyczne",
        "Priming effect": "Efekt torowania",
        "unrelated − related": "niepowiązane − powiązane",
        "run skipped": "podejście pominięte",
        "practice not passed": "trening niezaliczony",
        "too few usable responses": "za mało odpowiedzi nadających się do analizy",
        "accuracy below 80 %": "poprawność poniżej 80%",
        "Related": "Powiązane",
        "Unrelated": "Niepowiązane",
        "Accuracy": "Poprawność",
        "Accuracy:": "Poprawność:",
        "Nonwords": "Pseudosłowa",
        "Overall accuracy": "Poprawność ogółem",
        "Timeouts: ": "Po czasie: "
    })
} satisfies TaskRuntimeCopyEntry
