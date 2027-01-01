import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "Zapamiętywanie par słów",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Za chwilę zobaczysz pary słów, jedną po drugiej, każdą przez cztery sekundy. Do każdego pierwszego słowa zapamiętaj drugie. Są dwie listy, jedna po drugiej. Potem zobaczysz pierwsze słowo z pary i wpiszesz drugie: najpierw dla pierwszej listy, następnie dla drugiej. Jeśli nie masz pewności, możesz zgadywać. Nie rób notatek.",
        "First you practise with two word pairs.": "Najpierw krótki trening z dwiema parami słów.",
        "Keep this page in front while the word pairs are shown.": "Nie opuszczaj tej strony, dopóki widać pary słów.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "2 pary treningowe, potem dwie listy po 15 par słów i 20 pytań"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Za chwilę zobaczysz pary słów, jedną po drugiej, każdą przez cztery sekundy. Do każdego pierwszego słowa zapamiętaj drugie. Są dwie listy, jedna po drugiej. Potem zobaczysz pierwsze słowo z pary i wpiszesz drugie: najpierw dla pierwszej listy, następnie dla drugiej. Jeśli nie masz pewności, możesz zgadywać. Nie rób notatek.",
        "First you practise with two word pairs.": "Najpierw krótki trening z dwiema parami słów.",
        "Keep this page in front while the word pairs are shown.": "Nie opuszczaj tej strony, dopóki widać pary słów.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "Trzymaj telefon pionowo: w orientacji poziomej klawiatura ekranowa zasłania słowa.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        // the progress lines
        "Practice · Pair ": "Trening · Para ",
        " of 2": " z 2",
        "List 1 · Pair ": "Lista 1 · Para ",
        "List 2 · Pair ": "Lista 2 · Para ",
        " of 15": " z 15",
        "Practice · Question ": "Trening · Pytanie ",
        "First list · Question ": "Pierwsza lista · Pytanie ",
        "Second list · Question ": "Druga lista · Pytanie ",
        " of 10": " z 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "Teraz dwa pytania treningowe. Widzisz pierwsze słowo z pary. Wpisz drugie słowo i potwierdź klawiszem Enter lub przyciskiem „Dalej”.",
        "Start practice questions": "Rozpocznij pytania treningowe",
        "Second word": "Drugie słowo",
        "Correct.": "Poprawnie.",
        "The word was: ": "Poprawne słowo: ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "Koniec treningu. Za chwilę zacznie się pierwsza lista z 15 parami słów.",
        "Start the first list": "Rozpocznij pierwszą listę",
        "The practice was paused. Continue when you are ready.": "Trening został wstrzymany. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "Koniec pierwszej listy. Za chwilę zacznie się druga lista z 15 parami słów. Te pary też zapamiętaj; później będą pytania o obie listy.",
        "Start the second list": "Rozpocznij drugą listę",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "Lista została przerwana, bo strona była w tle. Możesz przejść dalej; twoje odpowiedzi pojawią się wtedy tylko w twoim własnym wyniku, a nie w porównaniu z grupą.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "Teraz pytania o pierwszą listę. Widzisz pierwsze słowo z pary. Wpisz drugie słowo, które było z nim w parze na pierwszej liście, i potwierdź klawiszem Enter lub przyciskiem „Dalej”. Jeśli nie możesz go sobie przypomnieć, wybierz „Nie wiem”. Na każde pytanie masz dwanaście sekund.",
        "Questions about the first list": "Pytania o pierwszą listę",
        "Word from the first list": "Słowo z pierwszej listy",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "Teraz pytania o drugą listę. Za każdym razem wpisz słowo, które na drugiej liście było w parze z pokazanym słowem.",
        "Questions about the second list": "Pytania o drugą listę",
        "Word from the second list": "Słowo z drugiej listy",
        "Next": "Dalej",
        "Don’t know": "Nie wiem",
        "Type a word or choose “Don’t know”.": "Wpisz słowo lub wybierz „Nie wiem”.",
        "Only one word, please.": "Tylko jedno słowo.",
        "At most 40 characters.": "Najwyżej 40 znaków.",
        "Time is up": "Czas minął",
        "This question was interrupted and is not scored.": "To pytanie zostało przerwane i nie wlicza się do wyniku.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "Ostatnie pytanie: czy na drugiej liście były słowa, które pojawiły się już na pierwszej?",
        "Yes": "Tak",
        "No": "Nie",
        "Not sure": "Nie wiem",
        "Save answer": "Zapisz odpowiedź",
        "Continue without answering": "Dalej bez odpowiedzi",
        "Done. Thank you!": "Gotowe. Dziękujemy!",
        // "End task" (the platform's EndTaskControl)
        "End task": "Zakończ zadanie",
        "End the task now? Your answers will then not be analysed.": "Zakończyć zadanie teraz? Twoje odpowiedzi nie wejdą wtedy do analizy.",
        "Keep going": "Wróć do zadania",
        "End": "Zakończ",
        "The task will pause after this word pair.": "Zadanie zatrzyma się po tej parze słów.",
        "The task will pause after this question.": "Zadanie zatrzyma się po tym pytaniu."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "Twój wynik",
        "You skipped the task.": "Zadanie pominięte.",
        "You ended the task early. Your answers were not analysed.": "Zadanie zakończone przed czasem. Twoje odpowiedzi nie weszły do analizy.",
        "A study list was interrupted; your answers are not part of the class comparison.": "Jedna z list została przerwana; twoje odpowiedzi nie wchodzą do porównania z grupą.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "First list asked": "Pytania o pierwszą listę",
        "Second list asked": "Pytania o drugą listę",
        "Cue word only in the first list": "Słowo-wskazówka tylko na pierwszej liście",
        "Cue word also in the second list": "Słowo-wskazówka także na drugiej liście",
        "Cue word only in the second list": "Słowo-wskazówka tylko na drugiej liście",
        "Cue word also in the first list": "Słowo-wskazówka także na pierwszej liście",
        " of ": " z ",
        "Retroactive interference": "Interferencja retroaktywna",
        "Proactive interference": "Interferencja proaktywna",
        "Answers from the other list": "Słowa z niewłaściwej listy",
        "points": "p.p.",
        "not available": "brak danych",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "Tak było zbudowane zadanie: dziesięć słów-wskazówek pojawiło się na obu listach, za każdym razem z innym drugim słowem. U ciebie na przykład najpierw „",
        "”, then “": "”, potem „",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "”. Kolejnych dziesięć słów-wskazówek było tylko na jednej z dwóch list. Gdy druga lista utrudnia przypominanie sobie pierwszej, jest to interferencja retroaktywna; gdy pierwsza lista utrudnia przypominanie sobie drugiej – interferencja proaktywna. Wartość dodatnia oznacza mniej poprawnych odpowiedzi przy słowach-wskazówkach z obu list. Przy pięciu parach na warunek każda pojedyncza odpowiedź zmienia twój wynik o 20 punktów procentowych lub więcej, dlatego nie mówi on nic o twojej pamięci. Po jednokrotnym obejrzeniu 30 par mało poprawnych odpowiedzi to rzecz normalna.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "Słowo-wskazówka",
        "First list": "Pierwsza lista",
        "Second list": "Druga lista",
        "Asked about": "Sprawdzana lista",
        "only in the first list": "tylko na pierwszej liście",
        "in both lists": "na obu listach",
        "only in the second list": "tylko na drugiej liście",
        "cue – word": "wskazówka – słowo",
        "cue – word 1": "wskazówka – słowo 1",
        "cue – word 2": "wskazówka – słowo 2",
        "first list": "pierwsza lista",
        "second list": "druga lista",
        "Example of a cue word in both lists: “": "Przykład słowa-wskazówki z obu list: „",
        "” in the first list, “": "” na pierwszej liście, „",
        "” in the second.": "” na drugiej.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "Pięć słów-wskazówek w każdym wierszu; o każde było jedno pytanie. Interferencja retroaktywna: wiersz 1 − wiersz 2. Interferencja proaktywna: wiersz 3 − wiersz 4."
    })
} satisfies TaskRuntimeCopyEntry
