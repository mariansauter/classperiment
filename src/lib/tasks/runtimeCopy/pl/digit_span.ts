import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "Zakres pamięci cyfr",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "Na ekranie pojawiają się krótkie ciągi cyfr, po jednej cyfrze. Zapamiętaj cyfry i ich kolejność.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "Gdy pojawi się pole odpowiedzi, wpisz cały ciąg przyciskami na ekranie. Aby poprawić błąd, naciśnij „Usuń ostatnią cyfrę”. Na koniec naciśnij „Zatwierdź”.",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "Gdy pojawi się pole odpowiedzi, wpisz cały ciąg na klawiaturze albo przyciskami na ekranie. Aby poprawić błąd, naciśnij „Usuń ostatnią cyfrę” lub klawisz Backspace. Na koniec naciśnij „Zatwierdź” lub klawisz Enter.",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "Gdy skończy się czas, do wyniku automatycznie wejdzie to, co jest już wpisane. Nie rób notatek. Przy każdej długości zobaczysz dwa różne ciągi.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "W jednej części wpisujesz cyfry wprost (w tej samej kolejności), a w drugiej wspak (w odwrotnej kolejności). Każda część zaczyna się od krótkiego ciągu treningowego.",
        "You enter the digits in the same order. A short practice sequence comes first.": "Wpisujesz cyfry wprost (w tej samej kolejności). Najpierw pojawi się krótki ciąg treningowy.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "Wpisujesz cyfry wspak (w odwrotnej kolejności). Najpierw pojawi się krótki ciąg treningowy.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "Na ekranie pojawiają się krótkie ciągi cyfr, po jednej cyfrze.",
        "Some trials ask you to repeat them ": "W niektórych próbach powtarzasz je ",
        "forward": "wprost (w tej samej kolejności)",
        "; others ask you to repeat them ": ", a w innych ",
        "backward": "wspak (w odwrotnej kolejności)",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "Po każdym ciągu wpisz cyfry przyciskami na ekranie lub klawiszami z cyframi, a potem naciśnij ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "Po każdym ciągu wpisz cyfry przyciskami na ekranie, a potem naciśnij ",
        " or press ": " lub klawisz ",
        "Enter": "Enter",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "Zatwierdź"
    }, {
        "Total sequences: up to ": "Liczba ciągów: najwyżej "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "Wpisz cyfry w tej samej kolejności. Przykład: po 4–1–8 wpisujesz 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "Wpisz cyfry w odwrotnej kolejności. Przykład: po 6–2 wpisujesz 2–6.",
        "First a practice sequence. It is not scored.": "Najpierw ciąg treningowy. Nie wlicza się do wyniku.",
        "Start practice": "Rozpocznij trening",
        "Practice complete.": "Koniec treningu.",
        "Start this direction": "Rozpocznij tę część",
        "Recall forward": "Powtórz wprost",
        "Recall backward": "Powtórz wspak",
        "Same order as shown.": "W tej samej kolejności co na ekranie.",
        "Reverse order: the last digit first.": "W odwrotnej kolejności: najpierw ostatnia cyfra.",
        "Enter the entire sequence": "Wpisz cały ciąg",
        "Delete last digit": "Usuń ostatnią cyfrę",
        "I do not remember": "Nie pamiętam",
        "Enter a sequence or choose I do not remember.": "Wpisz ciąg albo wybierz „Nie pamiętam”.",
        "Sequence complete – submit now or correct it.": "Ciąg jest kompletny. Zatwierdź go teraz lub popraw.",
        "Time is up; response recorded.": "Czas minął. Odpowiedź zapisana.",
        "Paused.": "Wstrzymano.",
        "The sequence was interrupted. A new sequence of the same length follows.": "Ciąg został przerwany. Pojawi się nowy ciąg o tej samej długości.",
        "The sequence was interrupted again. This direction ends here.": "Ciąg został ponownie przerwany. Ta część kończy się w tym miejscu."
    }),
    summary: section({
        "Correct Sequences": "Poprawne ciągi",
        "Timeouts and Replacements": "Po czasie i zastąpione",
        "Correct by Length": "Poprawne według długości",
        "no sequence correct": "żaden ciąg nie był poprawny",
        "longest length mastered": "największa zaliczona długość",
        "not administered": "nie przeprowadzono",
        "incomplete: provisional": "niepełne: wynik wstępny",
        "below ": "poniżej ",
        "at least ": "co najmniej ",
        "Forward: ": "Wprost: ",
        "Backward: ": "Wspak: ",
        "Time ran out: ": "Po czasie: ",
        "Replaced sequences: ": "Zastąpione ciągi: "
    }, {
        " of ": " z "
    })
} satisfies TaskRuntimeCopyEntry
