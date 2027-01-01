import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "Ocenianie znaków",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Na krótko pojawi się zdjęcie albo szary kwadrat, a potem nieznany znak. Oceniaj tylko znak: czy wydaje ci się raczej przyjemny, czy raczej nieprzyjemny? Nie ma tu odpowiedzi poprawnych ani błędnych. Kieruj się pierwszym wrażeniem i odpowiadaj, gdy pojawi się czarno-biały wzór. Poprzedzający obraz może wpłynąć na twoje wrażenie; postaraj się, aby odpowiedź dotyczyła tylko znaku. Najpierw jest sześć prób treningowych, a potem dwa etapy po 30 prób. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "Odpowiadaj klawiszami F i J albo dwoma przyciskami pod ramką z obrazem. To, która strona oznacza „raczej przyjemny”, zobaczysz przed treningiem.",
        "Two symbols of the kind you will judge:": "Dwa znaki podobne do tych, które będziesz oceniać:",
        "6 practice trials, then 60 trials in 2 sections": "6 prób treningowych, potem 60 prób w 2 etapach"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "F / po lewej: raczej przyjemny. J / po prawej: raczej nieprzyjemny.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "F / po lewej: raczej nieprzyjemny. J / po prawej: raczej przyjemny.",
        "rather pleasant": "raczej przyjemny",
        "rather unpleasant": "raczej nieprzyjemny",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "W zadaniu pojawiają się przyjemne i nieprzyjemne obrazy: sceny z życia codziennego, zwierzęta i przyroda.",
        "Loading the pictures …": "Wczytywanie obrazów…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "Nie wszystkie obrazy zostały jeszcze wczytane. Spróbuj ponownie.",
        "Try again": "Spróbuj ponownie",
        "First six practice trials, then two sections of 30 symbols.": "Najpierw sześć prób treningowych, potem dwa etapy po 30 znaków.",
        "Start practice": "Rozpocznij trening",
        "Skip today": "Pomiń dzisiaj",
        "Get ready …": "Przygotuj się…",
        "Practice": "Trening",
        "Trial ": "Próba ",
        " of 6": " z 6",
        "Section ": "Etap ",
        " of 2": " z 2",
        " of 60 done": " z 60 prób ukończono",
        // the practice interval (the specification's texts)
        "Answer recorded": "Odpowiedź zapisana",
        "Please answer once the pattern appears": "Odpowiadaj dopiero po pojawieniu się wzoru",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "W limicie czasu zapisano mniej niż cztery odpowiedzi. Odpowiadaj, gdy tylko pojawi się czarno-biały wzór. Trening zostanie raz powtórzony w nowej kolejności.",
        "Repeat practice": "Powtórz trening",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "W treningu znów zapisano w limicie czasu mniej niż cztery odpowiedzi, dlatego zadanie kończy się tutaj, bez części głównej.",
        "Your participation is counted.": "Twój udział został policzony.",
        "Continue": "Dalej",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "Koniec treningu. Teraz dwa etapy po 30 znaków. Od tej chwili po odpowiedzi nie pojawia się już żaden komunikat.",
        "Section 1 of 2 – Start": "Etap 1 z 2 – rozpocznij",
        "Short break. Continue when you are ready.": "Krótka przerwa. Przejdź dalej, kiedy zechcesz.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "Etap 2 z 2 – dalej",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas próby zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba treningowa pojawi się jeszcze raz. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas próby zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle albo jej okno było nieaktywne. Ta próba treningowa pojawi się jeszcze raz. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle albo jej okno było nieaktywne. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle albo jej okno było nieaktywne. Przejdź dalej, kiedy zechcesz.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "Co głównie decydowało o twoich odpowiedziach: znaki czy poprzedzające je obrazy?",
        "The symbols": "Znaki",
        "The preceding pictures": "Poprzedzające obrazy",
        "Both": "Jedno i drugie",
        "Unsure": "Nie wiem",
        "Prefer not to say": "Wolę nie podawać",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "To już koniec. Zaczekaj na wspólne omówienie.",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "Procedura błędnej atrybucji afektu (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "You skipped the task today.": "Zadanie dzisiaj pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "W obu rundach treningu zapisano w limicie czasu mniej niż cztery odpowiedzi, dlatego części głównej nie było.",
        "Your observed difference (positive minus negative photo): ": "Twoja zaobserwowana różnica (zdjęcie pozytywne minus negatywne): ",
        " points.": " p.p.",
        "The value describes this run only.": "Ta wartość opisuje tylko to podejście.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "Nie ukończono wszystkich 60 prób, dlatego dla tego podejścia nie oblicza się wartości do porównania.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "W co najmniej jednym warunku (rodzaju obrazu) jest mniej niż dwanaście ważnych ocen, dlatego dla tego podejścia nie oblicza się wartości do porównania.",
        "Judged rather pleasant, of your valid judgements": "Ocenione jako raczej przyjemne, spośród twoich ważnych ocen",
        "Before the symbol": "Przed znakiem",
        "Rather pleasant": "Raczej przyjemne",
        "Share": "Odsetek",
        "Positive photo": "Zdjęcie pozytywne",
        "Grey square": "Szary kwadrat",
        "Negative photo": "Zdjęcie negatywne",
        " of ": " z ",
        "Difference": "Różnica",
        "points": "p.p.",
        "positive minus negative photo": "zdjęcie pozytywne minus negatywne",
        "Valid judgements": "Ważne oceny",
        "of 60": "z 60",
        "No answer in time": "Brak odpowiedzi w limicie czasu",
        "Answers under 100 ms": "Odpowiedzi poniżej 100 ms",
        "Technically invalid trials (interruptions, display timing):": "Próby wykluczone z przyczyn technicznych (przerwania, czas wyświetlania):",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "Naciśnięcia przed pojawieniem się wzoru:",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "W warunku neutralnym pojawiał się szary kwadrat. Różnił się on więc od zdjęć także treścią i złożonością wizualną. Dla głównego wniosku liczy się porównanie zdjęć pozytywnych i negatywnych."
    })
} satisfies TaskRuntimeCopyEntry
