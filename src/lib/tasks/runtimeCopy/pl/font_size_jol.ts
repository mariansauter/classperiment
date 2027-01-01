import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "Uczenie się i ocenianie słów",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "Na ekranie pojawią się 24 słowa, jedno po drugim. Zapamiętaj ich jak najwięcej. Po każdym słowie oszacuj, jaka jest szansa, że przypomnisz je sobie na końcu, od 0% do 100%.",
        "You will then have one minute to type the words you remember in any order.": "Potem masz minutę na wpisanie słów, które pamiętasz, w dowolnej kolejności.",
        "You will then have 45 seconds to type the words you remember in any order.": "Potem masz 45 sekund na wpisanie słów, które pamiętasz, w dowolnej kolejności.",
        "Please do not take notes.": "Nie rób notatek.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "Najpierw jest trening: dwa słowa i 10 sekund na wpisywanie. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "2 practice words, then 24 words and one recall": "2 słowa treningowe, potem 24 słowa i jedno wpisywanie z pamięci"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "Najpierw krótki trening: dwa słowa, po każdym twoja ocena, a potem 10 sekund na ich wpisanie.",
        "Start practice": "Rozpocznij trening",
        "Practice word ": "Słowo treningowe ",
        " of 2": " z 2",
        "Word ": "Słowo ",
        " of 24": " z 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "Jak prawdopodobne jest, że na końcu przypomnisz sobie to słowo?",
        "0% – certainly not": "0% – na pewno nie",
        "100% – certainly": "100% – na pewno tak",
        "Choose a value within 5 seconds. The bar shows the time left.": "Wybierz wartość w ciągu 5 sekund. Pasek pokazuje, ile czasu zostało.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "Wpisz wszystkie słowa, które pamiętasz, w dowolnej kolejności. Po każdym słowie naciśnij klawisz Enter lub przycisk „Dodaj”. Dotychczasowe wpisy pozostają widoczne.",
        "Remaining: ": "Pozostało: ",
        "Remembered word": "Zapamiętane słowo",
        "Add": "Dodaj",
        "Remove": "Usuń",
        "Your entries": "Twoje wpisy",
        "Time is up. Your entries have been recorded.": "Czas minął. Twoje wpisy zostały zapisane.",
        "Added: ": "Dodano: ",
        "Please enter one word per entry.": "Wpisuj po jednym słowie.",
        "At most 40 characters per entry.": "Jeden wpis może mieć najwyżej 40 znaków.",
        "This word is already in your list.": "To słowo już jest na twojej liście.",
        "Input limit reached: 40 entries.": "Osiągnięto limit: 40 wpisów.",
        "The practice is over. Next come the 24 words, then the recall.": "Koniec treningu. Teraz pojawią się 24 słowa, a potem wpisujesz je z pamięci.",
        "Start main task": "Rozpocznij właściwe zadanie",
        "Run interrupted": "Podejście przerwane",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "Podczas zadania strona była w tle albo zmienił się rozmiar okna lub powiększenie. To podejście jest zapisane jako przerwane i nie wchodzi do wyników grupy.",
        "Continue": "Dalej"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "Metapamięć: wielkość czcionki i sądy o uczeniu się",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "Podejście przerwane: nie wchodzi do analizy ani do wyników grupy.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "There are too few ratings in one or both font sizes to compare expectations.": "Dla jednej lub obu wielkości czcionki jest za mało ocen, aby porównać oczekiwania.",
        "You did not enter any words. The recall rate is 0 %.": "Nie wpisano żadnych słów. Odsetek odtworzonych słów wynosi 0%.",
        "Expectation: large − small": "Oczekiwanie: duża − mała",
        "Recall: large − small": "Odtwarzanie: duża − mała",
        "pts": "p.p.",
        "mean rating, large minus small print": "średnia ocena, duża minus mała czcionka",
        "recalled share, large minus small print": "odsetek odtworzonych słów, duża minus mała czcionka",
        "Small print": "Mała czcionka",
        "Large print": "Duża czcionka",
        "mean rating; recalled": "średnia ocena; odtworzone:",
        "of 12": "z 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "Ocena minus odtwarzanie dla słów, które mają ocenę (przeszacowanie lub niedoszacowanie): mała czcionka",
        ", large print": ", duża czcionka",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "To opis twojego podejścia. Wyniki krótkiego podejścia z 24 słowami mocno się wahają; wynik całej grupy mówi więcej.",
        "Show the words": "Pokaż słowa",
        "Word": "Słowo",
        "Print": "Czcionka",
        "Your rating": "Twoja ocena",
        "Recalled": "Odtworzone",
        "large": "duża",
        "small": "mała",
        "none": "brak",
        "yes": "tak",
        "with a typo": "z literówką",
        "no": "nie",
        "Other entries are counted but not kept.": "Inne wpisy są liczone, ale nie są zapisywane."
    })
} satisfies TaskRuntimeCopyEntry
