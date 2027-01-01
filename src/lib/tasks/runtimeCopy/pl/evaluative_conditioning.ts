import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "Nazwy i wrażenia",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Najpierw oceniasz kilka wymyślonych nazw. Potem nazwy pojawiają się razem ze słowami. Uważnie oglądaj te pary. Na koniec jeszcze raz oceniasz nazwy według własnego wrażenia. W tych ocenach nie ma dobrych ani złych odpowiedzi.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "Odpowiadasz jednym z siedmiu przycisków, od −3 (bardzo nieprzyjemne) do +3 (bardzo przyjemne). Naciśnij przycisk na ekranie, a na klawiaturze użyj klawiszy strzałek i klawisza Enter. Na każdą nazwę masz najwyżej 6 sekund.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Gdy widać nazwy i słowa, ta strona musi być na pierwszym planie: jeśli znajdzie się w tle albo na pierwszy plan wejdzie inne okno, runda się skończy. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "1 ocena próbna, 6 nazw, 48 par w dwóch częściach, jeszcze raz 6 nazw, 12 słów, 6 krótkich pytań"
    }),
    runner: section({
        "Names and Impressions": "Nazwy i wrażenia",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Najpierw oceniasz kilka wymyślonych nazw. Potem nazwy pojawiają się razem ze słowami. Uważnie oglądaj te pary. Na koniec jeszcze raz oceniasz nazwy według własnego wrażenia. W tych ocenach nie ma dobrych ani złych odpowiedzi.",
        // the specification's buttons
        "Start rating": "Rozpocznij ocenianie",
        "Start pairings": "Rozpocznij pokaz par",
        "Continue": "Dalej",
        "Skip task": "Pomiń zadanie",
        "Pairings: part ": "Pary: część ",
        " of 2": " z 2",
        "Name ": "Nazwa ",
        " of 6": " z 6",
        "Word ": "Słowo ",
        " of 12": " z 12",
        "Question ": "Pytanie ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "Jak przyjemne wrażenie robi na tobie ta nazwa?",
        "very unpleasant": "bardzo nieprzyjemne",
        "neutral": "neutralne",
        "very pleasant": "bardzo przyjemne",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "Jak przyjemne wrażenie robi na tobie to słowo?",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "Jakie słowa najczęściej pojawiały się z tą nazwą?",
        "pleasant words": "przyjemne słowa",
        "unpleasant words": "nieprzyjemne słowa",
        "neutral words": "neutralne słowa",
        "don't know": "nie wiem",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "Nie zapisano oceny",
        "No answer recorded": "Nie zapisano odpowiedzi",
        // the practice rating
        "Practice rating: this name does not appear again.": "Ocena próbna: ta nazwa już się nie pojawi.",
        "With the keyboard: arrow keys, then Enter.": "Na klawiaturze: klawisze strzałek, potem Enter.",
        "Recorded: ": "Zapisano: ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "Także w następnych ocenach liczy się pierwszy wybór; na każdą nazwę masz najwyżej 6 sekund.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "Za chwilę nazwy będą się pojawiać razem ze słowami. Uważnie oglądaj te pary.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "Podczas pokazu par (około minuty na każdą część) ta strona musi być na pierwszym planie; w przeciwnym razie runda się skończy.",
        "Short break. When you are ready, press “Continue”.": "Krótka przerwa. Kiedy zechcesz, naciśnij „Dalej”.",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "Jak przyjemne wrażenie robią na tobie nazwy teraz? Oceń każdą nazwę według obecnego wrażenia.",
        "To finish, you rate single words on the same scale.": "Na koniec oceniasz pojedyncze słowa na tej samej skali.",
        "Last, a few short questions about the pairings.": "Teraz jeszcze kilka krótkich pytań o pary.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "Zadanie zostało wstrzymane, bo strona była w tle albo na pierwszym planie było inne okno.",
        "This rating will be shown again.": "Ta ocena pojawi się jeszcze raz.",
        "This question will be shown again.": "To pytanie pojawi się jeszcze raz.",
        "This rating is not counted.": "Ta ocena się nie liczy.",
        "This question is not counted.": "To pytanie się nie liczy.",
        "Continue when you are ready.": "Przejdź dalej, kiedy zechcesz.",
        // an interrupted pairing phase
        "Round interrupted": "Runda przerwana",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "Podczas pokazu par strona znalazła się w tle, na pierwszy plan weszło inne okno albo zmienił się widok. Ta runda jest zapisana jako przerwana i nie wchodzi do wyników grupy; pary nie pojawią się ponownie.",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "Warunkowanie ewaluatywne: nazwy łączone ze słowami",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "Runda przerwana: podczas pokazu par strona znalazła się w tle, na pierwszy plan weszło inne okno albo zmienił się widok. Ta runda nie jest analizowana i nie wchodzi do wyników grupy.",
        "You skipped the task.": "Zadanie pominięte.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "Your difference: pleasantly − unpleasantly paired names": "Twoja różnica: nazwy łączone ze słowami przyjemnymi − z nieprzyjemnymi",
        "scale points": "pkt na skali",
        "change after minus before, mean of the two names in each group": "zmiana: ocena po minus ocena przed, średnia z dwóch nazw każdego rodzaju",
        "Names paired with pleasant words": "Nazwy łączone ze słowami przyjemnymi",
        "Names paired with unpleasant words": "Nazwy łączone ze słowami nieprzyjemnymi",
        "Names paired with neutral words": "Nazwy łączone ze słowami neutralnymi",
        "mean change": "średnia zmiana",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "Do porównania ocen przed i po brakuje ocen tych samych nazw.",
        "Your names": "Twoje nazwy",
        "Name": "Nazwa",
        "Paired with": "Słowa w parze",
        "Before": "Przed",
        "After": "Po",
        "Change": "Zmiana",
        "pleasant words": "przyjemne słowa",
        "unpleasant words": "nieprzyjemne słowa",
        "neutral words": "neutralne słowa",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "Oceny od −3 (bardzo nieprzyjemne) do +3 (bardzo przyjemne); — brak ważnej oceny.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "Twoje oceny nazw",
        "The pairings did not run for every name, so the names are shown without word groups.": "Nie dla każdej nazwy pokazano pary, dlatego nazwy są tu bez podziału według słów.",
        "Rating": "Ocena",
        "Your word ratings": "Twoje oceny słów",
        "Pleasant words": "Słowa przyjemne",
        "Unpleasant words": "Słowa nieprzyjemne",
        "Neutral words": "Słowa neutralne",
        "The mean of the four words of a group, with at least three of them rated.": "Średnia ocena czterech słów danego rodzaju, jeśli oceniono co najmniej trzy z nich.",
        "Which words appeared most often with each name?": "Jakie słowa najczęściej pojawiały się z każdą nazwą?",
        "Your answer": "Twoja odpowiedź",
        "pleasant": "przyjemne",
        "unpleasant": "nieprzyjemne",
        "neutral": "neutralne",
        "don't know": "nie wiem",
        "no answer in time": "brak odpowiedzi w limicie czasu",
        "not counted (interruption)": "nie liczy się (przerwano)",
        "No rating in time: ": "Brak oceny w limicie czasu: ",
        " of 12 names, ": " z 12 nazw, ",
        " of 12 words; questions without an answer in time: ": " z 12 słów; pytania bez odpowiedzi w limicie czasu: ",
        " of 6.": " z 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "Dodatnia różnica oznacza, że oceny nazw łączonych ze słowami przyjemnymi wzrosły bardziej niż oceny nazw łączonych ze słowami nieprzyjemnymi. Przy dwóch nazwach każdego rodzaju wynik jednego podejścia mocno się waha; wynik całej grupy mówi więcej. Na podstawie tego krótkiego zadania nie można oceniać pojedynczych osób."
    })
} satisfies TaskRuntimeCopyEntry
