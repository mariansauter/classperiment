import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "Odkryj kolejność",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "Sześć wymyślonych nazw tworzy jedną stałą kolejność. W każdej parze wybierz nazwę, która stoi wyżej. Na początku możesz zgadywać. W fazie nauki po każdej odpowiedzi zobaczysz, która nazwa stoi wyżej. Później sprawdzisz się na znanych i nowych parach, już bez tej informacji. Kolejność się nie zmienia. Nie rób notatek.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "Odpowiadaj lewą lub prawą kartą albo klawiszami F (lewa) i J (prawa). Każda para jest na ekranie najwyżej 4 sekundy. Nie ma odpowiedzi „Nie wiem” i nie można pomijać pojedynczych par. Zadanie możesz przerwać w każdej chwili przyciskiem „Zakończ zadanie”.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 porównania treningowe, od 2 do 4 bloków nauki po 20 porównań, potem 48 porównań w teście"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "Najpierw cztery porównania treningowe z dwiema innymi nazwami. Nie wliczają się do wyniku.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "Wybierz nazwę, która stoi wyżej: lewa karta lub F, prawa karta lub J.",
        "Choose the name that ranks higher: tap its card.": "Wybierz nazwę, która stoi wyżej: naciśnij jej kartę.",
        // the specification's buttons
        "Start practice": "Rozpocznij trening",
        "Start learning": "Rozpocznij naukę",
        "Start test": "Rozpocznij test",
        // the specification's counters
        "Practice comparison ": "Porównanie treningowe ",
        " of 4": " z 4",
        "Learning block ": "Blok nauki ",
        " of at most 4": " z maksymalnie 4",
        "Comparison ": "Porównanie ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · Porównanie ",
        " of 20": " z 20",
        " of 48": " z 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "Poprawnie: ",
        " ranks higher.": " stoi wyżej.",
        "No answer. ": "Brak odpowiedzi. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "Krótka przerwa. Za chwilę blok nauki ",
        " of at most 4 follows in a moment.": " z maksymalnie 4.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "Koniec treningu. Teraz zaczyna się faza nauki z sześcioma nazwami, których kolejność masz odkryć.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "Po każdej odpowiedzi zobaczysz, która nazwa stoi wyżej. Bloków nauki jest od 2 do 4, każdy po 20 porównań.",
        // the end of learning, called neutrally
        "The learning phase is over.": "Koniec fazy nauki.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "Teraz 48 porównań bez informacji o poprawności. Niektóre pary znasz z fazy nauki, inne są nowe. Tak jak dotąd wybierz nazwę, która stoi wyżej; kolejność jest ta sama. Jeśli nie masz pewności, wybierz to, co wydaje ci się najlepsze.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "Trening został wstrzymany, bo strona była w tle albo na pierwszym planie było inne okno. To porównanie treningowe pojawi się jeszcze raz. Przejdź dalej, kiedy zechcesz.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "Trening został wstrzymany, bo strona była w tle albo na pierwszym planie było inne okno. Teraz następne porównanie treningowe. Przejdź dalej, kiedy zechcesz.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "Trening został wstrzymany, bo strona była w tle albo na pierwszym planie było inne okno. To już koniec treningu. Przejdź dalej, kiedy zechcesz.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "Strona była w tle albo na pierwszym planie było inne okno. Dlatego to podejście nie wchodzi do wyników grupy; swój wynik i tak zobaczysz. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "Podejście pozostanie niepełne. Zakończyć zadanie?",
        "End task": "Zakończ zadanie",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "Wnioskowanie przechodnie: uczenie się ukrytej kolejności",
        "You ended the task early. This run gives no transfer value.": "Zadanie zakończone przed czasem. To podejście nie daje wartości transferu.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "To podejście zostało przerwane: strona była w tle, na pierwszym planie było inne okno albo podczas porównania otwarto okno zakończenia zadania. Nie wchodzi do wyników grupy; twoje wartości opisują tylko to podejście.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu (wcześniejszy kontakt z materiałem). To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "Kryterium uczenia się zostało osiągnięte.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "Kryterium uczenia się nie zostało osiągnięte w dostępnych blokach. Wartość z testu dotyczy więc kolejności, która mogła nie być jeszcze dobrze opanowana.",
        "Learning blocks completed:": "Ukończone bloki nauki:",
        "Block ": "Blok ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": ": ",
        " of 20 correct": " z 20 poprawnie",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "Zbyt wiele brakujących decyzji:",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " z 48 porównań w teście bez odpowiedzi. Wartości z testu widzisz tylko ty, jako opis.",
        "Untrained inner pairs": "Niećwiczone pary wewnętrzne",
        "correct: ": "poprawnie: ",
        " of 24": " z 24",
        "Trained neighbouring pairs": "Ćwiczone pary sąsiednie",
        " of 10": " z 10",
        "Untrained pairs with an endpoint": "Niećwiczone pary ze skrajną nazwą",
        " of 14": " z 14",
        "First encounter with each inner pair": "Pierwszy kontakt z każdą parą wewnętrzną",
        "correct out of 3 – very few comparisons, very uncertain": "z 3 poprawnie – bardzo mało porównań, wynik bardzo niepewny",
        "Rank distance": "Odległość w kolejności",
        "Distance 2: ": "Odległość 2: ",
        "Distance 3: ": "Odległość 3: ",
        "Accuracy at distance 3 minus distance 2:": "Poprawność przy odległości 3 minus przy odległości 2:",
        " points": " p.p.",
        "Time of correct answers (median): distance 2 ": "Czas poprawnych odpowiedzi (mediana): odległość 2: ",
        " ms, distance 3 ": " ms, odległość 3: ",
        " ms; distance 2 minus distance 3: ": " ms; odległość 2 minus odległość 3: ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "Czasów nie można porównać: nie w każdej z trzech par wewnętrznych jest dość poprawnych odpowiedzi.",
        "No answer within 4 s:": "Brak odpowiedzi w ciągu 4 s:",
        " of 48": " z 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "Te wartości opisują tylko to jedno podejście. Nie są diagnozą ani oceną. Samo to zadanie nie pozwala rozstrzygnąć, w jaki sposób kolejność została wyuczona.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "Pokaż kolejność",
        "highest rank": "najwyższe miejsce",
        "lowest rank": "najniższe miejsce"
    })
} satisfies TaskRuntimeCopyEntry
