import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "Powtarzane wybory w parach",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "Najpierw pojawi się jedno pytanie o szanse. Potem wybierz jedną z dwóch ofert, „Obie równie atrakcyjne” albo „Pomiń tę decyzję” i potwierdź przyciskiem „Zapisz decyzję”. Nie ma limitu czasu ani informacji zwrotnej i nie można wrócić do wcześniejszej decyzji. Między czterema etapami możesz zrobić krótką przerwę.",
        "One question, then 40 decisions in four sections of ten": "Jedno pytanie, potem 40 decyzji w czterech etapach po dziesięć",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "Wiele razy porównujesz dwie wyobrażone oferty. Każda oferta może jeden raz dać określoną kwotę albo 0 €. Żadne pieniądze nie są wypłacane. Przy każdym porównaniu zdecyduj od nowa, którą ofertę wolisz, albo wybierz „Obie równie atrakcyjne”. Oferty mogą się powtarzać. Wyniki pojawią się, gdy osoba prowadząca pokaże je całej grupie."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "Dwie oferty w każdym porównaniu",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "Przed decyzjami: jedno pytanie",
        "Save answer": "Zapisz odpowiedź",
        "Skip this question": "Pomiń to pytanie",
        // the specification's answers and button
        "Both equally attractive": "Obie równie atrakcyjne",
        "Skip this decision": "Pomiń tę decyzję",
        "Save decision": "Zapisz decyzję",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "Decyzja ",
        " of 40": " z 40",
        "Section ": "Etap ",
        " of 4": " z 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " z 4 zakończony. Możesz teraz zrobić krótką przerwę. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        "Your decisions are saved.": "Twoje decyzje są zapisane.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "Dziękujemy. To podejście kończy się w tym miejscu; żadne decyzje nie wejdą do analizy."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "Nieprzechodniość: powtarzane wybory w parach (na podstawie: Tversky, 1969)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "The question about chances was not solved in this run, so it ended without decisions.": "To podejście zakończyło się bez decyzji, bo zabrakło w nim poprawnej odpowiedzi na pytanie o szanse.",
        "Decisions": "Decyzje",
        "of 40 · equally attractive: ": "z 40 · równie atrakcyjne: ",
        " · skipped: ": " · pominięte: ",
        " · equally attractive: ": " · równie atrakcyjne: ",
        "Pair directions": "Kierunki par",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "z 10 par, w których co najmniej 3 z 4 odpowiedzi wskazują tę samą ofertę",
        "Checked triads": "Sprawdzone trójki",
        "of 10, all three directions determined": "z 10, ustalone wszystkie trzy kierunki",
        "Observed cycles": "Zaobserwowane cykle",
        "in ": "w ",
        " checked triads": " sprawdzonych trójkach",
        " checked triad": " sprawdzonej trójce",
        // no checked triad: no statement about cycles
        "no triad checked": "nie sprawdzono żadnej trójki",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "W tym podejściu nie można było sprawdzić żadnej trójki: żadna nie ma trzech ustalonych kierunków par. To podejście nic więc nie mówi o cyklach.",
        "Directed cycles in your answers:": "Cykle skierowane w twoich odpowiedziach:",
        // "L1 over L2": the terms' "A vor B"
        " over ": " przed ",
        "No directed cycle in the checked triads of this run.": "Brak cyklu skierowanego w sprawdzonych trójkach z tego podejścia.",
        "Your answers per pair": "Twoje odpowiedzi według par",
        "Pair": "Para",
        "Your four answers": "Twoje cztery odpowiedzi",
        "Direction": "Kierunek",
        "undetermined": "nieustalony",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "Kierunek pary",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "Para ma kierunek, gdy w co najmniej trzech z czterech odpowiedzi wybierasz tę samą ofertę. W przeciwnym razie kierunek pozostaje nieustalony; cztery odpowiedzi nie dowodzą stałej preferencji.",
        "Triad": "Trójka",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "Trzy z pięciu ofert i ich trzy pary. Trójka jest sprawdzana tylko wtedy, gdy wszystkie trzy pary mają kierunek.",
        "Directed cycle": "Cykl skierowany",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "Trzy kierunki w trójce tworzą zamkniętą pętlę: A przed B, B przed C i C przed A. Taki wzorzec może też powstać przez przypadkowe wahania albo obojętność.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "Te wzorce opisują tylko to jedno podejście; nie są ani punktacją, ani diagnozą.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "W powtarzanych decyzjach mogą powstawać cykle skierowane. Takie wzorce mogą też wynikać z przypadkowych wahań, z obojętności i ze zmiennego ważenia zalet i wad ofert. To krótkie zadanie pokazuje opisowe wzorce wyborów; nie dowodzi stałej nieprzechodniości u żadnej osoby."
    })
} satisfies TaskRuntimeCopyEntry
