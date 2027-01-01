import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "Słowa w kolorze",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "Naciśnij klawisz lub przycisk, który odpowiada kolorowi czcionki. Odpowiadaj jak najszybciej i jak najdokładniej. Znaczenie słowa nie jest ważne dla twojej odpowiedzi.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "Cztery stałe przyciski od lewej do prawej: Niebieski, Zielony, Pomarańczowy, Fioletowy (klawisze F, G, H, J). Ich położenie się nie zmienia.",
        "Blue": "Niebieski",
        "Green": "Zielony",
        "Orange": "Pomarańczowy",
        "Violet": "Fioletowy",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "Najpierw 12 prób treningowych z ####, potem cztery bloki ze słowami. Po każdym z trzech pierwszych bloków jest krótka automatyczna przerwa.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "Liczba prób: 12 treningowych, potem 96 w 4 blokach"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "Niebieski",
        "Green": "Zielony",
        "Orange": "Pomarańczowy",
        "Violet": "Fioletowy",
        "Font colour": "Kolor czcionki",
        // the progress lines
        "Block ": "Blok ",
        " of 4": " z 4",
        "Practice": "Trening",
        "Trial ": "Próba ",
        " of 12": " z 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "W tym zadaniu pojawiają się też nieprzyjemne słowa, na przykład związane z niebezpieczeństwem i stratą. Możesz przerwać udział w każdej chwili.",
        "First 12 practice trials with ####, then four blocks with words.": "Najpierw 12 prób treningowych z ####, potem cztery bloki ze słowami.",
        "Can you tell the four font colours apart here?": "Czy na tym ekranie wyraźnie rozróżniasz cztery kolory czcionki?",
        "Yes, start practice": "Tak, rozpocznij trening",
        "Skip today": "Pomiń dzisiaj",
        // the specification's practice feedback
        "Correct": "Poprawnie",
        "Other colour": "Inny kolor",
        "Please answer faster": "Odpowiadaj szybciej",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " z 4 ukończony",
        "The next block starts in": "Następny blok zacznie się za",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle albo na pierwszym planie było inne okno. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "Koniec treningu. Teraz będą się pojawiać słowa. Nadal reaguj tylko na kolor czcionki. W części głównej nie ma informacji, czy odpowiedź była poprawna.",
        "Start main part": "Rozpocznij część główną",
        "Please check the colour keys again. You can repeat the practice once.": "Sprawdź jeszcze raz, który klawisz oznacza który kolor. Możesz raz powtórzyć trening.",
        "Repeat practice": "Powtórz trening",
        "Please check the colour keys again before you start.": "Zanim zaczniesz, sprawdź jeszcze raz, który klawisz oznacza który kolor.",
        "Done. Thank you.": "Gotowe. Dziękujemy.",
        // "End task" and its question
        "End task": "Zakończ zadanie",
        "The run will remain incomplete and is not part of the comparison. End the task?": "To podejście pozostanie nieukończone i nie wejdzie do porównania. Zakończyć zadanie?",
        "The question about ending follows after this trial.": "Pytanie o zakończenie pojawi się po tej próbie."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "Emocjonalne zadanie Stroopa: nazywanie kolorów",
        "You skipped the task today. You can still take part in the discussion.": "Zadanie dzisiaj pominięte. Nadal możesz wziąć udział we wspólnym omówieniu.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "Zadanie zakończone przed czasem. To podejście jest nieukończone i nie wchodzi do porównania.",
        "Your observed difference is": "Różnica w twoim podejściu wynosi",
        ": negative minus neutral words.": ": słowa negatywne minus neutralne.",
        "A single run varies a lot; it is not a test result.": "Wyniki pojedynczych podejść mocno się wahają. To nie jest wynik testu.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "Za mało poprawnych odpowiedzi z czasem nadającym się do analizy, aby zrobić to porównanie.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "Difference": "Różnica",
        "negative minus neutral words": "słowa negatywne minus neutralne",
        "Negative words": "Słowa negatywne",
        "Neutral words": "Słowa neutralne",
        "Errors:": "Błędy:",
        "Your four blocks in the order shown": "Twoje cztery bloki w kolejności, w jakiej się pojawiły",
        "Block": "Blok",
        "Words": "Słowa",
        "Median": "Mediana",
        "Correct of 24": "Poprawne z 24",
        "Usable times": "Czasy do analizy",
        "Not shown": "Nie pokazano",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "Czasy do analizy to czasy poprawnych odpowiedzi od 200 do 1800 ms w próbach bez przerwania. Blok się liczy, gdy ma co najmniej 18 z 24 poprawnych odpowiedzi i co najmniej 12 czasów do analizy; twoje wartości można obliczyć tylko ze wszystkich czterech bloków.",
        "Errors: another colour or no answer in time.": "Błędy: inny kolor albo brak odpowiedzi w limicie czasu."
    })
} satisfies TaskRuntimeCopyEntry
