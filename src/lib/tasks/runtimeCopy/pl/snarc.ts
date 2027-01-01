import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "Parzysta czy nieparzysta?",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "W każdej próbie na środku pojawia się cyfra. Zdecyduj jak najszybciej i jak najdokładniej, czy jest parzysta, czy nieparzysta.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "Jedna z dwóch odpowiedzi należy do lewej strony, druga do prawej. Zadanie ma dwie części; po pierwszej części odpowiedzi zamieniają się stronami. Przed każdą częścią pojawi się informacja, która strona oznacza którą odpowiedź, a potem 8 prób treningowych; po każdej zobaczysz, czy odpowiedź była poprawna.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "Na laptopie: lewy palec wskazujący na klawiszu F, prawy na klawiszu J; nie używaj myszy. Na telefonie: trzymaj go pionowo, obiema rękami, i naciskaj lewe pole lewym kciukiem, a prawe pole prawym kciukiem.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "Łącznie jest 160 prób. Całe zadanie trwa ok. 5 minut."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "lewo (F)",
        "right (J)": "prawo (J)",
        "Which side is even and which is odd is shown before each part.": "Przed każdą częścią zobaczysz, która strona oznacza cyfrę parzystą, a która nieparzystą.",
        // the progress line
        "Get ready …": "Przygotuj się…",
        "Practice · trial ": "Trening · Próba ",
        " of 8": " z 8",
        "Part ": "Część ",
        " of 2 · trial ": " z 2 · Próba ",
        " of 80": " z 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "parzysta",
        "odd": "nieparzysta",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "Lewa strona (klawisz F): parzysta · Prawa strona (klawisz J): nieparzysta",
        "Left side – key F: odd · Right side – key J: even": "Lewa strona (klawisz F): nieparzysta · Prawa strona (klawisz J): parzysta",
        "Left field – left thumb: even · Right field – right thumb: odd": "Lewe pole (lewy kciuk): parzysta · Prawe pole (prawy kciuk): nieparzysta",
        "Left field – left thumb: odd · Right field – right thumb: even": "Lewe pole (lewy kciuk): nieparzysta · Prawe pole (prawy kciuk): parzysta",
        // the screens, verbatim
        "Part 1 of 2": "Część 1 z 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "Odpowiadaj jak najszybciej i jak najdokładniej. Najpierw jest 8 prób treningowych; po każdej zobaczysz, czy odpowiedź była poprawna.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        "Practice is over: ": "Koniec treningu. Poprawne odpowiedzi: ",
        " of 8 correct. Part ": " z 8. Teraz zaczyna się część ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " z 2: 80 prób z tym samym przypisaniem odpowiedzi do stron. Od tej chwili komunikat pojawia się tylko po błędach.",
        "Please answer with the keys F and J, not with the mouse.": "Odpowiadaj klawiszami F i J, a nie myszą.",
        "Start part 1": "Rozpocznij część 1",
        "Start part 2": "Rozpocznij część 2",
        "Repeat practice": "Powtórz trening",
        "Part 1 is done – take a short break. Now the assignment switches:": "Część 1 zakończona. Zrób krótką przerwę. Teraz odpowiedzi zamieniają się stronami:",
        "You first practise 8 trials with feedback again.": "Najpierw znowu jest 8 prób treningowych; po każdej zobaczysz, czy odpowiedź była poprawna.",
        "Done – thank you!": "Gotowe. Dziękujemy!",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "Poprawnie",
        "Wrong": "Błędnie",
        "Too slow": "Za wolno",
        "Too early": "Za wcześnie",
        "Left: even · Right: odd": "Lewo: parzysta · Prawo: nieparzysta",
        "Left: odd · Right: even": "Lewo: nieparzysta · Prawo: parzysta",
        "Too early – wait until the digit appears.": "Za wcześnie: zaczekaj, aż pojawi się cyfra.",
        // the pause page, verbatim
        "The task is paused.": "Zadanie jest wstrzymane.",
        "The last trial does not count.": "Ostatnia próba się nie liczy.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "Ustaw ekran tak, aby było widać całe jasnoszare pole z cyfrą i oba pola odpowiedzi, a potem naciśnij „Wznów”.",
        "Resume": "Wznów",
        // "End task" and its dialog, verbatim
        "End task": "Zakończ zadanie",
        "End the task? Your answers so far will then not count towards the class result.": "Zakończyć zadanie? Twoje dotychczasowe odpowiedzi nie wejdą wtedy do wyniku grupy.",
        "Keep going": "Wróć do zadania",
        "End": "Zakończ",
        "The question about ending appears after this trial.": "Pytanie o zakończenie pojawi się po tej próbie."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "Efekt SNARC: liczby i przestrzeń w ocenie parzystości",
            "You skipped the task.": "Zadanie pominięte.",
            "Your participation is counted.": "Twój udział został policzony.",
            "You ended the task early. This round gives no slope.": "Zadanie zakończone przed czasem. Z tej rundy nie da się obliczyć nachylenia.",
            "It does not count towards the class result.": "Ta runda nie wchodzi do wyniku grupy.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "Twoje nachylenie",
            "per number step": "na wzrost liczby o jeden",
            "Large minus small digits": "Duże − małe cyfry",
            "Correct": "Poprawnie",
            "Response time (median)": "Czas reakcji (mediana)",
            "missing": "brak",
            // the personal figure
            "right minus left (ms)": "prawo − lewo (ms)",
            "Digit": "Cyfra",
            "Above 0: faster on the left · below 0: faster on the right": "Powyżej 0: szybciej po lewej · poniżej 0: szybciej po prawej",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "Wraz ze wzrostem liczby o jeden prawa strona zyskiwała średnio ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " ms względem lewej: twoje reakcje na małe liczby były stosunkowo szybsze po lewej, a na duże stosunkowo szybsze po prawej.",
            "With every number one step larger, the left side gained ": "Wraz ze wzrostem liczby o jeden lewa strona zyskiwała średnio ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " ms względem prawej. To odwrotność wzorca typowego dla osób, które czytają od lewej do prawej.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "U ciebie różnica między prawą a lewą stroną nie zależała od wielkości liczby (nachylenie 0,0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "Pojedyncza wartość ze 160 prób jest bardzo niepewna. Druga runda dałaby prawdopodobnie wyraźnie inną wartość, a nawet przy prawdziwym efekcie u wielu osób przypadkowo wychodzi odwrotny kierunek.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "Do obliczenia twojego nachylenia potrzeba więcej ważnych odpowiedzi: dla każdej cyfry co najmniej 5 poprawnych odpowiedzi w czasie od 200 do 1500 ms po każdej stronie.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "To była powtórka na tym urządzeniu. Widzisz tu swoje wartości, ale do wyniku grupy wchodzi tylko pierwsza runda.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "Większość twoich odpowiedzi została podana myszą lub rysikiem. Wskaźnik, który przesuwa się między polami, zmienia czasy reakcji dla każdej strony.",
            "That is why this round does not count towards the class result.": "Dlatego ta runda nie wchodzi do wyniku grupy."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "Różnica prawo − lewo dla każdej cyfry z dopasowaną linią prostą, nachylenie ",
            " ms per number step": " ms na wzrost liczby o jeden"
        }
    )
} satisfies TaskRuntimeCopyEntry
