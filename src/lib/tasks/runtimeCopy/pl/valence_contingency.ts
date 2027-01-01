import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "Szybkie przyporządkowywanie słów",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "Zdecyduj jak najszybciej i jak najdokładniej, czy dolne słowo oznacza coś przyjemnego, czy nieprzyjemnego. Przed nim za każdym razem pojawia się ciąg liter bez znaczenia. Reaguj na dolne słowo. Klawisze odpowiedzi są pokazane na dole ekranu.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "Możesz też naciskać dwa przyciski na dole ekranu. Gdy pojawiają się słowa, trzymaj tę stronę na pierwszym planie. Możesz pominąć zadanie w każdej chwili.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 prób treningowych, potem 3 bloki po 48 prób i 4 krótkie pytania"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "Przyjemne",
        "Unpleasant": "Nieprzyjemne",
        "pleasant": "przyjemne",
        "unpleasant": "nieprzyjemne",
        "left": "po lewej",
        "right": "po prawej",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F lub lewy przycisk: przyjemne. J lub prawy przycisk: nieprzyjemne.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F lub lewy przycisk: nieprzyjemne. J lub prawy przycisk: przyjemne.",
        "Left area: pleasant. Right area: unpleasant.": "Lewy przycisk: przyjemne. Prawy przycisk: nieprzyjemne.",
        "Left area: unpleasant. Right area: pleasant.": "Lewy przycisk: nieprzyjemne. Prawy przycisk: przyjemne.",
        // the start screen
        "These six words appear. Sort each one into its category:": "W zadaniu pojawia się tych sześć słów. Przyporządkuj każde do jego kategorii:",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "Najpierw 12 prób treningowych ze znakami XXXX, potem 3 bloki po 48 prób i 4 krótkie pytania.",
        "Start 12 practice trials": "Rozpocznij 12 prób treningowych",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "Trening",
        "Trial ": "Próba ",
        " of 12": " z 12",
        "Block ": "Blok ",
        " of 3": " z 3",
        " of 48": " z 48",
        // the specification's feedback
        "Wrong category": "Niewłaściwa kategoria",
        "No answer": "Brak odpowiedzi",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "Koniec treningu.",
        " of 12 correct and in time": " z 12 poprawnie i na czas",
        "For these words the answer did not fit or came too late:": "Przy tych słowach odpowiedź była błędna albo padła za późno:",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "Niektóre odpowiedzi padły w czasie poniżej 200 ms. To za szybko, żeby się liczyły. Odpowiadaj dopiero po przeczytaniu dolnego słowa.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "Niektóre próby zostały zakłócone z przyczyn technicznych (strona w tle, inne okno na pierwszym planie, zmiana okna albo nieregularny czas wyświetlania). Tutaj się nie liczą.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "Jeśli słowa lub zadanie są dla ciebie trudne, możesz pominąć zadanie przyciskiem „Pomiń zadanie”. To w porządku.",
        "The words and their categories:": "Słowa i ich kategorie:",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "W części głównej zamiast XXXX pojawia się u góry ciąg liter. Nadal reaguj na dolne słowo. 3 bloki po 48 prób z przerwą między blokami.",
        "Start main task": "Rozpocznij właściwe zadanie",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "Przerwa. Kiedy zechcesz, naciśnij „Dalej”.",
        "Next: block ": "Dalej: blok ",
        " of 3.": " z 3.",
        "Continue": "Dalej",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "Na koniec cztery krótkie pytania o ciągi liter. Na każde masz najwyżej 6 sekund.",
        "Question ": "Pytanie ",
        " of 4": " z 4",
        "Which kind of word followed more often?": "Jakie słowa częściej pojawiały się po tym ciągu liter?",
        "don't know": "nie wiem",
        "Keys 1 to 3, or the arrow keys and Enter.": "Klawisze od 1 do 3 albo klawisze strzałek i Enter.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "Zadanie zostało wstrzymane: strona była w tle, na pierwszym planie było inne okno albo podczas próby zmienił się rozmiar okna lub powiększenie. Ta próba się nie liczy. Po naciśnięciu „Wznów” zacznie się następna próba.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "Zadanie zostało wstrzymane, bo strona była w tle albo na pierwszym planie było inne okno. Twoja ostatnia odpowiedź jest zapisana. Po naciśnięciu „Wznów” zacznie się następna próba.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "Zadanie zostało wstrzymane, bo strona była w tle albo na pierwszym planie było inne okno. Po naciśnięciu „Wznów” zacznie się następna próba.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "Zadanie zostało wstrzymane, bo strona była w tle albo na pierwszym planie było inne okno. Po naciśnięciu „Wznów” pojawi się następne pytanie.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "Zadanie zostało wstrzymane, bo strona była w tle albo na pierwszym planie było inne okno. Po naciśnięciu „Wznów” pytanie pojawi się jeszcze raz.",
        "Resume": "Wznów",
        "Done. Thank you.": "Gotowe. Dziękujemy.",
        // "Skip task" and its question
        "Skip task": "Pomiń zadanie",
        "Skip the task? Your run is then not part of the class results.": "Pominąć zadanie? Twoje podejście nie wejdzie wtedy do wyników grupy.",
        "Back to the task": "Wróć do zadania",
        "The question follows after this trial.": "Pytanie pojawi się po tej próbie.",
        "You can confirm skipping after this question.": "Pominięcie zadania możesz potwierdzić po tym pytaniu."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "Uczenie się kontyngencji walencji: przewidywalne kategorie słów",
        "You skipped the task. This run gives no values and is not part of the class results.": "Zadanie pominięte. To podejście nie daje żadnych wartości i nie wchodzi do wyników grupy.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "Więcej niż 7 prób zostało zakłóconych z przyczyn technicznych (strona w tle, inne okno na pierwszym planie, zmiana okna albo nieregularny czas wyświetlania). Dlatego to podejście nie wchodzi do porównania z grupą.",
        // the specification's main value
        "Additional time for rare combinations: ": "Dodatkowy czas przy rzadkich kombinacjach: ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "Dla każdego ciągu liter: mediana czasów twoich poprawnych odpowiedzi w rzadkich kombinacjach minus mediana w częstych kombinacjach (bloki 2 i 3), a potem średnia z czterech różnic. Znak minus oznacza szybsze reakcje w rzadkich kombinacjach.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "Za mało poprawnych odpowiedzi, aby w pełni porównać RT dla wszystkich czterech ciągów liter.",
        "Frequent combination": "Częsta kombinacja",
        "Rare combination": "Rzadka kombinacja",
        "mean of four medians": "średnia z czterech median",
        "Errors, frequent": "Błędy, częste",
        "Errors, rare": "Błędy, rzadkie",
        "blocks 2 and 3": "bloki 2 i 3",
        "No answer in time": "Po czasie",
        "blocks 2 and 3, of 96": "bloki 2 i 3, z 96",
        "Under 200 ms": "Poniżej 200 ms",
        "logged, not scored": "zapisane, nieliczone",
        "Rare − frequent, category named": "Rzadkie − częste, kategoria wskazana",
        "Rare − frequent, category not named": "Rzadkie − częste, kategoria niewskazana",
        " of 4 letter strings": " z 4 ciągów liter",
        "Block 1 (lead-in, not in the main value): ": "Blok 1 (początek uczenia się, nie wchodzi do głównej wartości): ",
        "Block 2: ": "Blok 2: ",
        "Block 3: ": "Blok 3: ",
        "frequent ": "częste: ",
        " · rare ": " · rzadkie: ",
        "Your four letter strings": "Twoje cztery ciągi liter",
        "Letter string": "Ciąg liter",
        "Mostly followed by": "Potem najczęściej",
        "Your answer": "Twoja odpowiedź",
        "Fits?": "Pasuje?",
        "pleasant words": "słowa przyjemne",
        "unpleasant words": "słowa nieprzyjemne",
        "pleasant": "przyjemne",
        "unpleasant": "nieprzyjemne",
        "don't know": "nie wiem",
        "no answer": "brak odpowiedzi",
        "fits": "pasuje",
        "does not fit": "nie pasuje",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "Brakujące lub błędne odpowiedzi nie dowodzą, że uczenie się przebiegało nieświadomie.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "Te wartości opisują to jedno podejście. Nie są diagnozą i nic nie mówią o tym, czy jakiś ciąg liter podoba ci się bardziej, czy mniej."
    })
} satisfies TaskRuntimeCopyEntry
