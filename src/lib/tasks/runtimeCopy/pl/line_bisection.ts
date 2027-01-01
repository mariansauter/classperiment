import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "Zaznacz środek",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Zaznacz jak najdokładniej środek linii. Kliknij to miejsce albo dotknij go jeden raz. Przy wszystkich liniach używaj tej samej ręki i zaznaczaj w ten sam sposób. Liczy się twoje oszacowanie; nie musisz się szczególnie spieszyć.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "Przed każdą linią naciśnij „Pokaż” i puść przycisk; po chwili pojawi się linia, widoczna najwyżej przez 10 sekund. Liczy się tylko pierwsze kliknięcie lub dotknięcie linii i nie można go poprawić. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Zaznacz jak najdokładniej środek linii. Dotknij tego miejsca albo je kliknij; pojawi się znacznik. Możesz go przeciągnąć albo dotknąć linii jeszcze raz, aby go przesunąć. Potem wybierz „Potwierdź”. Przy wszystkich liniach używaj tej samej ręki i zaznaczaj w ten sam sposób. Liczy się twoje oszacowanie; nie musisz się szczególnie spieszyć.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "Przed każdą linią naciśnij „Pokaż” i puść przycisk; po chwili pojawi się linia, widoczna do pierwszego dotknięcia lub kliknięcia, najwyżej przez 10 sekund. Potem masz do 20 sekund na potwierdzenie. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "4 practice lines, then 24 lines": "4 linie treningowe, potem 24 linie"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Do tego zadania potrzebujesz myszy, touchpada, rysika albo ekranu dotykowego.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "Przed każdą linią naciśnij „Pokaż” i puść przycisk; po chwili pojawi się linia. Zaznacz jej środek jednym kliknięciem lub dotknięciem. Najpierw 4 linie treningowe, potem 24 linie.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "Przed każdą linią naciśnij „Pokaż” i puść przycisk; po chwili pojawi się linia. Dotknij jej środka albo go kliknij. Pojawi się znacznik; możesz go przesunąć, a potem wybierz „Potwierdź”. Najpierw 4 linie treningowe, potem 24 linie.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        // the status line
        "Practice ": "Trening ",
        " of 4": " z 4",
        "Line ": "Linia ",
        " of 24": " z 24",
        "Marking recorded": "Zaznaczenie zapisane",
        "No marking recorded": "Nie zapisano zaznaczenia",
        "Click or tap directly on the line": "Kliknij samą linię albo jej dotknij",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "Przewiń stronę albo zmniejsz powiększenie, tak aby było widać całe szare pole, a potem jeszcze raz naciśnij „Pokaż”.",
        // the field and its button (also the preview on the instructions page)
        "Task field": "Pole zadania",
        "Ready": "Pokaż",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "Dotknij linii, w razie potrzeby przesuń znacznik, a potem potwierdź.",
        "Confirm": "Potwierdź",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "Teraz 24 linie. Nie zobaczysz informacji o dokładności.",
        "Start": "Rozpocznij",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu, gdy linia była widoczna. Ta linia się nie liczy. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle, gdy linia była widoczna. Ta linia się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "Bisekcja linii: środek i odchylenie w bok",
        "You skipped the task. Your participation is counted.": "Zadanie pominięte. Twój udział został policzony.",
        "Your mean deviation from the true middle:": "Twoje średnie odchylenie od rzeczywistego środka:",
        "% of the line length": "% długości linii",
        "(a leftward deviation in this round).": "(w tej rundzie odchylenie w lewo).",
        "(a rightward deviation in this round).": "(w tej rundzie odchylenie w prawo).",
        "(no lateral deviation in this round).": "(w tej rundzie bez odchylenia w bok).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "Ten wynik opisuje tylko to podejście. Nie świadczy ani o zaniedbywaniu jednej strony przestrzeni, ani o żadnej innej właściwości neuropsychologicznej.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "Brak pełnego wyniku w tym podejściu: dla każdego połączenia długości i położenia linii potrzeba co najmniej 3 z 4 ważnych zaznaczeń, w tym co najmniej jednego po przycisku „Pokaż” po lewej i jednego po przycisku „Pokaż” po prawej.",
        "Signed deviation": "Odchylenie ze znakiem",
        "of the line length; minus = left": "długości linii; minus = w lewo",
        "Absolute inaccuracy": "Niedokładność bezwzględna",
        "of the line length, without direction": "długości linii, bez kierunku",
        "120 px lines": "Linie 120 px",
        "180 px lines": "Linie 180 px",
        "240 px lines": "Linie 240 px",
        "signed deviation": "odchylenie ze znakiem",
        "Valid markings:": "Ważne zaznaczenia:",
        "of 24; no marking within 10 s:": "z 24; brak zaznaczenia w ciągu 10 s:",
        "; technically interrupted:": "; przerwane z przyczyn technicznych:",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "Procenty odnoszą się do długości danej linii na twoim ekranie; piksele ekranu to nie centymetry."
    })
} satisfies TaskRuntimeCopyEntry
