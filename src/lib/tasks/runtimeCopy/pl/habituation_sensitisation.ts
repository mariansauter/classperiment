import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "W którą stronę wskazuje strzałka?",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Na środku na krótko pojawia się mała strzałka. Określ jak najszybciej i jak najdokładniej, w którą stronę wskazuje. Naciśnij F, jeśli wskazuje w lewo, a J, jeśli wskazuje w prawo. Na telefonie lub tablecie naciśnij lewe lub prawe pole pod obrazem. Czasem przy krawędzi na krótko pojawiają się kształty. Nie mają one znaczenia dla zadania; zwracaj uwagę tylko na strzałkę. Zadanie składa się z krótkiego treningu i trzech części z przerwami. Trwa około sześciu minut.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "8 practice trials, then 3 parts with 180 trials in all": "8 prób treningowych, potem 3 części, razem 180 prób",
        // the example on the instructions page
        "A cross in the middle": "Krzyżyk na środku",
        "Then the arrow: here to the left (F)": "Potem strzałka: tutaj w lewo (F)",
        "left": "lewo",
        "right": "prawo"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "Krzyżyk na środku",
        "Then the arrow: here to the left (F)": "Potem strzałka: tutaj w lewo (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Na środku na krótko pojawia się mała strzałka. Określ jak najszybciej i jak najdokładniej, w którą stronę wskazuje. Naciśnij F, jeśli wskazuje w lewo, a J, jeśli wskazuje w prawo. Na telefonie lub tablecie naciśnij lewe lub prawe pole pod obrazem. Czasem przy krawędzi na krótko pojawiają się kształty. Nie mają one znaczenia dla zadania; zwracaj uwagę tylko na strzałkę. Zadanie składa się z krótkiego treningu i trzech części z przerwami. Trwa około sześciu minut.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "W ostatniej części kilka razy na krótko pojawia się duża ciemna plama (pojedyncza zmiana, bez migotania). Możesz pominąć zadanie.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        // the answer fields
        "left": "lewo",
        "right": "prawo",
        // the status line (updated between two trials only)
        "Practice": "Trening",
        " of 8": " z 8",
        "Part 1 of 3": "Część 1 z 3",
        " of 96": " z 96",
        "Part 2 of 3": "Część 2 z 3",
        " of 36": " z 36",
        "Part 3 of 3": "Część 3 z 3",
        " of 48": " z 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "Poprawnie",
        "Wrong side": "Niewłaściwa strona",
        "Too slow": "Za wolno",
        "Too early": "Za wcześnie",
        "No answer recorded": "Nie zapisano odpowiedzi",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "Teraz zaczyna się część 1 z 3 (96 prób, bez informacji zwrotnej). Zwracaj uwagę tylko na strzałkę.",
        "Start part 1": "Rozpocznij część 1",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "W treningu było kilka błędnych odpowiedzi. Przypomnienie: strzałka w lewo = F (lewe pole), strzałka w prawo = J (prawe pole).",
        "Practise again": "Powtórz trening",
        "Continue to part 1": "Przejdź do części 1",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "Koniec części 1. Krótka przerwa. Część 2 z 3 (36 prób) przebiega tak samo: zwracaj uwagę tylko na strzałkę.",
        "Start part 2": "Rozpocznij część 2",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "Koniec części 2. Część 3 z 3 (48 prób) przebiega tak samo. Od czasu do czasu między dwiema strzałkami na środku na krótko pojawia się plama; nie trzeba na nią reagować.",
        "Start part 3": "Rozpocznij część 3",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "Obraz i pola odpowiedzi nie są w całości widoczne. Przewiń stronę tak, aby było je widać w całości, obróć urządzenie do pionu albo powiększ okno. Potem przejdź dalej.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "Zadanie zostało na chwilę przerwane (strona w tle lub zmiana okna). Ta próba się nie liczy. Teraz następna próba.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "Zadanie zostało na chwilę przerwane (strona w tle lub zmiana okna). Teraz następna próba.",
        "Continue": "Dalej",
        // the end dialog (the specification's)
        "End task": "Zakończ zadanie",
        "End the task? Your answers so far are saved but only partly evaluated.": "Zakończyć zadanie? Twoje dotychczasowe odpowiedzi są zapisane, ale tylko część z nich wejdzie do analizy.",
        "Continue the task": "Wróć do zadania",
        "The dialog opens after this trial.": "Pytanie o zakończenie pojawi się po tej próbie.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "Ostatnie pytanie: czy masz już za sobą jakieś wcześniejsze podejście do tego zadania (strzałki z kształtami przy krawędzi), także dzisiejsze lub na próbę?",
        "Yes": "Tak",
        "No": "Nie",
        "Not sure": "Nie wiem",
        "Done": "Gotowe",
        "Skip question": "Pomiń to pytanie",
        "Thank you! Your answers are saved.": "Dziękujemy! Twoje odpowiedzi są zapisane."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "Habituacja i sensytyzacja: rozpraszanie przez powtarzany kształt",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "You ended the task early.": "Zadanie zakończone przed czasem.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "To zadanie było już wcześniej pokazane na tym urządzeniu. Takie podejścia są liczone osobno i nie wchodzą do wyniku grupy.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "Spowolnienie przez kształt na początku (etap 1)",
        "Slowing at the end of part 1 (section 4)": "Spowolnienie na końcu części 1 (etap 4)",
        "Decrease in slowing (section 1 minus 4)": "Spadek spowolnienia (etap 1 − etap 4)",
        "New minus familiar shape (part 2)": "Nowy − znany kształt (część 2)",
        "After the large minus after the small patch (part 3)": "Po dużej − po małej plamie (część 3)",
        "Correct answers": "Poprawne odpowiedzi",
        "Typical response time without a shape (median)": "Typowy czas reakcji bez kształtu (mediana)",
        "not reached (task ended earlier)": "nie osiągnięto (zadanie zakończone wcześniej)",
        "not available (too few valid answers)": "brak danych (za mało ważnych odpowiedzi)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "Spowolnienie twoich reakcji przez kształt (czas reakcji z kształtem − bez kształtu, w ms): część 1 według etapów, część 2 ze znanym i z nowym kształtem, część 3 po małej i po dużej plamie. Linia przerywana oznacza zero.",
        "Your slowing by the shape per part (ms)": "Spowolnienie twoich reakcji przez kształt w kolejnych częściach (ms)",
        "familiar": "znany",
        "new": "nowy",
        "after small": "po małej",
        "after large": "po dużej",
        "Part 1": "Część 1",
        "Part 2": "Część 2",
        "Part 3": "Część 3",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "Część 1, etap 1",
        "Part 1, section 2": "Część 1, etap 2",
        "Part 1, section 3": "Część 1, etap 3",
        "Part 1, section 4": "Część 1, etap 4",
        "Part 2, familiar shape": "Część 2, znany kształt",
        "Part 2, new shape": "Część 2, nowy kształt",
        "Part 3, after the small patch": "Część 3, po małej plamie",
        "Part 3, after the large patch": "Część 3, po dużej plamie",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "Twoje pojedyncze wartości opierają się na niewielu próbach i mocno się wahają; wartość ujemna nie jest błędem."
    })
} satisfies TaskRuntimeCopyEntry
