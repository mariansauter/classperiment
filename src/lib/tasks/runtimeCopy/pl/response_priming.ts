import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "Strzałki i wzory",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "W każdej próbie nad środkiem ekranu lub pod nim pojawia się duża strzałka. Określ jak najszybciej i jak najdokładniej, w którą stronę wskazuje: F – lewo, J – prawo. Na telefonie naciskaj lewe lub prawe pole pod obrazem.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "Patrz cały czas na środek. Tuż przed dużą strzałką za każdym razem na chwilę pojawia się tam mała strzałka, a po niej często wzór z kresek. Mała strzałka nie mówi, w którą stronę wskaże duża. Reaguj tylko na dużą strzałkę.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "Na początku jest 12 prób treningowych; po każdej zobaczysz, czy odpowiedź była poprawna. Potem jest 168 prób w dwóch blokach z krótką przerwą, a na koniec krótka część o małej strzałce: 24 próby. Całe zadanie trwa ok. 6 minut.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 prób treningowych, potem 168 prób w 2 blokach i 24 próby dotyczące małej strzałki",
        // the preview's captions and the fields' words
        "small arrow": "mała strzałka",
        "pattern": "wzór",
        "large arrow (above or below)": "duża strzałka (na górze lub na dole)",
        "left": "lewo",
        "right": "prawo"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "mała strzałka",
        "pattern": "wzór",
        "large arrow (above or below)": "duża strzałka (na górze lub na dole)",
        "left": "lewo",
        "right": "prawo",
        // the fields' accessible names
        "Left (F)": "Lewo (F)",
        "Right (J)": "Prawo (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "W którą stronę wskazywała mała strzałka?",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "Połóż urządzenie na stabilnej powierzchni albo trzymaj je nieruchomo. Nie ustawiaj zbyt ciemnego ekranu i nie zmieniaj jasności podczas zadania.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Nie udało się teraz prawidłowo wyświetlić krótko widocznych obrazów. Zamknij inne aktywne okna albo spróbuj wykonać zadanie na innym urządzeniu.",
        "Turn off power-saving mode.": "Wyłącz tryb oszczędzania energii.",
        "Try again": "Spróbuj ponownie",
        "Skip today": "Pomiń dzisiaj",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Krótko widoczne obrazy wyświetlały się przed chwilą nieregularnie. Zamknij inne okna, wyłącz tryb oszczędzania energii i zostaw tę stronę na pierwszym planie.",
        "Continue when you are ready.": "Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Koniec treningu. Poprawne odpowiedzi: ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " z 12. Teraz będzie 168 prób w dwóch blokach z krótką przerwą. Od tej chwili komunikat pojawia się tylko po błędach.",
        "Start the main part": "Rozpocznij część główną",
        "Repeat practice": "Powtórz trening",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "Przerwa. Blok 1 z 2 zakończony. Nadal reaguj tylko na dużą strzałkę, jak najszybciej i jak najdokładniej.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "Już prawie koniec. Zostały 24 próby z innym zadaniem. Mała strzałka była w każdej próbie, także wtedy, gdy pojawiał się wzór. Teraz zwracaj uwagę na małą strzałkę na środku: po każdej próbie pojawi się pytanie, w którą stronę wskazywała. Jeśli jej nie widać, zgaduj. Na każdą odpowiedź masz do 4 sekund; tutaj nie musisz się spieszyć. Na dużą strzałkę nie musisz reagować.",
        "Start the identification part": "Rozpocznij część z rozpoznawaniem",
        "Done – thank you!": "Gotowe. Dziękujemy!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Przygotuj się…",
        "Practice · trial ": "Trening · Próba ",
        " of 12": " z 12",
        "Identification · trial ": "Rozpoznawanie · Próba ",
        " of 24": " z 24",
        "Block ": "Blok ",
        " of 2 · trial ": " z 2 · Próba ",
        " of 84": " z 84",
        // the feedback line
        "Correct": "Poprawnie",
        "Wrong direction": "Niewłaściwy kierunek",
        "Too early": "Za wcześnie",
        "Too slow": "Za wolno",
        "No answer recorded": "Nie zapisano odpowiedzi",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "Zadanie jest wstrzymane.",
        "The last trial does not count.": "Ostatnia próba się nie liczy.",
        "To continue, set the zoom back to how it was when this block began.": "Aby przejść dalej, przywróć powiększenie z początku tego bloku.",
        "Resume": "Wznów",
        // "End task" and its two dialogs, verbatim
        "End task": "Zakończ zadanie",
        "End the task? Your answers so far will then not count towards the class result.": "Zakończyć zadanie? Twoje dotychczasowe odpowiedzi nie wejdą wtedy do wyniku grupy.",
        "End the identification part? Your answers from the main part stay saved.": "Zakończyć część z rozpoznawaniem? Twoje odpowiedzi z części głównej pozostaną zapisane.",
        "Keep going": "Wróć do zadania",
        "End": "Zakończ",
        "The question about ending appears after this trial.": "Pytanie o zakończenie pojawi się po tej próbie."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "Torowanie reakcji strzałkami: widoczne i maskowane bodźce torujące",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "Ekran wyświetlał mniej niż 50 klatek na sekundę, więc krótko widocznych strzałek nie dało się prawidłowo pokazać.",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "You ended the task early. This round gives no priming effect.": "Zadanie zakończone przed czasem. Z tej rundy nie da się obliczyć efektu torowania.",
        "It does not count towards the class result.": "Ta runda nie wchodzi do wyniku grupy.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "Bez wzoru",
        "Pattern with the large arrow": "Wzór razem z dużą strzałką",
        "Pattern before the large arrow": "Wzór przed dużą strzałką",
        "opposite minus same direction": "przeciwny − ten sam kierunek",
        "Small arrow identified – with pattern": "Rozpoznana mała strzałka: ze wzorem",
        "Small arrow identified – without pattern": "Rozpoznana mała strzałka: bez wzoru",
        "Large arrow correct": "Duża strzałka: poprawnie",
        " of ": " z ",
        // the table
        "Your response times (median, ms)": "Twoje czasy reakcji (mediana, ms)",
        "Condition": "Warunek",
        "same direction": "ten sam kierunek",
        "opposite direction": "przeciwny kierunek",
        "difference": "różnica",
        "no pattern": "bez wzoru",
        "pattern with the large arrow": "wzór razem z dużą strzałką",
        "pattern before the large arrow": "wzór przed dużą strzałką",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "Do obliczenia twoich wartości potrzeba więcej ważnych prób: w każdym z dwóch warunków ze wzorem co najmniej 22 z 36 poprawnych odpowiedzi w ciągu 1,5 s, osobno dla tego samego i dla przeciwnego kierunku.",
        "When the pattern came together with the large arrow, your median answer was ": "W próbach, w których wzór pojawiał się razem z dużą strzałką, mediana twojego czasu reakcji była o ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " ms wyższa, gdy mała strzałka wskazywała w przeciwną stronę, niż gdy wskazywała w tę samą.",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " ms niższa, gdy mała strzałka wskazywała w przeciwną stronę, niż gdy wskazywała w tę samą.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "W próbach, w których wzór pojawiał się razem z dużą strzałką, mediana twojego czasu reakcji była taka sama bez względu na to, czy mała strzałka wskazywała w tę samą, czy w przeciwną stronę.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "Do obliczenia wartości bez wzoru potrzeba więcej ważnych prób (co najmniej 6 z 12 dla każdego kierunku).",
        "You identified the small arrow with the pattern correctly in ": "W części o małej strzałce, w próbach ze wzorem, jej kierunek był podany poprawnie w ",
        " trials (": " prób (",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "%). Samo zgadywanie daje średnio połowę trafień. Mniejsza liczba trafień nie dowodzi, że mała strzałka była niewidoczna: ",
        " trials are too few for that.": " to na taki wniosek za mało prób.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "To była powtórka na tym urządzeniu. Widzisz tu swoje wartości, ale do wyniku grupy wchodzi tylko pierwsza runda.",
        "You ended the part about the small arrow; there are no values for it.": "Część o małej strzałce zakończona przed czasem, dlatego nie ma dla niej żadnych wartości."
    })
} satisfies TaskRuntimeCopyEntry
