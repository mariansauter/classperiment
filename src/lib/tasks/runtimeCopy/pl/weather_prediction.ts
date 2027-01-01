import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "Przewidywanie pogody ze wskazówek",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "Na każdym ekranie widzisz karty. Przewiduj, czy po nich będzie słońce, czy deszcz. Po każdej prognozie zobaczysz, jaka była pogoda, i tak uczysz się zależności. Te same karty mogą prowadzić do różnej pogody. Szukaj więc prognozy, która na dłuższą metę jest bardziej prawdopodobna. Nie rób notatek.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "F to odpowiedź po lewej, a J odpowiedź po prawej. Możesz też nacisnąć odpowiedź na ekranie. Odpowiadaj także wtedy, gdy nie masz pewności.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 próby treningowe, potem 112 prognoz w 4 blokach, z przerwą po każdym z pierwszych trzech"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "Słońce",
        "Rain": "Deszcz",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "Najpierw cztery próby treningowe z kartą z gwiazdką. Nie wliczają się do wyniku.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "F to odpowiedź po lewej, a J odpowiedź po prawej. Możesz też nacisnąć odpowiedź na ekranie.",
        "Tap the answer Sun or Rain.": "Naciśnij odpowiedź „Słońce” lub „Deszcz”.",
        // the specification's buttons
        "Start 4 practice trials": "Rozpocznij 4 próby treningowe",
        "Start 112 predictions": "Rozpocznij 112 prognoz",
        "Continue": "Dalej",
        "End task": "Zakończ zadanie",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "Próba treningowa ",
        " of 4": " z 4",
        "Prediction ": "Prognoza ",
        " of 112": " z 112",
        // the specification's feedback
        "Today: Sun": "Dziś: słońce",
        "Today: Rain": "Dziś: deszcz",
        "Your prediction was right": "Twoja prognoza się sprawdziła",
        "It turned out differently today": "Dziś było inaczej",
        "No prediction made": "Brak prognozy",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "To koniec treningu. Teraz 112 prognoz z czterema innymi kartami.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "Po każdej prognozie zobaczysz pogodę danego dnia. Po 28, 56 i 84 prognozach jest przerwa.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "Przerwa. Kiedy zechcesz, naciśnij „Dalej”.",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "Trening został wstrzymany, bo strona była w tle albo na pierwszym planie było inne okno. Ta próba treningowa pojawi się jeszcze raz.",
        "Run interrupted": "Podejście przerwane",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "Strona była w tle, na pierwszym planie było inne okno albo podczas prognozy zmienił się rozmiar okna lub powiększenie. Dlatego to podejście kończy się w tym miejscu i nie wchodzi do wyników grupy.",
        "The run will remain incomplete and will give no learning curve. End the task?": "To podejście pozostanie niepełne i nie da krzywej uczenia się. Zakończyć zadanie?",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "Probabilistyczne uczenie się kategorii: prognoza pogody",
        "You ended the task early. This run gives no learning curve.": "Zadanie zakończone przed czasem. To podejście nie daje krzywej uczenia się.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "Podejście zostało przerwane: strona była w tle, na pierwszym planie było inne okno albo podczas prognozy zmienił się rozmiar okna lub powiększenie. Nie wchodzi ono do wyników grupy; twoje wartości opisują tylko to podejście.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu (ponowne uczenie się tego samego zadania). To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        // the specification's figure title
        "Choice of the more frequent category": "Wybór częstszej kategorii",
        "Your choices of the more frequent category per block": "Twoje wybory częstszej kategorii w kolejnych blokach",
        "Block ": "Blok ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        " of ": " z ",
        "no value": "brak wartości",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "Na razie nie ma pełnej krzywej uczenia się: w każdym bloku potrzeba co najmniej 18 prób z odpowiedzią, bez prób, w których obie kategorie są równie częste.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "Liczy się dwanaście kombinacji, w których jedna kategoria jest częstsza: prognoza pasuje, gdy wskazuje kategorię częstszą przy tych kartach, bez względu na pogodę danego dnia.",
        "Block 4 minus block 1": "Blok 4 minus blok 1",
        "points": "p.p.",
        "choice of the more frequent category": "wybór częstszej kategorii",
        "Hits on the actual weather": "Trafnie przewidziana pogoda",
        " answered predictions": " podanych prognoz",
        "only for a complete run with at least 84 answered predictions": "tylko przy pełnym podejściu z co najmniej 84 podanymi prognozami",
        "No prediction in time": "Brak prognozy w limicie czasu",
        "of ": "z ",
        " predictions shown": " pokazanych prób",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "Kto zawsze wybiera częstszą kategorię (a przy dwóch kombinacjach 50/50 stale tę samą odpowiedź), trafia dokładnie w 76 z 112 dni, ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": "%, przy każdej z przygotowanych sekwencji: dobra prognoza i tak może się danego dnia nie sprawdzić.",
        "On the two 50/50 combinations (16 predictions): Sun ": "Przy dwóch kombinacjach 50/50 (16 prognoz): słońce ",
        ", Rain ": ", deszcz ",
        ", no prediction ": ", brak prognozy ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "Te wartości opisują tylko to jedno podejście. Nie są diagnozą ani oceną i nie mierzą sprawności pamięci.",
        // the specification's button and the table
        "View the probability table": "Zobacz tabelę prawdopodobieństw",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "Każda kombinacja pojawiła się 8 razy. Tabela pokazuje, jak często było po niej słońce, która pogoda była częstsza i jakie były twoje prognozy. Karty leżą w tych samych miejscach co na twoim ekranie.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "Każda kombinacja była zaplanowana 8 razy. Tabela pokazuje, jak często zaplanowano po niej słońce, która pogoda była częstsza i jakie były twoje prognozy w próbach pokazanych przed zakończeniem. Karty leżą w tych samych miejscach co na twoim ekranie.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "koło",
        "triangle": "trójkąt",
        "square": "kwadrat",
        "plus": "plus",
        "Your symbols for cues 1 to 4:": "Twoje symbole wskazówek od 1 do 4:",
        "Cards": "Karty",
        "Sun of 8": "Słońce (z 8)",
        "More frequent": "Częściej",
        "Your predictions": "Twoje prognozy",
        "Sun": "Słońce",
        "Rain": "Deszcz",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "Przy tej kombinacji oba rodzaje pogody są równie częste.",
        "Sun ": "Słońce ",
        " · Rain ": " · Deszcz ",
        " · none ": " · brak ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "Każda osoba miała własne symbole wskazówek od 1 do 4 (24 zrównoważone przypisania); w wyniku danej osoby widać jej symbole. Każda kombinacja pojawiła się 8 razy; 56 dni było słonecznych i 56 deszczowych.",
        "Cues present": "Pokazane wskazówki",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "Wskazówka ",
        "Cues ": "Wskazówki ",
        "P(sun)": "P(słońce)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "Wskazówki 1 i 2 przemawiają za deszczem, wskazówki 3 i 4 za słońcem, najmocniej wskazówki 1 i 4. Wagi −2, −1, +1 i +2 posłużyły tylko do zbudowania tabeli: P(słońce) = (4 + suma wag) / 8."
    })
} satisfies TaskRuntimeCopyEntry
