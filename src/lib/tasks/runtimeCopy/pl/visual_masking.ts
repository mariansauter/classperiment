import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "Rozpoznawanie krótko widocznych kształtów",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "Patrz na kropkę na środku. Na krótko pojawi się litera T. Zapamiętaj, w którą stronę jest zwrócona jej poprzeczka. Potem mogą pojawić się linie. Następnie wybierz pasującą literę T. Odpowiadaj także wtedy, gdy nie masz pewności.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "Cztery pola odpowiedzi pokazują literę T w czterech kierunkach: 1 w górę, 2 w prawo, 3 w dół, 4 w lewo. Naciśnij cyfrę na klawiaturze albo pole na ekranie; masz na to do 2 sekund i liczy się pierwszy wybór.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Najpierw jest 8 prób treningowych, w których zobaczysz, czy odpowiedź była poprawna. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "8 practice trials, then 64 trials in 2 blocks": "8 prób treningowych, potem 64 próby w 2 blokach"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "Litera T (poprzeczka w górę)",
        "Lines that may follow": "Linie, które mogą pojawić się potem",
        // the answer fields (the specification's labels)
        "up": "w górę",
        "right": "w prawo",
        "down": "w dół",
        "left": "w lewo",
        "Answer fields": "Pola odpowiedzi",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Połóż urządzenie na stabilnej powierzchni. Podczas zadania nie zmieniaj jasności ani ustawień ekranu.",
        "Start 8 practice trials": "Rozpocznij 8 prób treningowych",
        "Skip task": "Pomiń zadanie",
        "Get ready …": "Przygotuj się…",
        "Practice trial ": "Próba treningowa ",
        " of 8": " z 8",
        "Trial ": "Próba ",
        " of 64": " z 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "Pasuje",
        "This T was shown": "Pokazana litera T",
        "This T was shown:": "Pokazana litera T:",
        "No answer recorded": "Nie zapisano odpowiedzi",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "To koniec treningu. Teraz 64 próby z krótką przerwą po 32, już bez informacji, czy odpowiedź była poprawna.",
        "Start 64 trials": "Rozpocznij 64 próby",
        "Short break. Continue when you are ready.": "Krótka przerwa. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Krótko widocznej litery nie udało się teraz wyświetlić dostatecznie dokładnie. Zamknij inne aktywne okna albo wypróbuj zadanie na innym urządzeniu.",
        "Turn off power-saving mode.": "Wyłącz tryb oszczędzania energii.",
        "Try again": "Spróbuj ponownie",
        "Skip today": "Pomiń dzisiaj",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Krótko widoczna litera wyświetlała się przed chwilą nieregularnie. Zamknij inne okna, wyłącz tryb oszczędzania energii i pozostaw tę stronę na pierwszym planie.",
        "Continue when you are ready.": "Przejdź dalej, kiedy zechcesz.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas próby zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba się nie liczy. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Przejdź dalej, kiedy zechcesz.",
        "To continue, set the zoom back to how it was when this block began.": "Aby przejść dalej, przywróć powiększenie z początku tego bloku.",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "Maskowanie wzrokowe: wsteczna maska ze wzoru",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "Correct identifications without a mask:": "Poprawne rozpoznania bez maski:",
        ", with the mask right after the T (ISI 0):": ", z maską zaraz po literze T (ISI 0):",
        ". Your difference:": ". Twoja różnica:",
        "points. The values describe this run only.": "p.p. Wartości opisują tylko to podejście.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "Ekran wyświetlał mniej niż 50 klatek na sekundę, dlatego krótko widocznej litery T nie dało się pokazać dostatecznie dokładnie i zadanie zakończyło się przed czasem.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "Do porównania potrzeba w każdym warunku co najmniej 12 ważnych odpowiedzi, w tym co najmniej 2 dla każdego kierunku.",
        "The task was ended early.": "Zadanie zakończone przed czasem.",
        "Difference": "Różnica",
        "points": "p.p.",
        "without a mask minus ISI 0": "bez maski minus ISI 0",
        "Valid answers": "Ważne odpowiedzi",
        "of": "z",
        "No answer in time": "Brak odpowiedzi w limicie czasu",
        "Technical failures": "Usterki techniczne",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "Twoje odpowiedzi w każdym warunku: odsetek poprawnych, ważne odpowiedzi spośród pokazanych prób, brak odpowiedzi w ciągu 2 sekund, próby wykluczone z przyczyn technicznych (ISI: odstęp od zniknięcia litery T do maski).",
        "Condition": "Warunek",
        "Correct": "Poprawnie",
        "Valid": "Ważne",
        "No answer": "Brak odpowiedzi",
        "Technical": "Techniczne",
        "No mask": "Bez maski",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "Przy czterech możliwych odpowiedziach samo zgadywanie daje ok. 25% poprawnych. Odsetek w danym warunku to średnia z czterech kierunków; odpowiedzi po upływie 2 sekund i próby wykluczone z przyczyn technicznych się nie liczą."
    })
} satisfies TaskRuntimeCopyEntry
