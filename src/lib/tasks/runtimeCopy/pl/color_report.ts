import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "Kolory w pamięci",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "Zapamiętaj kolory i ich położenie. Po krótkiej przerwie jedno miejsce zostanie wyróżnione. Wskaż na kole barw jak najdokładniej kolor, który tam był, i potwierdź wybór. Dokładność jest ważniejsza niż szybkość. Masz na to do 8 sekund.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "Najpierw wypróbujesz koło barw, potem jest 6 prób treningowych. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "1 przykład, 6 prób treningowych, potem 48 prób w 2 blokach"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "W tym zadaniu trzeba rozróżniać kolory. Możesz pominąć zadanie.",
        "Start": "Rozpocznij",
        "Skip task": "Pomiń zadanie",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "Wypróbuj koło barw. Szukany kolor pozostaje tu widoczny. Wskaż myszą lub palcem pasujący odcień, a potem wybierz „Potwierdź kolor”.",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "Możesz też przeciągać wzdłuż pierścienia. Na klawiaturze klawisze strzałek przesuwają wybór od góry koła małymi krokami, a z klawiszem Shift większymi. Klawisz Enter lub spacja potwierdza wybór.",
        "Get ready …": "Przygotuj się…",
        "Try-out": "Przykład",
        "Practice": "Trening",
        "Block ": "Blok ",
        " of 2": " z 2",
        "Colour wheel": "Koło barw",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "Klawisze strzałek wybierają kolor, klawisz Enter lub spacja potwierdza.",
        "Confirm colour": "Potwierdź kolor",
        "Target": "Szukany kolor",
        "Your colour": "Twój kolor",
        "Deviation: ": "Odchylenie: ",
        "° on the colour wheel": "° na kole barw",
        "No confirmed colour recorded": "Nie zapisano potwierdzonego koloru",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "Wybierz kolor na kole i potwierdź go w ciągu 8 sekund.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "Teraz 6 prób treningowych w tempie właściwego zadania. Po każdej zobaczysz szukany kolor, swój kolor i odchylenie.",
        "Start practice": "Rozpocznij trening",
        "Now 48 trials follow. You will get a summary only at the end.": "Teraz 48 prób. Podsumowanie pojawi się dopiero na końcu.",
        "Short break. Continue when you are ready.": "Krótka przerwa. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas próby zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba się nie liczy. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Przejdź dalej, kiedy zechcesz.",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "Ciągłe odtwarzanie koloru: dwa lub sześć kolorów",
        "Continuous colour report: two or four colours": "Ciągłe odtwarzanie koloru: dwa lub cztery kolory",
        "You skipped the task. Your participation is counted.": "Zadanie pominięte. Twój udział został policzony.",
        "Your additional deviation with 6 colours is": "Twoje dodatkowe odchylenie przy 6 kolorach wynosi",
        "Your additional deviation with 4 colours is": "Twoje dodatkowe odchylenie przy 4 kolorach wynosi",
        ": the mean deviation on the colour wheel with six colours minus that with two.": ": średnie odchylenie na kole barw przy sześciu kolorach minus średnie odchylenie przy dwóch.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": ": średnie odchylenie na kole barw przy czterech kolorach minus średnie odchylenie przy dwóch.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "To opis tego podejścia. Krótkie podejście nie pokazuje, że pamięć ma stałą liczbę miejsc.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "Do porównania potrzeba co najmniej 16 potwierdzonych, technicznie ważnych odpowiedzi przy dwóch kolorach i 16 przy sześciu.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "Do porównania potrzeba co najmniej 16 potwierdzonych, technicznie ważnych odpowiedzi przy dwóch kolorach i 16 przy czterech.",
        "Additional deviation with 6 colours": "Dodatkowe odchylenie przy 6 kolorach",
        "Additional deviation with 4 colours": "Dodatkowe odchylenie przy 4 kolorach",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "zadanie pominięte",
        "fewer than 16 valid answers with 2 or 6 colours": "mniej niż 16 ważnych odpowiedzi przy 2 lub 6 kolorach",
        "fewer than 16 valid answers with 2 or 4 colours": "mniej niż 16 ważnych odpowiedzi przy 2 lub 4 kolorach",
        "6 minus 2 colours": "6 kolorów minus 2 kolory",
        "4 minus 2 colours": "4 kolory minus 2 kolory",
        "2 colours": "2 kolory",
        "6 colours": "6 kolorów",
        "4 colours": "4 kolory",
        "mean deviation; valid": "średnie odchylenie; ważne odpowiedzi:",
        "of 24": "z 24",
        "Your answers by the size of the deviation (share of your valid answers)": "Twoje odpowiedzi według wielkości odchylenia (odsetek twoich ważnych odpowiedzi)",
        "Deviation": "Odchylenie",
        "Omissions:": "Pominięcia:",
        "(2 colours),": "(2 kolory),",
        "(6 colours); technically invalid:": "(6 kolorów); próby wykluczone z przyczyn technicznych:",
        "(4 colours); technically invalid:": "(4 kolory); próby wykluczone z przyczyn technicznych:",
        "(6 colours).": "(6 kolorów).",
        "(4 colours).": "(4 kolory).",
        "Degrees refer to the colour wheel, not to visual angle.": "Stopnie odnoszą się do koła barw, a nie do kąta widzenia."
    })
} satisfies TaskRuntimeCopyEntry
