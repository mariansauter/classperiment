import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "Dwa słowa i kropka",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Patrz na znak na środku. Potem pojawią się dwa słowa. Gdy tylko pojawi się kropka, określ jak najszybciej i jak najdokładniej, czy jest po lewej, czy po prawej. Słów nie trzeba oceniać.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "Naciśnij F lub lewy przycisk, gdy kropka jest po lewej, a J lub prawy przycisk, gdy jest po prawej. Masz na to najwyżej 1,5 sekundy; liczy się pierwsze naciśnięcie.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Najpierw trening: 8 prób, po każdej zobaczysz, czy odpowiedź była poprawna. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "8 practice trials, then 96 trials in 2 blocks": "8 prób treningowych, potem 96 prób w 2 blokach",
        // the example on the instructions page
        "Two words": "Dwa słowa",
        "Then a dot: here on the left": "Potem kropka: tutaj po lewej",
        "left": "lewo",
        "right": "prawo"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "Dwa słowa",
        "Then a dot: here on the left": "Potem kropka: tutaj po lewej",
        // the answer areas (the specification's sides)
        "left": "lewo",
        "right": "prawo",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Patrz na znak na środku. Potem pojawią się dwa słowa. Gdy tylko pojawi się kropka, określ jak najszybciej i jak najdokładniej, czy jest po lewej, czy po prawej. Słów nie trzeba oceniać.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "Naciśnij F lub lewy przycisk, gdy kropka jest po lewej, a J lub prawy przycisk, gdy jest po prawej.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "Niektóre słowa dotyczą lęku, konfliktu i bólu. Możesz pominąć to zadanie.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        // the status line
        "Get ready …": "Przygotuj się…",
        "Practice trial ": "Próba treningowa ",
        " of 8": " z 8",
        "Trial ": "Próba ",
        " of 96": " z 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "Poprawnie",
        "The dot was on the left.": "Kropka była po lewej.",
        "The dot was on the right.": "Kropka była po prawej.",
        "No answer recorded": "Nie zapisano odpowiedzi",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "Koniec treningu. Teraz 96 prób w dwóch blokach, z krótką przerwą po 48. Nie zobaczysz już, czy odpowiedź była poprawna.",
        "Start 96 trials": "Rozpocznij 96 prób",
        "Short break. Continue when you are ready.": "Krótka przerwa. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "Zakończ zadanie w tym miejscu",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "Zakończyć zadanie w tym miejscu? Twoje dotychczasowe odpowiedzi są zapisane, ale z tej rundy nie da się wtedy obliczyć różnicy.",
        "Continue the task": "Wróć do zadania",
        "End the task": "Zakończ zadanie",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "Ustaw stronę tak, żeby szare pole z obydwoma przyciskami było widoczne w całości, a potem przejdź dalej.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas próby zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba się nie liczy. Trzymaj urządzenie nieruchomo. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Trzymaj urządzenie nieruchomo. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Przejdź dalej, kiedy zechcesz.",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "Emocjonalne zadanie dot-probe: demonstracja metody",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "You ended the task early. This round gives no difference value.": "Zadanie zakończone przed czasem. Z tej rundy nie da się obliczyć różnicy.",
        "Your difference in this round:": "Twoja różnica w tej rundzie:",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(kropka w miejscu słowa neutralnego minus kropka w miejscu słowa emocjonalnego). Opisuje tylko tę jedną rundę i nic nie mówi o osobistej skłonności do lęku.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "Do porównania potrzeba co najmniej 16 ważnych poprawnych odpowiedzi w każdej z czterech kombinacji. W jednej z nich jest ich za mało.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "Do obliczenia wartości dla obu bloków potrzeba co najmniej 8 ważnych poprawnych odpowiedzi w każdej kombinacji i w każdym bloku.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "W każdej parze jedno słowo było emocjonalne (negatywne), a drugie neutralne. Próby zgodne: kropka pojawiała się tam, gdzie wcześniej było słowo emocjonalne. Próby niezgodne: kropka pojawiała się tam, gdzie wcześniej było słowo neutralne. Oba rodzaje prób były tak samo częste. Dodatnia różnica oznacza, że w tej rundzie reakcje na kropkę w miejscu słowa emocjonalnego były szybsze; zero i wartości ujemne to równie prawidłowe wyniki.",
        "Difference": "Różnica",
        "incongruent minus congruent": "niezgodne minus zgodne",
        "Block 1": "Blok 1",
        "Block 2": "Blok 2",
        "Block 1 (ms)": "Blok 1 (ms)",
        "Block 2 (ms)": "Blok 2 (ms)",
        "difference in block 1": "różnica w bloku 1",
        "difference in block 2": "różnica w bloku 2",
        "Correct answers": "Poprawne odpowiedzi",
        "of": "z",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "Twoja mediana czasu reakcji w każdej kombinacji (poprawne odpowiedzi w czasie od 150 do 1500 ms), liczba ważnych odpowiedzi wśród pokazanych prób i mediany obu bloków. Wartość dla prób zgodnych to średnia z dwóch pierwszych wierszy, dla niezgodnych – z dwóch ostatnich.",
        "Combination": "Kombinacja",
        "Median": "Mediana",
        "Valid": "Ważne",
        "Emotional left, dot left": "Emocjonalne po lewej, kropka po lewej",
        "Emotional right, dot right": "Emocjonalne po prawej, kropka po prawej",
        "Emotional left, dot right": "Emocjonalne po lewej, kropka po prawej",
        "Emotional right, dot left": "Emocjonalne po prawej, kropka po lewej",
        "congruent": "zgodne",
        "incongruent": "niezgodne",
        "Correct answers when the dot was at the emotional word:": "Poprawne odpowiedzi, gdy kropka była w miejscu słowa emocjonalnego:",
        ", at the neutral word:": ", w miejscu słowa neutralnego:",
        ". Errors:": ". Błędy:",
        ", no answer within 1.5 seconds:": ", brak odpowiedzi w ciągu 1,5 sekundy:",
        ", too early (under 150 ms):": ", za wcześnie (poniżej 150 ms):",
        ", technically disturbed:": ", wykluczone z przyczyn technicznych:"
    })
} satisfies TaskRuntimeCopyEntry
