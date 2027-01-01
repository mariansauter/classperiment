import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "Sortowanie kart",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "Cztery karty wzorcowe leżą w rzędzie. Pod nimi pojawia się za każdym razem jedna nowa karta.",
        "Put each new card on the key card where you think it belongs.": "Każdą nową kartę dołóż do tej karty wzorcowej, do której twoim zdaniem pasuje.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "Nie można tu podpowiedzieć, jak dopasowywać karty. Po każdej karcie widzisz tylko, czy odpowiedź była poprawna, czy błędna. Na tej podstawie dopasuj poprawnie jak najwięcej kart.",
        "Tap the key card.": "Naciśnij kartę wzorcową.",
        "Click the key card or press 1–4.": "Naciśnij kartę wzorcową albo jeden z klawiszy 1–4.",
        "Take your time: only correct sorting counts, not speed.": "Nie spiesz się: liczy się tylko poprawne dopasowanie, a nie szybkość.",
        "If you do not answer for ": "Jeśli nie odpowiesz w ciągu ",
        " seconds, the next card appears.": " s, pojawi się następna karta.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "W treningu każda karta jest identyczna z jedną z kart wzorcowych. Dołóż ją do takiej samej karty.",
        "At most ": "W zadaniu pojawi się do ",
        " cards. The task ends on its own.": " kart. Zadanie skończy się samo."
    }),
    runner: section(
        {
            "Key cards": "Karty wzorcowe",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "Poprawnie",
            "Wrong": "Błędnie",
            "No response": "Brak odpowiedzi"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "Karta wzorcowa ",
            "Card to sort: ": "Karta do dopasowania: ",
            "Example: key cards ": "Przykład. Karty wzorcowe: ",
            "; card to sort: ": "; karta do dopasowania: ",
            // every card: number, colour and shape
            "one red triangle": "jeden czerwony trójkąt",
            "two red triangles": "dwa czerwone trójkąty",
            "three red triangles": "trzy czerwone trójkąty",
            "four red triangles": "cztery czerwone trójkąty",
            "one green triangle": "jeden zielony trójkąt",
            "two green triangles": "dwa zielone trójkąty",
            "three green triangles": "trzy zielone trójkąty",
            "four green triangles": "cztery zielone trójkąty",
            "one yellow triangle": "jeden żółty trójkąt",
            "two yellow triangles": "dwa żółte trójkąty",
            "three yellow triangles": "trzy żółte trójkąty",
            "four yellow triangles": "cztery żółte trójkąty",
            "one blue triangle": "jeden niebieski trójkąt",
            "two blue triangles": "dwa niebieskie trójkąty",
            "three blue triangles": "trzy niebieskie trójkąty",
            "four blue triangles": "cztery niebieskie trójkąty",
            "one red star": "jedna czerwona gwiazda",
            "two red stars": "dwie czerwone gwiazdy",
            "three red stars": "trzy czerwone gwiazdy",
            "four red stars": "cztery czerwone gwiazdy",
            "one green star": "jedna zielona gwiazda",
            "two green stars": "dwie zielone gwiazdy",
            "three green stars": "trzy zielone gwiazdy",
            "four green stars": "cztery zielone gwiazdy",
            "one yellow star": "jedna żółta gwiazda",
            "two yellow stars": "dwie żółte gwiazdy",
            "three yellow stars": "trzy żółte gwiazdy",
            "four yellow stars": "cztery żółte gwiazdy",
            "one blue star": "jedna niebieska gwiazda",
            "two blue stars": "dwie niebieskie gwiazdy",
            "three blue stars": "trzy niebieskie gwiazdy",
            "four blue stars": "cztery niebieskie gwiazdy",
            "one red cross": "jeden czerwony krzyżyk",
            "two red crosses": "dwa czerwone krzyżyki",
            "three red crosses": "trzy czerwone krzyżyki",
            "four red crosses": "cztery czerwone krzyżyki",
            "one green cross": "jeden zielony krzyżyk",
            "two green crosses": "dwa zielone krzyżyki",
            "three green crosses": "trzy zielone krzyżyki",
            "four green crosses": "cztery zielone krzyżyki",
            "one yellow cross": "jeden żółty krzyżyk",
            "two yellow crosses": "dwa żółte krzyżyki",
            "three yellow crosses": "trzy żółte krzyżyki",
            "four yellow crosses": "cztery żółte krzyżyki",
            "one blue cross": "jeden niebieski krzyżyk",
            "two blue crosses": "dwa niebieskie krzyżyki",
            "three blue crosses": "trzy niebieskie krzyżyki",
            "four blue crosses": "cztery niebieskie krzyżyki",
            "one red circle": "jedno czerwone koło",
            "two red circles": "dwa czerwone koła",
            "three red circles": "trzy czerwone koła",
            "four red circles": "cztery czerwone koła",
            "one green circle": "jedno zielone koło",
            "two green circles": "dwa zielone koła",
            "three green circles": "trzy zielone koła",
            "four green circles": "cztery zielone koła",
            "one yellow circle": "jedno żółte koło",
            "two yellow circles": "dwa żółte koła",
            "three yellow circles": "trzy żółte koła",
            "four yellow circles": "cztery żółte koła",
            "one blue circle": "jedno niebieskie koło",
            "two blue circles": "dwa niebieskie koła",
            "three blue circles": "trzy niebieskie koła",
            "four blue circles": "cztery niebieskie koła"
        }
    ),
    summary: section({
        "Total Errors": "Liczba błędów",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "Brak odpowiedzi: ",
        "Perseverative Errors": "Błędy perseweracyjne",
        "kept to a wrong rule": "trzymanie się błędnej reguły",
        "Categories Completed": "Ukończone kategorie",
        "Cards to 1st Category": "Karty do 1. kategorii",
        "Lost the Rule": "Zgubiona reguła",
        "error after a correct run": "błąd po serii poprawnych",
        "Cards Shown": "Pokazane karty",
        "Errors per Category": "Błędy na kategorię",
        "Color": "Kolor",
        "Shape": "Kształt",
        "Number": "Liczba",
        "Completed categories only.": "Tylko ukończone kategorie.",
        // results of version 1.0
        "Perseverative": "Perseweracyjne"
    })
} satisfies TaskRuntimeCopyEntry
