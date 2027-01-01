import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "Najpierw czy jednocześnie?",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "W każdej próbie widzisz dwie ramki, po lewej i po prawej stronie krzyżyka. W jednej ramce pojawia się koło, w drugiej kwadrat: tuż po sobie albo dokładnie w tej samej chwili.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "Tuż przedtem jedna z ramek jest wyróżniona: jej brzeg na chwilę się pogrubia. To wyróżnienie nie mówi, który kształt będzie pierwszy: kształt w wyróżnionej ramce jest pierwszy tak samo często jak ten drugi.",
        "Keep your eyes on the cross in the middle during a trial.": "Podczas próby patrz na krzyżyk na środku.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "Zadanie ma dwie części. W jednej wskazujesz, który kształt był pierwszy: F – koło, J – kwadrat. W drugiej wskazujesz, czy oba pojawiły się jednocześnie: F – „jednocześnie”, J – „po kolei”. Na telefonie naciskaj jedno z dwóch pól pod ramkami.",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "Szybkość nie ma znaczenia; na każdą odpowiedź masz 2,5 sekundy. Jeśli trudno ci zdecydować, kieruj się swoim wrażeniem.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "Przed każdą częścią są 4 próby treningowe, po których zobaczysz, czy odpowiedź była poprawna. Potem w każdej części są 54 próby bez takiej informacji. Całe zadanie trwa ok. 5 minut.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "Pojawiają się koło i kwadrat: jedno po drugim albo jednocześnie."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "Koło",
        "Square": "Kwadrat",
        "Same time": "Jednocześnie",
        "In sequence": "Po kolei",
        "A circle and a square appear – one after the other or at the same time.": "Pojawiają się koło i kwadrat: jedno po drugim albo jednocześnie.",
        // the question line of a part
        "Which shape came first?": "Który kształt był pierwszy?",
        "Did both come at the same time?": "Czy oba pojawiły się jednocześnie?",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "Część ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " z 2: Który kształt był pierwszy? Naciśnij F, jeśli pierwsze było koło, a J, jeśli pierwszy był kwadrat, albo naciśnij odpowiednie pole. Jeśli wydaje ci się, że pojawiły się jednocześnie, kieruj się swoim wrażeniem.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " z 2: Czy oba kształty pojawiły się jednocześnie? Naciśnij F, jeśli jednocześnie, a J, jeśli po kolei, albo naciśnij odpowiednie pole.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "Podczas próby patrz na krzyżyk. Krótkie wyróżnienie ramki nie mówi nic o kolejności.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Koniec treningu. Poprawne odpowiedzi: ",
        " of 4 correct. Now 54 trials follow without feedback.": " z 4. Teraz będą 54 próby bez informacji, czy odpowiedź była poprawna.",
        "Start part 1": "Rozpocznij część 1",
        "Start part 2": "Rozpocznij część 2",
        "Repeat practice": "Powtórz trening",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "Część 1 zakończona. Teraz zmienia się pytanie.",
        "Done – thank you!": "Gotowe. Dziękujemy!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Przygotuj się…",
        " of 2 · practice · trial ": " z 2 · Trening · Próba ",
        " of 4": " z 4",
        " of 2 · trial ": " z 2 · Próba ",
        " of 54": " z 54",
        // the feedback line
        "Correct": "Poprawnie",
        "The circle came first.": "Pierwsze było koło.",
        "The square came first.": "Pierwszy był kwadrat.",
        "Both came at the same time.": "Oba pojawiły się jednocześnie.",
        "They came one after the other.": "Pojawiły się po kolei.",
        "No answer recorded": "Nie zapisano odpowiedzi",
        "Too early – wait for both shapes": "Za wcześnie: zaczekaj na oba kształty",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas próby zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba się nie liczy. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Ustaw ekran tak, aby było widać całe szare pole i oba pola odpowiedzi, a potem przejdź dalej.",
        "Continue": "Dalej",
        // "End task" and its dialog, verbatim
        "End task": "Zakończ zadanie",
        "End the task? Your answers so far will then not count towards the class result.": "Zakończyć zadanie? Twoje dotychczasowe odpowiedzi nie wejdą wtedy do wyniku grupy.",
        "Keep going": "Wróć do zadania",
        "End": "Zakończ",
        "The question about ending appears after this trial.": "Pytanie o zakończenie pojawi się po tej próbie."
    }),
    summary: section({
        "Prior entry: temporal order vs simultaneity judgments": "Prior entry: oceny kolejności i równoczesności",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "You ended the task early.": "Zadanie zakończone przed czasem.",
        "This round does not count towards the class result.": "Ta runda nie wchodzi do wyniku grupy.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "Kolejność: przesunięcie na korzyść wyróżnionego kształtu",
        "Simultaneity: shift towards the marked shape": "Równoczesność: przesunięcie na korzyść wyróżnionego kształtu",
        "At 0 ms: marked shape chosen first": "Przy 0 ms: wyróżniony kształt wskazany jako pierwszy",
        "Order correct at 100 and 133 ms": "Poprawna kolejność przy 100 i 133 ms",
        "missing": "brak",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "Twoje odpowiedzi według odstępu",
        "Onset difference:": "Odstęp:",
        "marked shape first (+) or later (−) (ms)": "wyróżniony kształt wcześniej (+) lub później (−) (ms)",
        "Marked shape first": "Wyróżniony kształt pierwszy",
        "Answer ‘same time’": "Odpowiedź „jednocześnie”",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "Gdy oba kształty pojawiały się jednocześnie, twoja odpowiedź wskazywała kształt w wyróżnionej ramce jako pierwszy w ",
        " % of the trials.": "% prób.",
        "Across all onset differences, you chose the marked shape as if it had come ": "Przy uwzględnieniu wszystkich odstępów twoje odpowiedzi były takie, jakby wyróżniony kształt pojawiał się o ",
        " ms earlier.": " ms wcześniej.",
        " ms later.": " ms później.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "Przy uwzględnieniu wszystkich odstępów twoje oceny kolejności nie były przesunięte ani na korzyść wyróżnionego, ani na korzyść drugiego kształtu.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "Twoje odpowiedzi „jednocześnie” skupiały się średnio mniej więcej tam, gdzie wyróżniony kształt pojawiał się o ",
        " ms later": " ms później",
        " ms earlier": " ms wcześniej",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "Twoje odpowiedzi „jednocześnie” skupiały się średnio mniej więcej tam, gdzie oba kształty pojawiały się dokładnie w tej samej chwili.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Do obliczenia twojej wartości dla kolejności potrzeba więcej ważnych odpowiedzi: co najmniej 3 przy każdym odstępie i łącznie co najmniej 40 z 54.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "Nie ma wartości dla kolejności: przy dużych odstępach (100 i 133 ms) twoje odpowiedzi zbyt rzadko wskazywały kształt, który naprawdę był pierwszy (poniżej 75%). Być może klawisze były zamienione.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Nie ma wartości dla kolejności: w trakcie tej części zmieniła się liczba klatek na sekundę na twoim urządzeniu, więc odstępów nie można już porównywać.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Do obliczenia twojej wartości dla równoczesności potrzeba więcej ważnych odpowiedzi: co najmniej 3 przy każdym odstępie i łącznie co najmniej 40 z 54.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "Nie ma wartości dla równoczesności: odpowiedź „jednocześnie” pojawiała się u ciebie podobnie często przy małych i przy dużych odstępach, więc nie da się wyznaczyć jej środka.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Nie ma wartości dla równoczesności: w trakcie tej części zmieniła się liczba klatek na sekundę na twoim urządzeniu, więc odstępów nie można już porównywać.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "To była powtórka na tym urządzeniu. Widzisz tu swoje wartości, ale do wyniku grupy wchodzi tylko pierwsza runda."
    })
} satisfies TaskRuntimeCopyEntry
