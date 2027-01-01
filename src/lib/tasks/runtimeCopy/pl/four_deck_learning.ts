import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "Cztery talie",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "Na początku masz 2000 punktów. Wybierz 100 razy jedną z czterech talii. Każda karta przynosi punkty, ale może też kosztować punkty. Postaraj się mieć na końcu jak najwięcej punktów. Za każdym razem swobodnie decydujesz, którą talię wybierasz.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "Punkty są hipotetyczne. Mała liczba punktów nie ma żadnych konsekwencji. Wszystkie cztery talie są cały czas dostępne, a ich zasady nie zmieniają się w trakcie zadania.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "Klawisze F, G, H i J wybierają talie od 1 do 4, od lewej do prawej; możesz też nacisnąć talię na ekranie. Po każdym wyborze zobaczysz najpierw zysk, a potem cały wynik z nowym stanem punktów.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 karty treningowe, potem 100 decyzji; ok. 8–12 min, we własnym tempie także dłużej"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "Decyzja ",
        " of 100": " z 100",
        "Score ": "Stan punktów ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "Najpierw dwie karty treningowe z osobnej talii. Nie wliczają się do wyniku.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "W treningu odkryj kartę klawiszem F, G, H lub J albo naciśnij talię treningową.",
        "In the practice, tap the practice deck.": "W treningu naciśnij talię treningową.",
        "Start two practice draws": "Odkryj dwie karty treningowe",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "Twoje dotychczasowe decyzje są zapisane. Zadanie toczy się dalej od miejsca, w którym zostało przerwane.",
        // the practice
        "Practice draw ": "Karta treningowa ",
        " of 2": " z 2",
        "Practice score ": "Stan punktów w treningu ",
        "Practice": "Trening",
        "Practice deck": "Talia treningowa",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "Talia ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "Pokazane ponownie po przerwaniu",
        "Gain ": "Zysk ",
        "Gain": "Zysk",
        "Extra loss": "Dodatkowa strata",
        "Change": "Zmiana",
        "New practice score": "Nowy stan punktów w treningu",
        "New score": "Nowy stan punktów",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "Potrzebujesz przerwy? Możesz wrócić do zadania w tym miejscu.",
        // the whole result for screen readers
        ", extra loss ": ", dodatkowa strata ",
        ", change ": ", zmiana ",
        ", new practice score ": ", nowy stan punktów w treningu ",
        ", new score ": ", nowy stan punktów ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "Teraz zaczyna się właściwe zadanie: 2000 punktów i cztery nowe talie.",
        "The practice deck tells you nothing about the four new decks.": "Talia treningowa nic nie mówi o czterech nowych taliach.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "Klawisze F, G, H i J wybierają talie od 1 do 4, od lewej do prawej; możesz też nacisnąć talię na ekranie.",
        "Tap a deck to choose it.": "Naciśnij talię, aby ją wybrać.",
        "Start 100 decisions": "Rozpocznij: 100 decyzji",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Twoje dotychczasowe decyzje zostały zapisane. Do pełnego porównania uczenia się potrzeba 100 decyzji.",
        "Done. Thank you.": "Gotowe. Dziękujemy.",
        // the specification's button and the drafted dialog
        "End task": "Zakończ zadanie",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "Zakończyć zadanie? Twoje dotychczasowe decyzje pozostaną zapisane, ale do pełnego porównania uczenia się potrzeba 100 decyzji.",
        "Continue": "Wróć do zadania",
        "The question to end the task follows after this feedback.": "Pytanie o zakończenie zadania pojawi się po tym wyniku."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "Cztery talie: uczenie się na zyskach i stratach",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Twoje dotychczasowe decyzje zostały zapisane. Do pełnego porównania uczenia się potrzeba 100 decyzji.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "To zadanie było już w tej sesji rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "Twoje cztery talie",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "Każda talia miała jeden z czterech schematów punktowych. Miejsca talii i schematy były takie same przez wszystkie 100 decyzji.",
        "Deck ": "Talia ",
        "A: frequent losses, unfavourable": "A: częste straty, niekorzystna",
        "B: rare large loss, unfavourable": "B: rzadka duża strata, niekorzystna",
        "C: frequent small losses, favourable": "C: częste małe straty, korzystna",
        "D: rare medium loss, favourable": "D: rzadka średnia strata, korzystna",
        "Gain per draw ": "Zysk na kartę ",
        " · extra losses in ten draws ": " · dodatkowe straty na dziesięć kart ",
        " · net per ten draws ": " · bilans na dziesięć kart ",
        "Your choices: ": "Twoje wybory: ",
        " of ": " z ",
        // the own curve
        "Your choices from C and D per block": "Twoje wybory z talii C i D w każdym bloku",
        "Your share of choices from C and D per block": "Twój odsetek wyborów z talii C i D w każdym bloku",
        "Block ": "Blok ",
        " from C or D": " z talii C lub D",
        " (incomplete block)": " (blok nieukończony)",
        "Show your incomplete curve": "Pokaż swoją niepełną krzywą",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "Krzywa niepełna: odsetek oblicza się tylko dla bloków, w których podjęto wszystkie 20 decyzji. Tej krzywej nie ma na żadnym wykresie grupy.",
        // the tiles
        "Block 5 minus block 1": "Blok 5 minus blok 1",
        "percentage points": "p.p.",
        "share of choices from C and D": "odsetek wyborów z talii C i D",
        "Net choice score": "Wybory netto",
        "choices from C and D minus A and B, from −100 to +100": "wybory z talii C i D minus A i B, od −100 do +100",
        "Final score": "Końcowy stan punktów",
        "game points": "pkt w grze",
        "after ": "po ",
        " decisions": " decyzjach",
        " decision": " decyzji",
        "Extra losses": "Dodatkowe straty",
        "in ": "z ",
        " draws": " kart",
        " draw": " karty",
        "Switches": "Zmiany talii",
        "between consecutive decisions": "między kolejnymi decyzjami",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "Te wartości opisują tylko to jedno podejście. Pojedyncze zyski i końcowa suma mogą przypadkiem wypaść korzystnie albo niekorzystnie; nie są diagnozą ani oceną.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "Każda osoba miała cztery rodzaje talii we własnym układzie na miejscach od 1 do 4 (24 zrównoważone kolejności); swój układ widzi w swoim wyniku. W każdych dziesięciu kartach z danej talii dodatkowe straty pojawiały się w losowej kolejności.",
        "Type": "Rodzaj",
        "Gain on every draw": "Zysk z każdej karty",
        "Extra losses in ten own draws": "Dodatkowe straty na dziesięć kart z tej talii",
        "Net / ten draws": "Bilans / dziesięć kart",
        "Mean net / draw over a full cycle": "Średni bilans / karta w pełnym cyklu",
        "Always A or always B: ": "Zawsze A albo zawsze B: ",
        " points after 100 draws; always C or always D: ": " pkt po 100 kartach; zawsze C albo zawsze D: ",
        " points (start: ": " pkt (na początku: "
    })
} satisfies TaskRuntimeCopyEntry
