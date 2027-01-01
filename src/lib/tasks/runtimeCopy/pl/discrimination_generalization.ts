import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "Podobne kształty, podobne oczekiwania",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "Obserwuj, co dzieje się po każdym kole. Przy każdym oszacuj, na ile prawdopodobne jest, że potem pojawi się gwiazdka. Zależności poznajesz na podstawie tego, co widać na ekranie. Zdarzenia nie zależą od twojej odpowiedzi.",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "Naciśnij jedną z jedenastu wartości od 0 do 100% albo przejdź do niej klawiszami strzałek i naciśnij Enter. Liczy się pierwszy wybór.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 próby treningowe, faza uczenia się z 32 kołami, potem test z 28 porównaniami"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "Na ile prawdopodobne jest, że teraz pojawi się gwiazdka?",
        "How likely would a star be with this circle?": "Na ile prawdopodobna byłaby gwiazdka po tym kole?",
        "0 % – certainly no star": "0% – na pewno bez gwiazdki",
        "100 % – certainly a star": "100% – na pewno gwiazdka",
        "Star appeared": "Pojawiła się gwiazdka",
        "No star": "Bez gwiazdki",
        "Your choice is saved.": "Twój wybór jest zapisany.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "Najpierw dwie próby treningowe z kwadratem. Nie wliczają się do wyniku.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "Naciśnij wartość procentową albo przejdź do niej klawiszami strzałek i naciśnij Enter.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "Koło i skala nie zmieściły się w całości na ekranie. Sprawdź rozmiar okna i powiększenie, a potem rozpocznij ponownie.",
        // the specification's buttons
        "Try the procedure": "Wypróbuj zadanie",
        "Start the learning phase": "Rozpocznij fazę uczenia się",
        "Start the test": "Rozpocznij test",
        "Skip task": "Pomiń zadanie",
        "Continue": "Dalej",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "Próba treningowa ",
        " of 2": " z 2",
        "Trial ": "Próba ",
        " of 32": " z 32",
        "Comparison ": "Porównanie ",
        " of 28": " z 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "Trening został wstrzymany, bo strona była w tle albo na pierwszym planie było inne okno. Ta próba treningowa pojawi się jeszcze raz.",
        "The practice is over. Now the learning phase with circles follows.": "Koniec treningu. Teraz faza uczenia się z kołami.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "Obserwuj, co dzieje się po każdym kole, i za każdym razem oszacuj, na ile prawdopodobne jest pojawienie się gwiazdki. Do końca trzymaj stronę na pierwszym planie i nie zmieniaj rozmiaru okna ani powiększenia.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "Teraz zobaczysz znane i nowe wielkości kół. Oszacuj, na ile prawdopodobna byłaby gwiazdka przy tej wielkości. Nie zobaczysz już, czy gwiazdka się pojawia.",
        "Run interrupted": "Podejście przerwane",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "Strona była w tle, na pierwszym planie było inne okno albo zmienił się rozmiar okna lub powiększenie. Dlatego to podejście kończy się tutaj, a jego krzywa nie wchodzi do wyników grupy.",
        "Done. Thank you.": "Gotowe. Dziękujemy.",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "Zadanie zostanie pominięte, a to podejście będzie niepełne. Pominąć zadanie?",
        "The question follows after this trial.": "Pytanie pojawi się po tej próbie."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "Różnicowanie i generalizacja: ocenianie podobnych kół",
        "You skipped the task.": "Zadanie pominięte.",
        "You ended the task early. This run has no complete test curve.": "Zadanie zakończone przed czasem. To podejście nie ma pełnej krzywej z testu.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "To podejście zostało przerwane: strona była w tle, na pierwszym planie było inne okno albo zmienił się rozmiar okna lub powiększenie. Jego krzywa nie wchodzi do wyników grupy, a twoje wartości opisują tylko to podejście.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu (powtórne uczenie się). To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "W fazie uczenia się były tylko dwie wielkości. U ciebie po małym kole (40 px) gwiazdka pojawiała się zawsze, 16 z 16 razy, a po dużym kole (130 px) nigdy, 0 z 16 razy.",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "W fazie uczenia się były tylko dwie wielkości. U ciebie po dużym kole (130 px) gwiazdka pojawiała się zawsze, 16 z 16 razy, a po małym kole (40 px) nigdy, 0 z 16 razy.",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "W pełnej fazie uczenia się są tylko dwie wielkości. W twoim podejściu gwiazdka miała się pojawiać zawsze po małym kole (40 px), 16 z 16 razy, a po dużym kole (130 px) nigdy, 0 z 16 razy.",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "W pełnej fazie uczenia się są tylko dwie wielkości. W twoim podejściu gwiazdka miała się pojawiać zawsze po dużym kole (130 px), 16 z 16 razy, a po małym kole (40 px) nigdy, 0 z 16 razy.",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "Koło, po którym pojawiała się gwiazdka, nazywa się CS+, a drugie CS−. Odróżnianie jednego od drugiego to różnicowanie. W teście doszło pięć nowych wielkości pośrednich; przenoszenie oczekiwania na podobne wielkości to generalizacja. Dla nowych wielkości nie było ustalonego prawdopodobieństwa gwiazdki, więc nie ma dla nich poprawnej ani błędnej odpowiedzi.",
        "Learning criterion (last 8 learning trials)": "Kryterium uczenia się (ostatnie 8 prób fazy uczenia się)",
        "Reached.": "Osiągnięte.",
        "Not reached.": "Nieosiągnięte.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "Nie da się ustalić, czy kryterium uczenia się zostało osiągnięte, bo brakuje ocen.",
        "No complete learning phase.": "Brak pełnej fazy uczenia się.",
        "After the circle with the star: ": "Po kole z gwiazdką: ",
        " · after the other one: ": " · po drugim kole: ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "Kryterium: co najmniej 3 oceny po każdym z dwóch wyuczonych kół, średnio co najmniej 70% po kole z gwiazdką i najwyżej 30% po drugim.",
        "Your expectations in the test": "Twoje oczekiwania w teście",
        "Your expectation of a star per distance": "Twoje oczekiwanie gwiazdki przy każdej odległości",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "Odległość od twojego koła z gwiazdką (0) do drugiego wyuczonego koła (6); poniżej zewnętrzna średnica koła w px. Puste kwadraty: dwie wyuczone wielkości.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "Do narysowania krzywej potrzeba co najmniej trzech ocen dla każdej wielkości koła.",
        "No complete test.": "Brak pełnego testu.",
        "Near minus far new sizes": "Bliskie minus dalekie",
        "points": "p.p.",
        "distances 1, 2 minus 4, 5": "nowe wielkości, odległości 1, 2 minus 4, 5",
        "Near new sizes (1, 2)": "Bliskie nowe (1, 2)",
        "Far new sizes (4, 5)": "Dalekie nowe (4, 5)",
        "No choice in time": "Brak wyboru w limicie czasu",
        "learning phase ": "faza uczenia się: ",
        " · test ": " · test: ",
        "These values describe this one run. They are not a diagnosis or a grade.": "Te wartości opisują tylko to jedno podejście. Nie są diagnozą ani oceną."
    })
} satisfies TaskRuntimeCopyEntry
