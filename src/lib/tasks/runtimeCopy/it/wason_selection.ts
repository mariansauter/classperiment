import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "Quattro carte, una regola",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "Vedrai due volte quattro carte e una regola. Ogni volta pensa a quali carte dovresti girare per controllare la regola e scegli esattamente quelle. Non c’è limite di tempo. Lavora per conto tuo, senza cercare su internet, e parlane con altri solo dopo che la soluzione è stata spiegata a tutti. Resta su questa pagina finché non hai finito. Alla fine c’è una breve domanda.",
        "How to answer": "Come rispondere",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "Tocca le carte che vuoi scegliere (o fai clic su di esse), poi salva la scelta. Prima di salvare puoi togliere una carta dalla scelta.",
        "Problems: 2 and one short question": "Problemi: 2 e una breve domanda"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "Due regole, quattro carte ciascuna",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "Problema 1 di 2",
        "Problem 2 of 2": "Problema 2 di 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "Tocca una carta (o fai clic) per sceglierla. Toccala di nuovo per toglierla dalla scelta.",
        "No card selected yet.": "Non hai ancora scelto nessuna carta.",
        "selected": "scelta",
        "Save selection": "Salva la scelta",
        "Skip this question": "Salta questa domanda",
        "One last question": "Un’ultima domanda",
        "Save answer": "Salva la risposta",
        "Your answers have been saved.": "Le tue risposte sono state salvate."
    }, {
        "Selected: ": "Carte scelte: ",
        "Card: ": "Carta: ",
        "Card ": "Carta "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "Regola delle lettere",
        "Drinks rule": "Regola delle bevande",
        "Problem 1: letter rule": "Problema 1: regola delle lettere",
        "Problem 2: drinks rule": "Problema 2: regola delle bevande",
        "Must be turned over": "Va girata",
        "if there is an odd number on the back, the rule is broken.": "se sul retro c’è un numero dispari, la regola è violata.",
        "Not needed": "Non serve",
        "the rule says nothing about cards with a consonant.": "la regola non dice nulla sulle carte con una consonante.",
        "even a consonant behind the 4 does not break the rule.": "anche una consonante sul retro del 4 non viola la regola.",
        "if there is a vowel on the back, the rule is broken.": "se sul retro c’è una vocale, la regola è violata.",
        "if the person is under 18, the rule is broken.": "se la persona ha meno di 18 anni, la regola è violata.",
        "someone who is not drinking beer cannot break this rule.": "chi non beve birra non può violare questa regola.",
        "at 25 the person never breaks the rule, whatever they drink.": "a 25 anni la persona non viola mai la regola, qualunque cosa beva.",
        "if the person is drinking beer, the rule is broken.": "se la persona beve birra, la regola è violata.",
        "Wason selection task": "Compito di selezione di Wason",
        "You chose it.": "L’hai scelta.",
        "You did not choose it.": "Non l’hai scelta.",
        "Matches the solution: yes": "Corrisponde alla soluzione: sì",
        "Matches the solution: no": "Corrisponde alla soluzione: no",
        "You skipped this question.": "Hai saltato questa domanda.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "Questa risposta non entra nei risultati del gruppo perché durante il problema hai lasciato la pagina, o lo schermo era bloccato, per un tempo prolungato.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "Questa risposta non entra nei risultati del gruppo perché durante il problema 1 hai lasciato la pagina, o lo schermo era bloccato, per un tempo prolungato.",
        "Your answer on prior knowledge: ": "La tua risposta sulle conoscenze precedenti: ",
        "Yes": "Sì",
        "No": "No",
        "Not sure": "Non so",
        "skipped": "domanda saltata",
        "Which cards can break the rule?": "Quali carte possono violare la regola?",
        "Show solution": "Mostra la soluzione",
        "Hide solution": "Nascondi la soluzione",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "Entrambe le regole hanno la stessa forma se-allora: se p, allora q. Una regola di questo tipo è violata solo da una carta con p su un lato e non-q sull’altro. La regola delle bevande è anche un obbligo: si cercano i trasgressori."
    }, {
        "Card: ": "Carta: ",
        "Card ": "Carta ",
        "Your selection: ": "La tua scelta: ",
        " · Needed: ": " · Necessarie: "
    })
} satisfies TaskRuntimeCopyEntry
