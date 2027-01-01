import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "Wypatrz paski",
        "Decide which way the stripes were tilted.": "Zdecyduj, w którą stronę były pochylone paski.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "Patrz na kropkę na środku. Potem na bardzo krótko pojawi się wzór w paski. Wybierz: pochylone w lewo albo pochylone w prawo. Jeśli nie masz pewności, i tak wybierz jedną stronę. Odpowiedz, gdy tylko pojawią się dwa przyciski odpowiedzi.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "Naciśnij F, jeśli paski były pochylone w lewo, a J, jeśli w prawo. Możesz też używać dwóch przycisków pod szarym polem.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Najpierw jest 8 prób treningowych. Po każdej zobaczysz, czy odpowiedź była poprawna. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "8 practice trials, then 60 trials in 2 blocks": "8 prób treningowych, potem 60 prób w 2 blokach"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Połóż urządzenie na stabilnej powierzchni. Podczas zadania nie zmieniaj jasności ani ustawień ekranu.",
        "Start 8 practice trials": "Rozpocznij 8 prób treningowych",
        "Skip task": "Pomiń zadanie",
        "Get ready …": "Przygotuj się…",
        "Practice trial ": "Próba treningowa ",
        " of 8": " z 8",
        "Trial ": "Próba ",
        " of 60": " z 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "Pochylone w lewo",
        "Tilted right": "Pochylone w prawo",
        "Correct": "Poprawnie",
        "Correct answer:": "Poprawna odpowiedź:",
        "No answer recorded.": "Nie zapisano odpowiedzi.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "Koniec treningu. Teraz 60 prób bez informacji o poprawności, z krótką przerwą po 30.",
        "Start 60 trials": "Rozpocznij 60 prób",
        "Short break. Continue when you are ready.": "Krótka przerwa. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas próby zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba się nie liczy. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Przejdź dalej, kiedy zechcesz.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "Aby przejść dalej, przywróć powiększenie z początku tego bloku.",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "Bodźce Gabora: kontrast i wykrywalność",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "Odsetek twoich poprawnych odpowiedzi na każdym z sześciu poziomów kontrastu. Przy dziesięciu odpowiedziach na poziom wartości mocno się wahają; to nie jest badanie wzroku.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "Do krzywej grupy potrzeba co najmniej 8 ważnych odpowiedzi na każdym poziomie kontrastu.",
        "The task was ended early.": "Zadanie zakończone przed czasem.",
        "Correct answers, mean of the six levels": "Poprawne odpowiedzi, średnia z sześciu poziomów",
        "chance level: 50 %": "poziom losowy: 50%",
        "Valid answers": "Ważne odpowiedzi",
        "of 60": "z 60",
        "No answer in time": "Brak odpowiedzi w limicie czasu",
        "Technical failures": "Usterki techniczne",
        "Your answers per nominal image contrast": "Twoje odpowiedzi według nominalnego kontrastu obrazu",
        "Contrast": "Kontrast",
        "Correct": "Poprawnie",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "Procenty opisują plik z obrazem (nominalny kontrast obrazu), a nie to, co dotarło do twoich oczu: ekran, jasność, odległość od ekranu i czas wyświetlania zmieniają to, co widać."
    })
} satisfies TaskRuntimeCopyEntry
