import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "Litery w mgnieniu oka",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "Patrz na środek ekranu. Za chwilę na bardzo krótko pojawi się pole z trzema wierszami. Zapamiętaj jak najwięcej z całego pola. Dopiero potem strzałka pokaże, który wiersz trzeba podać. Wpisz jego",
        "four letters": "cztery litery",
        "three letters": "trzy litery",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "od lewej do prawej. Jeśli którejś nie pamiętasz, wybierz „Nie wiem”. Potwierdź wiersz; masz na to do",
        "seconds for this.": "sekund.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "Naciskaj litery na panelu albo wpisuj je na klawiaturze: ? oznacza „Nie wiem”, Backspace usuwa, Enter potwierdza. Aby poprawić literę, naciśnij jej miejsce.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Najpierw trzy przykłady, w których pole pozostaje widoczne, potem 6 prób treningowych. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 przykłady, 6 prób treningowych, potem 36 prób w 3 blokach"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "Połóż urządzenie tak, żeby się nie ruszało. Podczas zadania nie zmieniaj jasności ani ustawień ekranu.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "Najpierw trzy przykłady, w których pole pozostaje widoczne, potem 6 prób treningowych i 36 prób w 3 blokach.",
        "Start the examples": "Rozpocznij przykłady",
        "Skip task": "Pomiń zadanie",
        // the status line
        "Get ready …": "Przygotuj się…",
        "Example ": "Przykład ",
        " of 3": " z 3",
        "Practice ": "Próba treningowa ",
        " of 6": " z 6",
        "Block ": "Blok ",
        "Trial ": "Próba ",
        " of 36": " z 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "Strzałka wskazuje górny wiersz. Wpisz jego cztery litery od lewej do prawej, a potem potwierdź.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "Strzałka wskazuje środkowy wiersz. Wpisz jego cztery litery od lewej do prawej, a potem potwierdź.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "Strzałka wskazuje dolny wiersz. Wpisz jego cztery litery od lewej do prawej, a potem potwierdź.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "Strzałka wskazuje górny wiersz. Wpisz jego trzy litery od lewej do prawej, a potem potwierdź.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "Strzałka wskazuje środkowy wiersz. Wpisz jego trzy litery od lewej do prawej, a potem potwierdź.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "Strzałka wskazuje dolny wiersz. Wpisz jego trzy litery od lewej do prawej, a potem potwierdź.",
        " of 3 letters in the right position.": " z 3 liter na właściwym miejscu.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "W przykładach pole pozostaje widoczne i nie ma limitu czasu. Później pole pojawia się tylko na bardzo krótko, a strzałka dopiero po nim.",
        " of 4 letters in the right position.": " z 4 liter na właściwym miejscu.",
        "Next": "Dalej",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "Górny wiersz",
        "Middle row": "Środkowy wiersz",
        "Bottom row": "Dolny wiersz",
        "Answer positions": "Miejsca na litery",
        "Position ": "Miejsce ",
        "empty": "puste",
        "right position": "właściwe miejsce",
        "not right": "błędnie",
        // the letter pad
        "Letter pad": "Panel liter",
        "Don’t know": "Nie wiem",
        "Confirm row": "Potwierdź wiersz",
        // the practice feedback
        "Correct row": "Poprawny wiersz",
        "Your answer": "Twoja odpowiedź",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "Teraz 6 prób treningowych w prawdziwym tempie: pole pojawia się tylko na bardzo krótko, a po nim strzałka. Po każdej próbie zobaczysz na chwilę poprawny wiersz i swoją odpowiedź.",
        "Start practice": "Rozpocznij trening",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "Teraz 36 prób. W każdej próbie wpisz tylko wskazany wiersz. W tej części poprawne odpowiedzi nie są pokazywane.",
        "Start": "Rozpocznij",
        "Short break. Continue when you are ready.": "Krótka przerwa. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Krótko widocznego pola nie udało się teraz wyświetlić dostatecznie dokładnie. Zamknij inne aktywne okna albo wypróbuj zadanie na innym urządzeniu.",
        "Turn off power-saving mode.": "Wyłącz tryb oszczędzania energii.",
        "Try again": "Spróbuj ponownie",
        "Skip today": "Pomiń dzisiaj",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Przejdź dalej, kiedy zechcesz.",
        "To continue, set the zoom back to how it was when this block began.": "Aby przejść dalej, przywróć powiększenie z początku tego bloku.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "Gotowe. Teraz można wspólnie obejrzeć wyniki."
    }),
    summary: section({
        "Sperling partial report: cue delay": "Odtwarzanie częściowe Sperlinga: opóźnienie wskazówki",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "Letters in the right position: with the immediate cue": "Litery na właściwym miejscu: ze wskazówką natychmiastową",
        ", with the cue after 1 second": ", ze wskazówką po 1 sekundzie",
        ". Your difference:": ". Twoja różnica:",
        "points. The values describe this run only.": "p.p. Te wartości opisują tylko to podejście.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "Ekran wyświetlał mniej niż 50 klatek na sekundę. Krótko widocznego pola nie dało się więc pokazać dostatecznie dokładnie i zadanie zakończyło się przed czasem.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "Do porównania potrzeba co najmniej 12 technicznie ważnych prób dla każdego czasu wskazówki, w tym co najmniej 3 dla każdego wiersza.",
        "The task was ended early.": "Zadanie zakończone przed czasem.",
        "Advantage of the immediate cue": "Przewaga natychmiastowej wskazówki",
        "points": "p.p.",
        "immediately minus after 1 second": "natychmiast minus po 1 sekundzie",
        "Cue immediately": "Wskazówka natychmiast",
        "Cue after 1 second": "Wskazówka po 1 sekundzie",
        "letters in the right position; valid trials": "litery na właściwym miejscu; ważne próby:",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " z ",
        "of": "z",
        "Technical failures": "Usterki techniczne",
        "Letters in the right position per row (valid trials in brackets)": "Litery na właściwym miejscu w każdym wierszu (w nawiasach ważne próby)",
        "Row": "Wiersz",
        "Top row": "Górny wiersz",
        "Middle row": "Środkowy wiersz",
        "Bottom row": "Dolny wiersz",
        "Of your valid trials – deadline passed:": "Spośród twoich ważnych prób – po czasie:",
        "; all positions empty:": "; wszystkie miejsca puste:",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "Ustawienia tego podejścia: litery widoczne przez",
        "ms;": "ms;",
        "letters per row;": "litery w wierszu;",
        "seconds to answer.": "sekund na odpowiedź.",
        "; empty positions:": "; puste miejsca:",
        "%; “Don’t know”:": "%; „Nie wiem”:",
        "A letter counts only at its original position.": "Litera liczy się tylko na swoim pierwotnym miejscu."
    })
} satisfies TaskRuntimeCopyEntry
