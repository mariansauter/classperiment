import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "Quatre cartes, une règle",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "Vous allez voir, deux fois, quatre cartes et une règle. À chaque fois, réfléchissez aux cartes qu’il faudrait retourner pour vérifier la règle, et sélectionnez exactement celles-là. Il n’y a pas de temps limite. Travaillez individuellement, sans chercher sur internet, et n’en parlez avec les autres qu’après la correction faite ensemble. Restez sur cette page jusqu’à la fin. Une courte question vous attend à la fin.",
        "How to answer": "Comment répondre",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "Appuyez sur les cartes que vous voulez sélectionner, puis enregistrez votre sélection. Avant d’enregistrer, vous pouvez désélectionner une carte.",
        "Problems: 2 and one short question": "Problèmes : 2, plus une courte question"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "Deux règles, quatre cartes chacune",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "Problème 1 sur 2",
        "Problem 2 of 2": "Problème 2 sur 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "Appuyez sur une carte pour la sélectionner. Appuyez à nouveau dessus pour la désélectionner.",
        "No card selected yet.": "Aucune carte sélectionnée pour l’instant.",
        "selected": "sélectionnée",
        "Save selection": "Enregistrer la sélection",
        "Skip this question": "Passer cette question",
        "One last question": "Une dernière question",
        "Save answer": "Enregistrer la réponse",
        "Your answers have been saved.": "Vos réponses sont enregistrées."
    }, {
        "Selected: ": "Sélection : ",
        "Card: ": "Carte : ",
        "Card ": "Carte "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "Règle des lettres",
        "Drinks rule": "Règle des boissons",
        "Problem 1: letter rule": "Problème 1 : règle des lettres",
        "Problem 2: drinks rule": "Problème 2 : règle des boissons",
        "Must be turned over": "À retourner",
        "if there is an odd number on the back, the rule is broken.": "s’il y a un nombre impair au dos, la règle est enfreinte.",
        "Not needed": "Inutile",
        "the rule says nothing about cards with a consonant.": "la règle ne dit rien des cartes avec une consonne.",
        "even a consonant behind the 4 does not break the rule.": "même une consonne au dos du 4 n’enfreint pas la règle.",
        "if there is a vowel on the back, the rule is broken.": "s’il y a une voyelle au dos, la règle est enfreinte.",
        "if the person is under 18, the rule is broken.": "si la personne a moins de 18 ans, la règle est enfreinte.",
        "someone who is not drinking beer cannot break this rule.": "une personne qui ne boit pas de bière ne peut pas enfreindre cette règle.",
        "at 25 the person never breaks the rule, whatever they drink.": "à 25 ans, la personne n’enfreint jamais la règle, quoi qu’elle boive.",
        "if the person is drinking beer, the rule is broken.": "si la personne boit de la bière, la règle est enfreinte.",
        "Wason selection task": "Tâche de sélection de Wason",
        "You chose it.": "Vous l’avez choisie.",
        "You did not choose it.": "Vous ne l’avez pas choisie.",
        "Matches the solution: yes": "Conforme à la solution : oui",
        "Matches the solution: no": "Conforme à la solution : non",
        "You skipped this question.": "Vous avez passé cette question.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "Cette réponse n’entre pas dans les résultats du groupe, car la page a été quittée, ou l’écran verrouillé, assez longtemps pendant le problème.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "Cette réponse n’entre pas dans les résultats du groupe, car la page a été quittée, ou l’écran verrouillé, assez longtemps pendant le problème 1.",
        "Your answer on prior knowledge: ": "Votre réponse sur vos connaissances préalables : ",
        "Yes": "Oui",
        "No": "Non",
        "Not sure": "Je ne sais pas",
        "skipped": "question passée",
        "Which cards can break the rule?": "Quelles cartes peuvent enfreindre la règle ?",
        "Show solution": "Afficher la solution",
        "Hide solution": "Masquer la solution",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "Les deux règles ont la même forme « si… alors… » : si p, alors q. Une telle règle n’est enfreinte que par une carte qui porte p d’un côté et non-q de l’autre. La règle des boissons est en plus une obligation : on cherche les personnes qui l’enfreignent."
    }, {
        "Card: ": "Carte : ",
        "Card ": "Carte ",
        "Your selection: ": "Votre sélection : ",
        " · Needed: ": " · À retourner : "
    })
} satisfies TaskRuntimeCopyEntry
