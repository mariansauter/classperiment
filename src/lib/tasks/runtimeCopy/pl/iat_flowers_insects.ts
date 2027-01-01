import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "Sortowanie słów",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "Przyporządkuj słowa do jednej z dwóch stron. U góry widać, które kategorie są po lewej, a które po prawej. Odpowiadaj jak najszybciej i jak najdokładniej. Jeśli pojawi się krzyżyk, wybierz właściwą stronę, aby przejść dalej. Kategorie zmieniają się między niektórymi etapami, więc za każdym razem przeczytaj nową instrukcję. Etapów jest siedem. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "Klawisz F oznacza lewą stronę, a klawisz J prawą. Na ekranie dotykowym używaj dwóch przycisków po bokach ekranu.",
        "Total trials: 190 in 7 sections": "Liczba prób: 190 w 7 etapach"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "W tym zadaniu każde słowo należy do dokładnie jednej z tych kategorii. Zawsze przyporządkowuj słowa według tego podziału.",
        "Start the first section": "Rozpocznij pierwszy etap",
        "Back to the section": "Wróć do etapu",
        "End run": "Zakończ podejście",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "Zakończyć podejście teraz? Twoje dotychczasowe odpowiedzi zostaną zapisane, ale bez wszystkich siedmiu etapów nie da się obliczyć wskaźnika D.",
        "Continue the task": "Wróć do zadania",
        "Yes, end the run": "Tak, zakończ podejście",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "Kategorie Blumen i Insekten zamieniły się teraz stronami. Angenehm i Unangenehm zostają po swoich stronach.",
        "The sides for Kwiaty and Owady are now swapped. Przyjemne and Nieprzyjemne keep their sides.": "Kategorie Kwiaty i Owady zamieniły się teraz stronami. Przyjemne i Nieprzyjemne zostają po swoich stronach.",
        "When you are ready, start section 1 of 7.": "Kiedy zechcesz, rozpocznij etap 1 z 7.",
        "When you are ready, start section 2 of 7.": "Kiedy zechcesz, rozpocznij etap 2 z 7.",
        "When you are ready, start section 3 of 7.": "Kiedy zechcesz, rozpocznij etap 3 z 7.",
        "When you are ready, start section 4 of 7.": "Kiedy zechcesz, rozpocznij etap 4 z 7.",
        "When you are ready, start section 5 of 7.": "Kiedy zechcesz, rozpocznij etap 5 z 7.",
        "When you are ready, start section 6 of 7.": "Kiedy zechcesz, rozpocznij etap 6 z 7.",
        "When you are ready, start section 7 of 7.": "Kiedy zechcesz, rozpocznij etap 7 z 7.",
        "Start section 1": "Rozpocznij etap 1",
        "Start section 2": "Rozpocznij etap 2",
        "Start section 3": "Rozpocznij etap 3",
        "Start section 4": "Rozpocznij etap 4",
        "Start section 5": "Rozpocznij etap 5",
        "Start section 6": "Rozpocznij etap 6",
        "Start section 7": "Rozpocznij etap 7",
        "Show the category overview": "Pokaż przegląd kategorii",
        "Section ": "Etap ",
        " of 7": " z 7",
        " of ": " z ",
        "Please sort the word to one of the two sides.": "Przyporządkuj słowo do jednej z dwóch stron.",
        "Wrong side": "Niewłaściwa strona",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo telefon został obrócony do pionu. To słowo się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "Zadanie zostało wstrzymane, bo telefon został obrócony do pionu. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle albo jej okno było nieaktywne. To słowo się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle albo jej okno było nieaktywne. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "IAT: flowers and insects": "IAT: kwiaty i owady",
        "Your observed D score is ": "Twój zaobserwowany wskaźnik D wynosi ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". W tym zadaniu wartości dodatnie oznaczają szybsze odpowiedzi dla pary kwiaty + przyjemne, a ujemne dla pary owady + przyjemne. Wynik może się zmieniać między podejściami.",
        "No D score could be computed for your run:": "Nie udało się obliczyć wskaźnika D dla tego podejścia:",
        "The run was ended early.": "Podejście zakończone przed czasem.",
        "Too few usable answers after an interruption.": "Za mało odpowiedzi nadających się do analizy po przerwaniu zadania.",
        "Too few usable answers because some answers took longer than 10 seconds.": "Za mało odpowiedzi nadających się do analizy, bo niektóre trwały dłużej niż 10 sekund.",
        "Too many answers were faster than 300 ms.": "Zbyt wiele odpowiedzi trwało krócej niż 300 ms.",
        "Too few usable answers in at least one combined section.": "Za mało odpowiedzi nadających się do analizy w co najmniej jednym etapie łączonym.",
        "The answer times showed no measurable spread.": "W czasach odpowiedzi nie było mierzalnego rozrzutu.",
        "Your participation is counted.": "Twój udział został policzony.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "D score": "Wskaźnik D",
        "positive: faster for flowers + pleasant": "dodatni: szybciej dla pary kwiaty + przyjemne",
        "Time A: flowers + pleasant": "Czas A: kwiaty + przyjemne",
        "Time B: insects + pleasant": "Czas B: owady + przyjemne",
        "mean, incl. error correction": "średnia, razem z poprawianiem błędów",
        "First answer wrong, A": "Pierwsza odpowiedź błędna, A",
        "First answer wrong, B": "Pierwsza odpowiedź błędna, B",
        "of the valid trials": "spośród ważnych prób",
        "Usable answers": "Odpowiedzi do analizy",
        "of 120 in sections 3, 4, 6 and 7": "z 120 w etapach 3, 4, 6 i 7",
        "Your start: insects + pleasant together in sections 3 and 4.": "U ciebie najpierw: owady + przyjemne razem w etapach 3 i 4.",
        "Your start: flowers + pleasant together in sections 3 and 4.": "U ciebie najpierw: kwiaty + przyjemne razem w etapach 3 i 4.",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "Czas jest liczony od pojawienia się słowa do poprawnej odpowiedzi, razem z poprawką po krzyżyku. Odpowiedzi powyżej 10 s i próby wykluczone z przyczyn technicznych nie są uwzględniane."
    })
} satisfies TaskRuntimeCopyEntry
