import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "Skreśl kółka",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Znajdź wszystkie kółka otwarte u góry i naciśnij każde z nich. Wybrane kółka pozostają skreślone. Postaraj się nie pominąć żadnego celu. Na koniec naciśnij „Gotowe”. Na każde pole masz najwyżej minutę.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Każde naciśnięcie skreśla jedno kółko; ponowne naciśnięcie nie usuwa skreślenia. Na dwóch polach głównych nie ma informacji, czy wybór był poprawny. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "1 pole treningowe (do 30 s), potem 2 pola główne (każde do 60 s)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Znajdź wszystkie zamknięte kółka (kółka bez luki) i naciśnij każde z nich. Wybrane kółka pozostają skreślone. Postaraj się nie pominąć żadnego celu. Na koniec naciśnij „Gotowe”. Na każde pole masz najwyżej minutę.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "Pola główne są szerokie. Jeśli używasz telefonu, obróć go do poziomu."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "Cel: otwarte u góry",
        "Target: closed": "Cel: zamknięte",
        "Not a target": "To nie jest cel",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Do tego zadania potrzebna jest mysz, touchpad, rysik albo ekran dotykowy.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "Najpierw pole treningowe z 12 kółkami (do 30 s), potem dwa pola główne po 60 kółek (każde do 60 s). Każde naciśnięte kółko pozostaje skreślone.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "Całe pole z kółkami musi być widoczne. Powiększ okno albo obróć urządzenie.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "Cele to zamknięte kółka, czyli kółka bez luki.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "Szerokie pole z kółkami wymaga więcej miejsca. Poszerz okno albo obróć urządzenie do poziomu.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        // the field
        "Practice": "Trening",
        "Field ": "Pole ",
        " of 2": " z 2",
        "Done": "Gotowe",
        "Search field": "Pole z kółkami",
        "The time for this field is up.": "Czas na to pole minął.",
        // the practice resolution
        "Resolution of the practice field": "Rozwiązanie pola treningowego",
        " of 4 targets found": " z 4 celów znaleziono",
        "target found": "znaleziony cel",
        "target left out": "pominięty cel",
        "circle marked without a target": "błędnie skreślone kółko",
        "Continue": "Dalej",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "Teraz dwa pola główne, już bez informacji, czy wybór był poprawny. Na koniec każdego pola naciśnij „Gotowe”; po 60 sekundach pole zakończy się samo.",
        "Start": "Rozpocznij",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "Krótka przerwa, najlepiej ok. 5 sekund. Przejdź dalej, kiedy zechcesz.",
        "Recommended pause: ": "Zalecana przerwa: ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "Pole treningowe zostało przerwane z przyczyn technicznych (strona była w tle albo zmienił się rozmiar okna, powiększenie lub orientacja ekranu). Zadanie trwa dalej, ale bez pokazania rozwiązania.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "To pole zostało przerwane z przyczyn technicznych (strona była w tle albo zmienił się rozmiar okna, powiększenie lub orientacja ekranu). Nie będzie zastąpione innym.",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        "Cancellation task: visualizing search paths": "Zadanie skreślania: ścieżki przeszukiwania",
        "You skipped the task. Your participation is counted.": "Zadanie pominięte. Twój udział został policzony.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "Your hit share over both fields:": "Twój odsetek trafień na obu polach:",
        "% of the targets (both fields with equal weight).": "% celów (oba pola z równą wagą).",
        "Only one field ended regularly. Its hit share:": "Tylko jedno pole zakończyło się bez przerwania. Odsetek trafień na tym polu:",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "% z 20 celów. Do podsumowania obu pól potrzebne są dwa pola zakończone bez przerwania.",
        "No field ended regularly, so there is no result for this run.": "Żadne pole nie zakończyło się bez przerwania, dlatego to podejście nie ma wyniku.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "Na żadnym z dwóch pól nie ma pominiętych celów. W tym zadaniu zdarza się to często (efekt sufitowy). Nadal wiele mówi kolejność twoich wyborów.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "Błędnie skreślone kółka:",
        "open on the left,": "z luką po lewej,",
        "open on the right.": "z luką po prawej.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "Ścieżka wyborów pokazuje kolejność twoich wyborów, a nie ruchy oczu. Te pola to własne opracowanie, a nie badanie kliniczne.",
        "Show larger": "Powiększ",
        "Show smaller": "Pomniejsz",
        // the legend of the path
        "first selection of a target": "pierwszy wybór celu",
        "circle marked without a target": "błędnie skreślone kółko",
        "revisit": "powrót",
        "target left out": "pominięty cel",
        // one field
        "Field ": "Pole ",
        "This field was not reached.": "To pole nie zostało rozpoczęte.",
        "This field was interrupted for technical reasons and is not evaluated.": "To pole zostało przerwane z przyczyn technicznych i nie wchodzi do analizy.",
        "Targets found": "Znalezione cele",
        "of 20": "z 20",
        "Targets left out": "Pominięte cele",
        "left ": "po lewej: ",
        " · right ": " · po prawej: ",
        "Side measure": "Różnica lewo − prawo",
        "left out on the left − on the right": "pominięte po lewej − pominięte po prawej",
        "Marked without a target": "Błędne skreślenia",
        "of 40": "z 40",
        "Revisits": "Powroty",
        "immediately ": "od razu: ",
        " · later ": " · później: ",
        "Presses beside the circles": "Naciśnięcia obok kółek",
        "Time": "Czas",
        "ended with “Done”": "zakończone przyciskiem „Gotowe”",
        "ended after 60 s (no time to completion)": "zakończone po 60 s (brak czasu ukończenia)",
        "First search side": "Początek szukania",
        "left": "po lewej",
        "right": "po prawej",
        "not determinable": "nie da się określić",
        // the playback of the path
        "Step back": "Krok wstecz",
        "Step forward": "Krok do przodu",
        "Play": "Odtwórz",
        "Pause": "Wstrzymaj",
        "Show all": "Pokaż wszystko",
        "Step ": "Krok ",
        " of ": " z ",
        "Further presses not in the record:": "Dalsze naciśnięcia, których nie zapisano:",
        "All steps as a list": "Wszystkie kroki jako lista",
        "Row ": "Wiersz ",
        ", column ": ", kolumna ",
        "target, first selection": "cel, pierwszy wybór",
        "no target, marked": "błędne skreślenie",
        "revisit (immediately)": "powrót (od razu)",
        "revisit (later)": "powrót (później)",
        "beside the circles": "obok kółek",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "Nie ma jeszcze ukończonych pól głównych.",
        "Cell map": "Mapa pozycji",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "Kolumna ",
        "no target": "brak celu",
        "For this summary, two regularly ended fields per person are needed.": "Do tego podsumowania każda osoba potrzebuje dwóch pól zakończonych bez przerwania.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "Odsetek celów znalezionych na każdej pozycji siatki (%), na obu polach osób, które mają dwa pola zakończone bez przerwania; n = liczba celów, które były w tym miejscu. Na pustych pozycjach nie było celu.",
        "Search paths (anonymous)": "Ścieżki przeszukiwania (anonimowo)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "Pojedyncze ścieżki można pokazać, gdy co najmniej 3 osoby mają pole zakończone bez przerwania.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "Ścieżka przeszukiwania",
        "Choose": "Wybierz",
        "Choose a search path to show it. Nothing is shown before.": "Wybierz ścieżkę, aby ją pokazać. Wcześniej nic nie widać.",
        "This field did not end regularly.": "To pole zostało przerwane.",
        "The selection path shows the order of the selections, not eye movements.": "Ścieżka wyborów pokazuje kolejność wyborów, a nie ruchy oczu.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "Poza listą (jej długość jest ograniczona): "
    })
} satisfies TaskRuntimeCopyEntry
