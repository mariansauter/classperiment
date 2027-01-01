import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "Oglądanie kształtów",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "Najpierw zobaczysz krótką serię abstrakcyjnych kształtów. Przyglądaj się im uważnie; nie musisz niczego naciskać ani zapamiętywać. Potem ocenisz niektóre kształty według własnego wrażenia. Nie ma dobrych ani złych ocen. Wyjaśnienie i wyniki grupy pojawią się, gdy osoba prowadząca pokaże je całej grupie.",
        "About one minute of looking, then 12 ratings": "Około minuty oglądania, potem 12 ocen"
    }),
    runner: section({
        "Abstract shape": "Abstrakcyjny kształt",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "Oglądanie trwa około minuty. W tym czasie strona musi być na pierwszym planie; nie musisz niczego naciskać.",
        "Start looking at the shapes": "Rozpocznij oglądanie kształtów",
        "Viewing phase": "Oglądanie",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "Oglądanie zostało przerwane, bo jeden z kształtów nie był widoczny przez zaplanowany czas.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "Oglądanie zostało przerwane, bo strona była w tle albo na pierwszym planie było inne okno.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "Oglądanie zostało przerwane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "Możesz dokończyć zadanie, ale to podejście nie wchodzi do wyników grupy. Teraz pojawią się następne kształty do oglądania. Przejdź dalej, kiedy zechcesz.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "Możesz dokończyć zadanie, ale to podejście nie wchodzi do wyników grupy. Oglądanie dobiegło końca; teraz oceny. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        "The viewing phase is over.": "Oglądanie dobiegło końca.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "Teraz oceniasz kształty według własnego wrażenia: 1 oznacza, że kształt wcale ci się nie podoba, 4 oznacza średnio, a 7 oznacza, że bardzo ci się podoba. Nie ma dobrych ani złych ocen.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "Przykład spoza zadania: jeśli ten trójkąt bardzo ci się podoba, wybierz 7; jeśli wcale ci się nie podoba, wybierz 1; jeśli coś pomiędzy, wybierz wartość ze środka skali.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "Wartość możesz zmieniać, dopóki jej nie zapiszesz. Zapisanych ocen nie można zmienić.",
        "Start rating": "Rozpocznij ocenianie",
        "Rating ": "Ocena ",
        " of 12": " z 12",
        "How much do you like this shape?": "Jak bardzo podoba ci się ten kształt?",
        "I do not like it at all": "wcale mi się nie podoba",
        "medium": "średnio",
        "I like it very much": "bardzo mi się podoba",
        "Save rating": "Zapisz ocenę",
        "Skip this shape": "Pomiń ten kształt",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "Sama ekspozycja: powtarzanie i podobanie się",
        "Your ratings": "Twoje oceny",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "To zadanie było już w tej sesji rozpoczęte na tym urządzeniu. Takie podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "W twoim podejściu brakuje ocen albo oglądanie zostało przerwane. Twoje pojedyncze oceny są nadal widoczne, ale nie da się na ich podstawie wiarygodnie porównać kształtów o różnej liczbie powtórzeń.",
        "Difference: 8 − 0 previous presentations": "Różnica: 8 − 0 wcześniejszych prezentacji",
        "scale points": "pkt na skali",
        "mean liking, scale 1 to 7": "średnia ocena podobania się, skala od 1 do 7",
        "Shown 0 times before": "Pokazane wcześniej 0 razy",
        "Shown 2 times before": "Pokazane wcześniej 2 razy",
        "Shown 8 times before": "Pokazane wcześniej 8 razy",
        "mean of 4 ratings": "średnia z 4 ocen",
        "Ratings given: ": "Liczba ocen: ",
        " of 12": " z 12",
        " · skipped: ": " · pominięte: ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "Dodatnia różnica oznacza, że kształty pokazane wcześniej osiem razy podobały ci się bardziej niż kształty, które przy ocenianiu były nowe. Przy czterech kształtach dla każdej liczby powtórzeń wynik jednego podejścia mocno się waha; wynik całej grupy mówi więcej. Z tego krótkiego zadania nie da się wywnioskować, jak łatwo wpłynąć na pojedynczą osobę.",
        "Show the twelve shapes with your ratings": "Pokaż dwanaście kształtów z twoimi ocenami",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "Podane liczby prezentacji to liczby zaplanowane; oglądanie zostało przerwane.",
        "Not shown before (new when rated)": "Wcześniej niepokazane (nowe przy ocenianiu)",
        "your rating: ": "twoja ocena: ",
        "skipped": "pominięte",
        "not reached": "nie doszło do oceny",
        "Group ": "Zestaw ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "Ile razy każdy zestaw był pokazany przed ocenianiem, według rotacji materiału (każda osoba miała jedną rotację)",
        "Rotation": "Rotacja"
    })
} satisfies TaskRuntimeCopyEntry
