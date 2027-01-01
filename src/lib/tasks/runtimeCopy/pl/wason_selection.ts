import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "Cztery karty, jedna reguła",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "Dwa razy zobaczysz cztery karty i regułę. Za każdym razem zastanów się, które karty trzeba by odwrócić, żeby sprawdzić regułę, i wybierz dokładnie te karty. Nie ma limitu czasu. Pracuj samodzielnie, nie szukaj w internecie i nie rozmawiaj o zadaniu z innymi przed wspólnym omówieniem. Zostań na tej stronie do końca. Na koniec jest jeszcze jedno krótkie pytanie.",
        "How to answer": "Jak odpowiadać",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "Naciśnij karty, które chcesz wybrać, a potem zapisz wybór. Przed zapisaniem możesz cofnąć wybór karty.",
        "Problems: 2 and one short question": "Do rozwiązania: 2 problemy i jedno krótkie pytanie"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "Dwie reguły, po cztery karty",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "Problem 1 z 2",
        "Problem 2 of 2": "Problem 2 z 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "Naciśnij kartę, aby ją wybrać. Naciśnij ją ponownie, aby cofnąć wybór.",
        "No card selected yet.": "Nie wybrano jeszcze żadnej karty.",
        "selected": "wybrana",
        "Save selection": "Zapisz wybór",
        "Skip this question": "Pomiń to pytanie",
        "One last question": "Ostatnie pytanie",
        "Save answer": "Zapisz odpowiedź",
        "Your answers have been saved.": "Twoje odpowiedzi są zapisane."
    }, {
        "Selected: ": "Wybrane: ",
        "Card: ": "Karta: ",
        "Card ": "Karta "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "Reguła z literami",
        "Drinks rule": "Reguła z napojami",
        "Problem 1: letter rule": "Problem 1: reguła z literami",
        "Problem 2: drinks rule": "Problem 2: reguła z napojami",
        "Must be turned over": "Trzeba odwrócić",
        "if there is an odd number on the back, the rule is broken.": "jeśli na odwrocie jest liczba nieparzysta, reguła jest złamana.",
        "Not needed": "Nie trzeba odwracać",
        "the rule says nothing about cards with a consonant.": "o kartach ze spółgłoską reguła nic nie mówi.",
        "even a consonant behind the 4 does not break the rule.": "nawet spółgłoska na odwrocie karty 4 nie łamie reguły.",
        "if there is a vowel on the back, the rule is broken.": "jeśli na odwrocie jest samogłoska, reguła jest złamana.",
        "if the person is under 18, the rule is broken.": "jeśli ta osoba ma mniej niż 18 lat, reguła jest złamana.",
        "someone who is not drinking beer cannot break this rule.": "kto nie pije piwa, nie może złamać tej reguły.",
        "at 25 the person never breaks the rule, whatever they drink.": "osoba w wieku 25 lat nigdy nie łamie reguły, bez względu na to, co pije.",
        "if the person is drinking beer, the rule is broken.": "jeśli ta osoba pije piwo, reguła jest złamana.",
        "Wason selection task": "Zadanie selekcyjne Wasona",
        "You chose it.": "Karta wybrana.",
        "You did not choose it.": "Karta niewybrana.",
        "Matches the solution: yes": "Zgodność z rozwiązaniem: tak",
        "Matches the solution: no": "Zgodność z rozwiązaniem: nie",
        "You skipped this question.": "Pytanie pominięte.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "Ta odpowiedź nie wchodzi do wyników grupy, bo strona była dłużej w tle albo ekran był dłużej zablokowany podczas rozwiązywania problemu.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "Ta odpowiedź nie wchodzi do wyników grupy, bo strona była dłużej w tle albo ekran był dłużej zablokowany podczas rozwiązywania problemu 1.",
        "Your answer on prior knowledge: ": "Twoja odpowiedź na pytanie o wcześniejszą znajomość zadania: ",
        "Yes": "Tak",
        "No": "Nie",
        "Not sure": "Nie wiem",
        "skipped": "pominięte",
        "Which cards can break the rule?": "Które karty mogą złamać regułę?",
        "Show solution": "Pokaż rozwiązanie",
        "Hide solution": "Ukryj rozwiązanie",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "Obie reguły mają tę samą postać „jeśli…, to…”: jeśli p, to q. Taką regułę łamie tylko karta, która ma po jednej stronie p, a po drugiej nie-q. Reguła z napojami wyraża poza tym nakaz: szuka się osób, które ją łamią."
    }, {
        "Card: ": "Karta: ",
        "Card ": "Karta ",
        "Your selection: ": "Twój wybór: ",
        " · Needed: ": " · Potrzebne: "
    })
} satisfies TaskRuntimeCopyEntry
