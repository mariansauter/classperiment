import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "Pomieszczenie i przedmioty",
        "Look at the room carefully. A few short tasks follow.": "Przyjrzyj się uważnie pomieszczeniu. Potem będzie kilka krótkich zadań.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "Najpierw krótko sprawdzisz rozmiar: zobaczysz, jak duże będzie pomieszczenie. Odpowiedz przyciskami na ekranie.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "Później odpowiadasz dwoma przyciskami na ekranie albo klawiszami F i J.",
        "Later you answer with two buttons on the screen.": "Później odpowiadasz dwoma przyciskami na ekranie.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Gdy widać pomieszczenie, ta strona musi być na pierwszym planie: jeśli znajdzie się w tle, na pierwszy plan wejdzie inne okno albo zmieni się widok, podejście się zakończy. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "A size check, a room for 30 seconds, then a few short tasks": "Sprawdzenie rozmiaru, pomieszczenie przez 30 sekund, potem kilka krótkich zadań"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Było: lewy przycisk. Nie było: prawy przycisk.",
        "Not seen: left button. Seen: right button.": "Nie było: lewy przycisk. Było: prawy przycisk.",
        "Seen: left button or F. Not seen: right button or J.": "Było: lewy przycisk lub F. Nie było: prawy przycisk lub J.",
        "Not seen: left button or F. Seen: right button or J.": "Nie było: lewy przycisk lub F. Było: prawy przycisk lub J.",
        // the size check
        "Before the start: a short size check.": "Przed rozpoczęciem: krótkie sprawdzenie rozmiaru.",
        "The room will be shown at this size. Can you clearly make out both objects?": "Pomieszczenie będzie pokazane w tym rozmiarze. Czy widzisz wyraźnie oba przedmioty?",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "Użyj większego widoku albo obróć urządzenie.",
        "Please zoom the page back to its normal size before you start.": "Przed rozpoczęciem przywróć normalne powiększenie strony.",
        "I can clearly make out both": "Widzę wyraźnie oba",
        "Not clearly": "Niewyraźnie",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "Teraz przez 30 sekund będzie widać pomieszczenie. Przyjrzyj mu się uważnie.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "Potem pojawi się dziesięć cyfr, jedna co 3 sekundy. Przy każdej cyfrze zdecyduj, czy jest parzysta, czy nieparzysta.",
        "Even: left button or F. Odd: right button or J.": "Parzysta: lewy przycisk lub F. Nieparzysta: prawy przycisk lub J.",
        "Even: left button. Odd: right button.": "Parzysta: lewy przycisk. Nieparzysta: prawy przycisk.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "Gdy widać pomieszczenie, ta strona musi być na pierwszym planie; w przeciwnym razie podejście się zakończy.",
        "Show the room": "Pokaż pomieszczenie",
        // the picture's neutral accessible name
        "Picture of a room": "Obrazek pomieszczenia",
        // the digits
        "Even or odd?": "Parzysta czy nieparzysta?",
        "even": "parzysta",
        "odd": "nieparzysta",
        // the test
        "Object ": "Przedmiot ",
        " of 16": " z 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "Czy ten przedmiot było widać na obrazku?",
        "Seen": "Było",
        "Not seen": "Nie było",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "Przy każdym przedmiocie zdecyduj, czy było go widać na obrazku. Odpowiadaj z pamięci. Teraz nie możesz już wrócić do obrazka.",
        "You have up to 6 seconds for each object.": "Na każdy przedmiot masz do 6 sekund.",
        "Start": "Rozpocznij",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "Strona była w tle albo na pierwszym planie było inne okno. Ten przedmiot się nie liczy i nie pojawi się ponownie. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        "Run interrupted": "Podejście przerwane",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "Gdy było widać pomieszczenie, strona znalazła się w tle, na pierwszy plan weszło inne okno albo zmienił się widok. To podejście jest zapisane jako przerwane i nie wchodzi do wyników grupy; pomieszczenie nie pojawi się ponownie.",
        "OK": "OK",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "Pamięć sceny oparta na schemacie: co było w biurze?",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "Podejście przerwane: gdy było widać pomieszczenie, strona znalazła się w tle, na pierwszy plan weszło inne okno albo zmienił się widok. To podejście nie jest analizowane i nie wchodzi do wyników grupy.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "Twoja różnica w fałszywych rozpoznaniach (brakujące przedmioty typowe dla biura minus brakujące nietypowe): ",
        " points.": " p.p.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "Przy czterech przedmiotach każdego rodzaju ta wartość zmienia się dużymi skokami i jest bardzo niepewna.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "Do porównania brakuje odpowiedzi dotyczących kilku przedmiotów.",
        // the four cells
        "In the picture: judged as seen": "Na obrazku: odpowiedź „Było”",
        "Not in the picture: judged as seen": "Brak na obrazku: odpowiedź „Było”",
        "Office-typical objects": "Przedmioty typowe dla biura",
        "Unusual objects": "Przedmioty nietypowe",
        " of ": " z ",
        "no valid answer": "brak ważnej odpowiedzi",
        "No answer in time:": "Brak odpowiedzi w limicie czasu:",
        " of 16": " z 16",
        "Not counted after an interruption:": "Nie liczą się z powodu przerwania:",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "Na każdym z dwóch obrazków były inne przedmioty. Dzięki temu można porównać dla każdego przedmiotu, jak często pada odpowiedź „Było”, gdy przedmiot naprawdę jest na obrazku, a jak często, gdy go tam nie ma.",
        "Picture A": "Obrazek A",
        "Picture B": "Obrazek B",
        "your picture": "twój obrazek",
        "Office-typical: ": "Typowe dla biura: ",
        "Unusual: ": "Nietypowe: ",
        "Object": "Przedmiot",
        "In picture": "Na obrazku",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "Zacieniowane wiersze: przedmioty z twojego obrazka. Odpowiedzi pogrubione: odpowiedź „Było”, mimo że przedmiotu nie było na twoim obrazku.",
        "Your answer": "Twoja odpowiedź",
        "office-typical": "typowy dla biura",
        "unusual": "nietypowy",
        "Seen": "Było",
        "Not seen": "Nie było",
        "No answer in time": "Brak odpowiedzi w limicie czasu",
        "Not counted (interruption)": "Nie liczy się (przerwano)",
        "not asked": "nie było pytania"
    })
} satisfies TaskRuntimeCopyEntry
