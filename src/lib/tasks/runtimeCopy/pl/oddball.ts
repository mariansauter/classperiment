import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "Kwadrat czy romb?",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "Na środku raz po raz pojawia się kształt: kwadrat albo romb (kwadrat stojący na wierzchołku). Wskaż jak najszybciej i jak najdokładniej, który kształt widzisz: F – kwadrat, J – romb. Trzymaj jeden palec wskazujący na klawiszu F, a drugi na J. Nie odpowiadaj myszą ani touchpadem. Na telefonie lub tablecie naciskaj lewe lub prawe pole pod obrazem i trzymaj nad każdym polem osobny palec (na telefonie oba kciuki). Kształt jest widoczny, dopóki nie odpowiesz, najdłużej 1,5 sekundy. Liczy się pierwsze naciśnięcie.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Na początku jest 8 prób treningowych; po każdej zobaczysz, czy odpowiedź była poprawna. Potem są dwie części po 84 próby, a między nimi krótka przerwa. Całe zadanie trwa ok. 4 minut.",
        "8 practice trials, then 2 parts of 84 trials each": "8 prób treningowych, potem 2 części po 84 próby"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "Kwadrat: klawisz F lub lewe pole",
        "Diamond: key J or right field": "Romb: klawisz J lub prawe pole",
        // the answer fields
        "Square": "Kwadrat",
        "Diamond": "Romb",
        // the progress line
        "Get ready …": "Przygotuj się…",
        "Practice · trial ": "Trening · Próba ",
        " of 8": " z 8",
        "Part ": "Część ",
        " of 2 · trial ": " z 2 · Próba ",
        " of 84": " z 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "Na środku raz po raz pojawia się kształt: kwadrat albo romb (kwadrat stojący na wierzchołku). Wskaż jak najszybciej i jak najdokładniej, który kształt widzisz: F – kwadrat, J – romb. Trzymaj jeden palec wskazujący na klawiszu F, a drugi na J. Nie odpowiadaj myszą ani touchpadem. Na telefonie lub tablecie naciskaj lewe lub prawe pole pod obrazem i trzymaj nad każdym polem osobny palec (na telefonie oba kciuki). Kształt jest widoczny, dopóki nie odpowiesz, najdłużej 1,5 sekundy. Liczy się pierwsze naciśnięcie.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Na początku jest 8 prób treningowych; po każdej zobaczysz, czy odpowiedź była poprawna. Potem są dwie części po 84 próby, a między nimi krótka przerwa. Całe zadanie trwa ok. 4 minut.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "Koniec treningu. Poprawne odpowiedzi: ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " z 8. Teraz zaczyna się część 1: 84 próby. Od tej chwili komunikat pojawia się tylko wtedy, gdy naciśniesz niewłaściwy klawisz albo odpowiesz za wcześnie lub za wolno.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "W części głównej nie odpowiadaj myszą, touchpadem ani rysikiem. Na laptopie używaj klawiszy F i J (na każdym jeden palec wskazujący), a na telefonie lub tablecie trzymaj nad każdym polem jeden palec.",
        "Start part 1": "Rozpocznij część 1",
        "Repeat practice": "Powtórz trening",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "Przerwa. Część 1 z 2 zakończona. Przejdź dalej, kiedy zechcesz.",
        "Start part 2": "Rozpocznij część 2",
        "Done – thank you!": "Gotowe. Dziękujemy!",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "Poprawnie",
        "Wrong key – that was the square (F)": "Niewłaściwy klawisz: to był kwadrat (F)",
        "Wrong key – that was the diamond (J)": "Niewłaściwy klawisz: to był romb (J)",
        "Wrong key": "Niewłaściwy klawisz",
        "Too slow": "Za wolno",
        "Too early": "Za wcześnie",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "Zadanie jest wstrzymane.",
        "The last trial does not count.": "Ostatnia próba się nie liczy.",
        "Resume": "Wznów",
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
        "Oddball task: rare and frequent shapes": "Zadanie oddball: rzadkie i częste kształty",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "You ended the task early. This round gives no difference value.": "Zadanie zakończone przed czasem. Z tej rundy nie da się obliczyć różnicy.",
        "It does not count towards the class result.": "Ta runda nie wchodzi do wyniku grupy.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "Częsty kształt",
        "Rare shape": "Rzadki kształt",
        "Your difference": "Twoja różnica",
        "Right after a change of shape": "Zaraz po zmianie kształtu",
        "varies a lot: fewer trials": "mocno się waha: mniej prób",
        "Wrong key: frequent / rare": "Niewłaściwy klawisz: częsty / rzadki",
        "Too slow / too early": "Za wolno / za wcześnie",
        "missing": "brak",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "Do obliczenia twojej różnicy potrzeba więcej ważnych odpowiedzi: w obu częściach co najmniej 10 poprawnych odpowiedzi na rzadki kształt i 40 na częsty, każda w czasie od 150 ms do 1,5 s.",
        "Averaged over both parts, you answered the same shape ": "Średnio w obu częściach twoje reakcje na ten sam kształt były o ",
        " ms more slowly when it was rare than when it was frequent.": " ms wolniejsze, gdy pojawiał się rzadko, niż gdy pojawiał się często.",
        " ms faster when it was rare than when it was frequent.": " ms szybsze, gdy pojawiał się rzadko, niż gdy pojawiał się często.",
        "You answered the same shape just as fast whether it was rare or frequent.": "Twoje reakcje na ten sam kształt były tak samo szybkie, gdy pojawiał się rzadko i gdy pojawiał się często.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "Ponad jedna dziesiąta twoich odpowiedzi została podana myszą, touchpadem lub rysikiem. Wtedy każda zmiana kształtu wymaga ruchu do drugiego pola, a rzadki kształt prawie zawsze pojawia się po tym drugim. Twoja różnica zawiera więc także czas tego ruchu.",
        "That is why it does not count towards the class result.": "Dlatego nie wchodzi ona do wyniku grupy.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "W części 1 rzadki był kwadrat, w części 2 romb.",
        "In part 1 the diamond was rare, in part 2 the square.": "W części 1 rzadki był romb, w części 2 kwadrat.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "To była powtórka na tym urządzeniu. Widzisz tu swoje wartości, ale do wyniku grupy wchodzi tylko pierwsza runda."
    })
} satisfies TaskRuntimeCopyEntry
