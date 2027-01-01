import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "Dwa wyróżnione słowa",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "Zapamiętaj dwa jasne słowa w kolejności, w jakiej się pojawią. Potem wybierz najpierw pierwsze, a następnie drugie jasne słowo. Jeśli żadnego nie rozpoznajesz, wybierz „Nie wiem”. Zwracaj uwagę na oba słowa.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "Na środku szarego pola słowa pojawiają się bardzo szybko jedno po drugim. Większość jest czarna, dwa są jasne (białe). Po każdej sekwencji do każdego pytania pojawiają się cztery słowa: naciśnij cyfrę 1–4 albo słowo; 5 albo przycisk pod słowami oznacza „Nie wiem”. Na każde pytanie masz najwyżej 3 sekundy, a liczy się pierwszy wybór.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "Najpierw jest 8 prób treningowych; po każdej zobaczysz na chwilę dwa jasne słowa i swoje wybory. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "8 practice trials, then 48 trials in 2 blocks": "8 prób treningowych, potem 48 prób w 2 blokach"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "Większość słów jest czarna",
        "The two words to remember: bright": "Dwa słowa do zapamiętania są jasne",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Połóż urządzenie na stabilnej powierzchni. Podczas zadania nie zmieniaj jasności ani ustawień ekranu.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "W zadaniu pojawiają się słowa związane ze strachem, konfliktami i bólem. Możesz pominąć to zadanie.",
        "Start 8 practice trials": "Rozpocznij 8 prób treningowych",
        "Skip task": "Pomiń zadanie",
        "Get ready …": "Przygotuj się…",
        "Practice trial ": "Próba treningowa ",
        " of 8": " z 8",
        "Trial ": "Próba ",
        " of 48": " z 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "Jakie było pierwsze jasne słowo?",
        "Which was the second bright word?": "Jakie było drugie jasne słowo?",
        "Don’t know": "Nie wiem",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "Pierwsze jasne słowo",
        "Second bright word": "Drugie jasne słowo",
        "Your choice: ": "Twój wybór: ",
        "no answer": "brak odpowiedzi",
        "First bright word: ": "Pierwsze jasne słowo: ",
        "Second bright word: ": "Drugie jasne słowo: ",
        ". Your choice: ": ". Twój wybór: ",
        "No answer recorded": "Nie zapisano odpowiedzi",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "Koniec treningu. Teraz 48 prób z krótką przerwą po 24, już bez pokazywania rozwiązania.",
        "Start 48 trials": "Rozpocznij 48 prób",
        "Short break. Continue when you are ready.": "Krótka przerwa. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "Nie udało się teraz prawidłowo wyświetlić szybkiej sekwencji słów. Zamknij inne aktywne okna albo spróbuj na innym urządzeniu.",
        "Turn off power-saving mode.": "Wyłącz tryb oszczędzania energii.",
        "Try again": "Spróbuj ponownie",
        "Skip today": "Pomiń dzisiaj",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Szybka sekwencja słów wyświetlała się nieregularnie. Zamknij inne okna, wyłącz tryb oszczędzania energii i trzymaj tę stronę na pierwszym planie.",
        "Continue when you are ready.": "Przejdź dalej, kiedy zechcesz.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas sekwencji słów zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba się nie liczy. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas sekwencji słów zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba treningowa pojawi się jeszcze raz. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Trzymaj urządzenie nieruchomo i przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Ta próba treningowa pojawi się jeszcze raz. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Przejdź dalej, kiedy zechcesz.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "Zadanie zostało wstrzymane, bo szare pole nie było w całości widoczne. Zamknij wszystko, co je zasłania, i przejdź dalej, kiedy zechcesz.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "Najpierw zmniejsz powiększenie do zwykłego rozmiaru strony, tak aby całe szare pole mieściło się na ekranie.",
        "To continue, set the zoom back to how it was when this block began.": "Aby przejść dalej, przywróć powiększenie z początku tego bloku.",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "Emocjonalne mrugnięcie uwagowe: drugie słowo docelowe",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "Drugie słowo rozpoznane po poprawnie rozpoznanym pierwszym, negatywne minus neutralne. Lag 3:",
        "points, at Lag 8": "p.p., Lag 8:",
        "points. The values describe this run only.": "p.p. Te wartości opisują tylko to podejście.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "Ekran wyświetlał mniej niż 50 klatek na sekundę. Dlatego szybkiej sekwencji słów nie dało się prawidłowo pokazać, a zadanie zakończyło się przed czasem.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "Nie ma jeszcze pełnego porównania. W każdym z czterech warunków potrzeba co najmniej 8 prób z poprawnie rozpoznanym pierwszym słowem.",
        "The task was ended early.": "Zadanie zakończone przed czasem.",
        "Lag 3: negative − neutral": "Lag 3: negatywne − neutralne",
        "Lag 8: negative − neutral": "Lag 8: negatywne − neutralne",
        "Difference of the two": "Różnica obu wartości",
        "points": "p.p.",
        "second word given a correct first word": "drugie słowo przy poprawnym pierwszym",
        "Lag 3 minus Lag 8": "Lag 3 minus Lag 8",
        "Technical failures": "Usterki techniczne",
        "of": "z",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "Twoje odpowiedzi w poszczególnych warunkach: poprawne drugie słowo wśród prób z poprawnym pierwszym słowem (w nawiasie liczba tych prób), poprawne pierwsze słowo oraz poprawne drugie słowo we wszystkich ważnych próbach.",
        "Condition": "Warunek",
        "2nd | 1st correct": "2. | 1. poprawne",
        "1st word": "1. słowo",
        "2nd word": "2. słowo",
        "Negative, Lag 3": "Negatywne, Lag 3",
        "Negative, Lag 8": "Negatywne, Lag 8",
        "Neutral, Lag 3": "Neutralne, Lag 3",
        "Neutral, Lag 8": "Neutralne, Lag 8",
        "“Don’t know”: first word": "„Nie wiem”: pierwsze słowo",
        ", second word": ", drugie słowo",
        ". No answer within 3 s: first word": ". Brak odpowiedzi w ciągu 3 s: pierwsze słowo",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "Przy czterech możliwych odpowiedziach samo zgadywanie daje ok. 25% poprawnych. Ta wartość to tylko punkt odniesienia, a nie oszacowanie twojego zgadywania. Próby z błędnym pierwszym słowem pominięto tylko w kolumnie „2. | 1. poprawne”; próby wykluczone z przyczyn technicznych się nie liczą."
    })
} satisfies TaskRuntimeCopyEntry
