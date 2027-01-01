import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "Kategorie i przykłady",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Na ekranie pojawiają się pary: kategoria i przykład, np. POGODA – Grad. Dobrze zapamiętaj te pary. Potem pojawią się pytania o niektóre przykłady: zobaczysz kategorię oraz początek słowa i wpiszesz całe słowo. Po krótkim zadaniu z cyframi będą kolejne pytania o pary. Nie rób notatek i trzymaj tę stronę na pierwszym planie.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "Dalej",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "Kategorie i przykłady",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Na ekranie pojawiają się pary: kategoria i przykład, np. POGODA – Grad. Dobrze zapamiętaj te pary. Potem pojawią się pytania o niektóre przykłady: zobaczysz kategorię oraz początek słowa i wpiszesz całe słowo. Po krótkim zadaniu z cyframi będą kolejne pytania o pary. Nie rób notatek i trzymaj tę stronę na pierwszym planie.",
        "Try the procedure": "Wypróbuj zadanie",
        "Skip task": "Pomiń zadanie",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "Trening został wstrzymany. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "Teraz dwa pytania próbne. Wpisz całe słowo i naciśnij Enter lub „Dalej”.",
        "Start the sample questions": "Pokaż pytania próbne",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "Teraz na ekranie pojawią się 24 pary: kategoria i przykład, każda na 3 sekundy. Zapamiętaj jak najwięcej par. Nie rób notatek.",
        "Start the pairs": "Pokaż pary",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "Strona była w tle, więc pokazywanie par zostało przerwane. To podejście nie wchodzi do porównania z grupą, ale nadal możesz dokończyć zadanie.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "Teraz kilka pytań o pary. Widzisz kategorię i dwie pierwsze litery słowa z jednej z par. Wpisz całe słowo i naciśnij Enter lub „Dalej”. Jeśli nic nie przychodzi ci do głowy, naciśnij „Dalej”. Na każde pytanie masz najwyżej 7 sekund.",
        "Start the questions": "Pokaż pytania",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "Strona była w tle, więc pytania zostały przerwane. To podejście nie wchodzi do porównania z grupą, ale nadal możesz dokończyć zadanie.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "Krótkie zadanie z cyframi: przy każdej cyfrze zdecyduj, czy jest parzysta, czy nieparzysta. Klawisz F lub „parzysta”, klawisz J lub „nieparzysta”. Każda cyfra jest widoczna przez 3 sekundy.",
        "Start the digits": "Pokaż cyfry",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "Na koniec: widzisz kategorię i pierwszą literę słowa z jednej z par. Wpisz całe słowo. Nie zobaczysz, czy odpowiedź była poprawna. Na każde pytanie masz najwyżej 8 sekund.",
        "Start the final questions": "Pokaż pytania końcowe",
        "The page was in the background. This question does not count. The next question follows.": "Strona była w tle. To pytanie się nie liczy. Teraz następne pytanie.",
        "Done. Your answers are saved.": "Gotowe. Twoje odpowiedzi są zapisane.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "Trening · Para ",
        " of 2": " z 2",
        "Pair ": "Para ",
        " of 24": " z 24",
        "Practice · Question ": "Trening · Pytanie ",
        "Question ": "Pytanie ",
        " of 18": " z 18",
        "Digit ": "Cyfra ",
        " of 10": " z 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "Poprawnie.",
        "The word was: ": "Szukane słowo: ",
        "word begins with": "słowo zaczyna się na",
        "Please type one word only.": "Wpisz tylko jedno słowo.",
        "At most 40 characters.": "Najwyżej 40 znaków.",
        "Nothing comes to mind? Just press “Next”.": "Nic nie przychodzi ci do głowy? Naciśnij „Dalej”.",
        // the digits
        "Even or odd?": "Parzysta czy nieparzysta?",
        "even": "parzysta",
        "odd": "nieparzysta",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "Zakończ zadanie",
        "End the task now? Your answers so far will then not be analysed.": "Zakończyć zadanie? Twoje dotychczasowe odpowiedzi nie wejdą wtedy do analizy.",
        "Continue task": "Wróć do zadania",
        "The task stops after the current pair, question or digit.": "Zadanie zatrzyma się po bieżącej parze, bieżącym pytaniu lub bieżącej cyfrze."
    }),
    summary: section({
        "You skipped the task.": "Zadanie pominięte.",
        "You ended the task early. No result was computed.": "Zadanie zakończone przed czasem. Wynik nie został obliczony.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "Słowa ćwiczone (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "Słowa porównawcze dla Rp+ (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "Słowa niećwiczone z ćwiczonych kategorii (Rp−)",
        "Comparison words for Rp− (Nrp−)": "Słowa porównawcze dla Rp− (Nrp−)",
        " of ": " z ",
        "Your difference Nrp− minus Rp−: ": "Twoja różnica, Nrp− minus Rp−: ",
        "Your practice benefit Rp+ minus Nrp+: ": "Twój zysk z ćwiczenia, Rp+ minus Nrp+: ",
        "cannot be determined": "nie da się ustalić",
        " points": " p.p.",
        "In the first questions you practised words from: ": "W pierwszych pytaniach ćwiczone były słowa z kategorii: ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "Przy sześciu słowach na warunek jedno słowo zmienia twoją wartość o ok. 17 punktów procentowych. Twoja własna wartość jest więc bardzo niepewna; dopiero średnia grupy coś mówi.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "Twoje podejście nie wchodzi do porównania z grupą, bo to zadanie było już wcześniej rozpoczęte na tym urządzeniu.",
        "Your run is not in the class comparison because the first questions were interrupted.": "Twoje podejście nie wchodzi do porównania z grupą, bo pierwsze pytania zostały przerwane.",
        "Your run is not in the class comparison because the pairs were interrupted.": "Twoje podejście nie wchodzi do porównania z grupą, bo pokazywanie par zostało przerwane.",
        "Your run is not in the class comparison because the first questions have no answer.": "Twoje podejście nie wchodzi do porównania z grupą, bo w pierwszych pytaniach nie ma żadnej odpowiedzi.",
        "Your run is not in the class comparison because the final questions have no answer.": "Twoje podejście nie wchodzi do porównania z grupą, bo w pytaniach końcowych nie ma żadnej odpowiedzi.",
        "Your run is not in the class comparison because too few questions were valid.": "Twoje podejście nie wchodzi do porównania z grupą, bo ważnych pytań było za mało.",
        "Your run is not in the class comparison because it used an earlier word list.": "Twoje podejście nie wchodzi do porównania z grupą, bo korzystało z wcześniejszej listy słów.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "Kategorie do ćwiczenia zostały przydzielone losowo. Serwer przydzielał po kolei cztery wersje, więc w całej grupie każda kategoria i każde słowo były ćwiczone mniej więcej tak samo często. Pytanie brzmiało, jak ćwiczenie niektórych słów wpływa na inne słowa z tej samej kategorii.",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "Kategorie do ćwiczenia zostały przydzielone losowo. Przy wielu osobach każda kategoria i każde słowo są ćwiczone tak samo często. Pytanie brzmiało, jak ćwiczenie niektórych słów wpływa na inne słowa z tej samej kategorii.",
        // the projector's panel (rendered with this section)
        "German word material": "Niemiecki materiał słowny",
        "English word material": "Angielski materiał słowny",
        "Half": "Połowa",
        "Category": "Kategoria",
        "Set 1": "Zestaw 1",
        "Set 2": "Zestaw 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "Serwer przydzielił każdej osobie połowę i zestaw do ćwiczenia (wersje A1, A2, B1, B2)."
    })
} satisfies TaskRuntimeCopyEntry
