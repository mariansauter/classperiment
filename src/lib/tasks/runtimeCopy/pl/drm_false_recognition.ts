import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "Rozpoznawanie słów",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "Pojawią się dwie krótkie listy słów. Postaraj się zapamiętać słowa. Potem przy każdym słowie testowym zdecyduj, czy było na jednej z tych list. Chodzi o dokładnie to słowo. Nawet jeśli nie masz pewności, wybierz odpowiedź, która wydaje ci się bardziej prawdopodobna. Nie rób notatek.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "Odpowiadaj przyciskami „Było” i „Nie było” albo klawiszami F i J. To, która strona oznacza „Było”, zobaczysz przed treningiem.",
        "You have up to 6 seconds for each answer.": "Na każdą odpowiedź masz do 6 sekund.",
        "You have up to 10 seconds for each answer.": "Na każdą odpowiedź masz do 10 sekund.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Dopóki trwa pokaz list, zostaw tę stronę na pierwszym planie: jeśli strona znajdzie się w tle albo pojawi się przed nią inne okno, podejście się zakończy. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 słowa treningowe, potem 2 listy po 12 słów i 28 pytań"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Było: lewy przycisk. Nie było: prawy przycisk.",
        "Not seen: left button. Seen: right button.": "Nie było: lewy przycisk. Było: prawy przycisk.",
        "Seen: left button or F. Not seen: right button or J.": "Było: lewy przycisk lub F. Nie było: prawy przycisk lub J.",
        "Not seen: left button or F. Seen: right button or J.": "Nie było: lewy przycisk lub F. Było: prawy przycisk lub J.",
        "First a short practice: two words, then two practice decisions.": "Najpierw krótki trening: dwa słowa, a potem dwa pytania treningowe.",
        // the specification's buttons
        "Start practice": "Rozpocznij trening",
        "Start main task": "Rozpocznij właściwe zadanie",
        "Seen": "Było",
        "Not seen": "Nie było",
        // the specification's screens
        "Next list": "Następna lista",
        "Decide now for each word whether it appeared in the two lists.": "Teraz przy każdym słowie zdecyduj, czy było na jednej z dwóch list.",
        "Question ": "Pytanie ",
        " of 28": " z 28",
        "No answer recorded": "Nie zapisano odpowiedzi",
        "Practice decision ": "Pytanie treningowe ",
        " of 2": " z 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "Obie odpowiedzi z treningu zostały zapisane.",
        "One practice decision was not answered.": "Jedno pytanie treningowe pozostało bez odpowiedzi.",
        "Neither practice decision was answered.": "Oba pytania treningowe pozostały bez odpowiedzi.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "Teraz pojawią się dwie listy słów. Dopóki trwa ich pokaz, zostaw tę stronę na pierwszym planie; inaczej podejście się zakończy.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "Strona była w tle albo na pierwszym planie było inne okno. To pytanie się nie liczy i nie pojawi się ponownie. Przejdź dalej, kiedy zechcesz.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "Trening został wstrzymany, bo strona była w tle albo na pierwszym planie było inne okno. Oba słowa treningowe pojawią się jeszcze raz. Przejdź dalej, kiedy zechcesz.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "Trening został wstrzymany, bo strona była w tle albo na pierwszym planie było inne okno. To pytanie treningowe pojawi się jeszcze raz. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle albo na pierwszym planie było inne okno. Przejdź dalej, kiedy zechcesz.",
        // the specification's neutral continue page
        "Continue": "Dalej",
        "Run interrupted": "Podejście przerwane",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "Podczas pokazu list słów strona znalazła się w tle albo pojawiło się przed nią inne okno. To podejście jest zapisane jako przerwane i nie wchodzi do wyników grupy; listy nie pojawią się ponownie.",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM: listy semantyczne i fałszywe rozpoznawanie",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "Podejście przerwane: podczas pokazu list słów strona znalazła się w tle albo pojawiło się przed nią inne okno. To podejście nie jest analizowane i nie wchodzi do wyników grupy.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "Your difference for the theme words (theme studied minus not studied): ": "Twoja różnica dla słów tematycznych (temat z pokazanych list minus temat spoza list): ",
        " points.": " p.p.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "Przy dwóch słowach tematycznych każdego rodzaju ta wartość zmienia się co 50 punktów procentowych i jest bardzo niepewna.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "Porównanie słów tematycznych jest niepełne; udzielone odpowiedzi są pokazane pojedynczo.",
        "You did not judge either of the two theme words of the studied lists as seen.": "Przy żadnym z dwóch słów tematycznych pasujących do pokazanych list nie padła odpowiedź „Było”.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "Rozpoznane słowa z list",
        "New control words judged as seen": "Nowe słowa kontrolne ocenione jako „Było”",
        "Never-shown theme words judged as seen": "Niepokazane słowa tematyczne ocenione jako „Było”",
        "Theme studied before": "Temat z pokazanych list",
        "Theme not studied before": "Temat spoza pokazanych list",
        " of ": " z ",
        "no valid answer": "brak ważnej odpowiedzi",
        "No answer in time:": "Brak odpowiedzi w limicie czasu:",
        " of 28": " z 28",
        "Not counted after an interruption:": "Niepoliczone po przerwaniu:",
        // the specification's resolution
        "Show the lists and test words": "Pokaż listy i słowa testowe",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "Pokaż listy i słowa tematyczne",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "Cztery słowa tematyczne (zaznaczone) nie pojawiły się na żadnej liście: dwa pasują do list powyżej, a dwa do list, których w tym podejściu nie było.",
        "List ": "Lista ",
        " · theme word ": " · słowo tematyczne: ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "Cztery słowa tematyczne (zaznaczone) nie pojawiły się na żadnej liście. Każde z nich było sprawdzane jeden raz: dwa po pokazaniu ich listy, dwa bez niej.",
        "Word": "Słowo",
        "From": "Skąd",
        "Your answer": "Twoja odpowiedź",
        "Theme word, never shown; list studied": "Słowo tematyczne, niepokazane; lista pokazana",
        "Theme word, never shown; list not studied": "Słowo tematyczne, niepokazane; lista niepokazana",
        "New (in neither list)": "Nowe (na żadnej liście)",
        "Seen": "Było",
        "Not seen": "Nie było",
        "No answer in time": "Brak odpowiedzi w limicie czasu",
        "Not counted (interruption)": "Niepoliczone (przerwanie)"
    })
} satisfies TaskRuntimeCopyEntry
