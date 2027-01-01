import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "Zapamiętywanie listy słów",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "Za chwilę na ekranie pojawią się pojedyncze słowa. Postaraj się je zapamiętać. Potem będzie krótkie zadanie, a po nim wpiszesz wszystkie słowa, które jeszcze pamiętasz. Kolejność jest dowolna.",
        "Please do not take notes.": "Nie rób notatek.",
        "First you practise with two words and 10 seconds of typing.": "Najpierw krótki trening: dwa słowa i 10 sekund na ich wpisanie.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "Trzymaj tę stronę na pierwszym planie, dopóki widać słowa i cyfry. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 słowa treningowe, potem 36 słów, dziesięć cyfr i 90 sekund na wpisywanie"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "Zapamiętane słowo",
        "Add": "Dodaj",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "Niektóre słowa odnoszą się do zagrożenia lub nieprzyjemnych uczuć. Możesz pominąć to zadanie albo zakończyć je w każdej chwili.",
        "First a short practice: two words, then 10 seconds to type them.": "Najpierw krótki trening: dwa słowa, potem 10 sekund na ich wpisanie.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        // the digits
        "Even or odd?": "Parzysta czy nieparzysta?",
        "even": "parzysta",
        "odd": "nieparzysta",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "Pozostały czas: ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "Wpisuj po jednym słowie i zatwierdzaj każde klawiszem Enter lub przyciskiem „Dodaj”. Wpisy możesz usuwać i poprawiać, dopóki nie minie czas.",
        "Remove": "Usuń",
        "Your entries": "Twoje wpisy",
        "Your entries have been recorded.": "Twoje wpisy zostały zapisane.",
        "Added: ": "Dodano: ",
        "Please enter one word per entry.": "Wpisuj po jednym słowie.",
        "At most 40 characters per entry.": "Najwyżej 40 znaków w jednym wpisie.",
        "This word is already in your list.": "To słowo już jest na twojej liście.",
        "Input limit reached: 40 entries.": "Osiągnięto limit: 40 wpisów.",
        "Finish recall": "Zakończ wpisywanie",
        "Finish the recall now? You cannot enter more words afterwards.": "Zakończyć wpisywanie? Potem nie można już dodać słów.",
        "Keep typing": "Wpisuj dalej",
        "Finish": "Zakończ",
        "Your recall took": "Przypominanie słów trwało",
        " seconds": " s",
        " second": " s",
        "Time is up.": "Czas minął.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "Trening został wstrzymany. Dwa słowa treningowe pojawią się jeszcze raz. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        "The practice is over. The word list follows now.": "Koniec treningu. Teraz pojawi się lista słów.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "Potem pojawi się dziesięć cyfr, każda na 3 sekundy. Przy każdej zdecyduj, czy jest parzysta, czy nieparzysta. Następnie masz 90 sekund na wpisanie słów.",
        "Even: left button or F. Odd: right button or J.": "Parzysta: lewy przycisk lub F. Nieparzysta: prawy przycisk lub J.",
        "Even: left button. Odd: right button.": "Parzysta: lewy przycisk. Nieparzysta: prawy przycisk.",
        "Keep this page in front while the words and the digits are shown.": "Trzymaj tę stronę na pierwszym planie, dopóki widać słowa i cyfry.",
        "Start the word list": "Pokaż listę słów",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "Lista słów została przerwana, więc ten wynik nie wchodzi do porównania z grupą.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "Zadanie z cyframi zostało przerwane, więc ten wynik nie wchodzi do porównania z grupą.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "Lista nie pojawi się ponownie. Teraz cyfry i wpisywanie słów; na końcu zobaczysz swój wynik.",
        "The remaining digits and the recall follow; you will see your own result.": "Teraz pozostałe cyfry i wpisywanie słów; na końcu zobaczysz swój wynik.",
        "The recall follows; you will see your own result.": "Teraz wpisywanie słów; na końcu zobaczysz swój wynik.",
        // "End task" (the platform's EndTaskControl)
        "End task": "Zakończ zadanie",
        "End the task now? Your answers so far are then not evaluated.": "Zakończyć zadanie? Twoje dotychczasowe odpowiedzi nie wejdą wtedy do analizy.",
        "Continue the task": "Wróć do zadania",
        "End the task": "Zakończ zadanie",
        "The task ends after the current word or digit.": "Zadanie zakończy się po bieżącym słowie lub bieżącej cyfrze."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "Negatywne / zagrożenie",
        "Neutral / tools": "Neutralne / narzędzia",
        "Neutral / mixed": "Neutralne / mieszane",
        "(recalled)": "(przypomniane)",
        "Emotional word memory and semantic relatedness": "Pamięć słów emocjonalnych i pokrewieństwo semantyczne",
        "You skipped the task.": "Zadanie pominięte.",
        "You ended the task early. No result was computed.": "Zadanie zakończone przed czasem. Wynik nie został obliczony.",
        "The word list was interrupted; this recall is not part of the class comparison.": "Lista słów została przerwana, więc ten wynik nie wchodzi do porównania z grupą.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "Zadanie z cyframi zostało przerwane, więc ten wynik nie wchodzi do porównania z grupą.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "Your difference, negative minus tool words: ": "Twoja różnica, słowa negatywne minus narzędzia: ",
        " points.": " p.p.",
        "Descriptive comparisons: negative minus mixed words": "Porównania opisowe: słowa negatywne minus mieszane",
        " points, tool minus mixed words": " p.p., narzędzia minus słowa mieszane",
        "With twelve words per group, each value moves in steps of about 8 points.": "Każda z trzech grup liczy dwanaście słów, więc wartości zmieniają się skokami co ok. 8 punktów procentowych.",
        " of 12": " z 12",
        "Your recall took": "Przypominanie słów trwało",
        " seconds": " s",
        " second": " s",
        " (finished early)": " (zakończone przed czasem)",
        "Other entries (counted, not kept):": "Inne wpisy (policzone, ale niezapisane):",
        "; repeated entries of a word:": "; powtórne wpisy tego samego słowa:",
        "You did not enter any words. Your recall counts as 0 %.": "Brak wpisanych słów. Twój wynik przypominania to 0%.",
        "The three word groups": "Trzy grupy słów",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "Różnica może się wiązać z treścią emocjonalną, pokrewieństwem słów, ich znajomością albo cechami pojedynczych słów. Narzędzia to neutralna grupa słów powiązanych tematycznie, która służy do porównania. Słowa z tej wersji dydaktycznej nie mają jeszcze norm pod tym względem.",
        "Ticked and bold: the words you recalled.": "Ze znacznikiem i pogrubione: przypomniane słowa.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "To osobna, krótka wersja zadania z natychmiastowym odtwarzaniem. Na jego podstawie nie można oceniać pamięci długotrwałej, konsolidacji emocjonalnej ani indywidualnych cech psychicznych.",
        // the projector's panel (rendered with this section)
        "German word list": "Niemiecka lista słów",
        "English word list": "Angielska lista słów"
    })
} satisfies TaskRuntimeCopyEntry
