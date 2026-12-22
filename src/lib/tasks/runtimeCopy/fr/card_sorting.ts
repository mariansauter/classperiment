import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "Classement de cartes",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "Quatre cartes de référence sont alignées. En dessous, une nouvelle carte apparaît à chaque fois.",
        "Put each new card on the key card where you think it belongs.": "Posez chaque nouvelle carte sur la carte de référence avec laquelle elle va, selon vous.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "On ne peut pas vous dire comment associer les cartes. Après chaque carte, vous voyez seulement si c’était correct ou non. Servez-vous-en pour classer correctement le plus de cartes possible.",
        "Tap the key card.": "Appuyez sur la carte de référence.",
        "Click the key card or press 1–4.": "Appuyez sur la carte de référence ou sur une touche de 1 à 4.",
        "Take your time: only correct sorting counts, not speed.": "Prenez votre temps : seul compte un classement correct, pas la vitesse.",
        "If you do not answer for ": "Si vous ne répondez pas pendant ",
        " seconds, the next card appears.": " secondes, la carte suivante apparaît.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "Pendant l’entraînement, chaque carte est identique à l’une des cartes de référence. Posez-la sur sa jumelle.",
        "At most ": "Au maximum ",
        " cards. The task ends on its own.": " cartes. La tâche s’arrête d’elle-même."
    }),
    runner: section(
        {
            "Key cards": "Cartes de référence",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "Correct",
            "Wrong": "Erreur",
            "No response": "Pas de réponse"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "Carte de référence ",
            "Card to sort: ": "Carte à classer : ",
            "Example: key cards ": "Exemple : cartes de référence ",
            "; card to sort: ": "; carte à classer : ",
            // every card: number, colour and shape
            "one red triangle": "un triangle rouge",
            "two red triangles": "deux triangles rouges",
            "three red triangles": "trois triangles rouges",
            "four red triangles": "quatre triangles rouges",
            "one green triangle": "un triangle vert",
            "two green triangles": "deux triangles verts",
            "three green triangles": "trois triangles verts",
            "four green triangles": "quatre triangles verts",
            "one yellow triangle": "un triangle jaune",
            "two yellow triangles": "deux triangles jaunes",
            "three yellow triangles": "trois triangles jaunes",
            "four yellow triangles": "quatre triangles jaunes",
            "one blue triangle": "un triangle bleu",
            "two blue triangles": "deux triangles bleus",
            "three blue triangles": "trois triangles bleus",
            "four blue triangles": "quatre triangles bleus",
            "one red star": "une étoile rouge",
            "two red stars": "deux étoiles rouges",
            "three red stars": "trois étoiles rouges",
            "four red stars": "quatre étoiles rouges",
            "one green star": "une étoile verte",
            "two green stars": "deux étoiles vertes",
            "three green stars": "trois étoiles vertes",
            "four green stars": "quatre étoiles vertes",
            "one yellow star": "une étoile jaune",
            "two yellow stars": "deux étoiles jaunes",
            "three yellow stars": "trois étoiles jaunes",
            "four yellow stars": "quatre étoiles jaunes",
            "one blue star": "une étoile bleue",
            "two blue stars": "deux étoiles bleues",
            "three blue stars": "trois étoiles bleues",
            "four blue stars": "quatre étoiles bleues",
            "one red cross": "une croix rouge",
            "two red crosses": "deux croix rouges",
            "three red crosses": "trois croix rouges",
            "four red crosses": "quatre croix rouges",
            "one green cross": "une croix verte",
            "two green crosses": "deux croix vertes",
            "three green crosses": "trois croix vertes",
            "four green crosses": "quatre croix vertes",
            "one yellow cross": "une croix jaune",
            "two yellow crosses": "deux croix jaunes",
            "three yellow crosses": "trois croix jaunes",
            "four yellow crosses": "quatre croix jaunes",
            "one blue cross": "une croix bleue",
            "two blue crosses": "deux croix bleues",
            "three blue crosses": "trois croix bleues",
            "four blue crosses": "quatre croix bleues",
            "one red circle": "un cercle rouge",
            "two red circles": "deux cercles rouges",
            "three red circles": "trois cercles rouges",
            "four red circles": "quatre cercles rouges",
            "one green circle": "un cercle vert",
            "two green circles": "deux cercles verts",
            "three green circles": "trois cercles verts",
            "four green circles": "quatre cercles verts",
            "one yellow circle": "un cercle jaune",
            "two yellow circles": "deux cercles jaunes",
            "three yellow circles": "trois cercles jaunes",
            "four yellow circles": "quatre cercles jaunes",
            "one blue circle": "un cercle bleu",
            "two blue circles": "deux cercles bleus",
            "three blue circles": "trois cercles bleus",
            "four blue circles": "quatre cercles bleus"
        }
    ),
    summary: section({
        "Total Errors": "Erreurs au total",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "Pas de réponse : ",
        "Perseverative Errors": "Erreurs persévératives",
        "kept to a wrong rule": "maintien d’une règle fausse",
        "Categories Completed": "Catégories réalisées",
        "Cards to 1st Category": "Cartes pour la 1re catégorie",
        "Lost the Rule": "Perte de la règle",
        "error after a correct run": "erreur après une série correcte",
        "Cards Shown": "Cartes présentées",
        "Errors per Category": "Erreurs par catégorie",
        "Color": "Couleur",
        "Shape": "Forme",
        "Number": "Nombre",
        "Completed categories only.": "Catégories réalisées seulement.",
        // results of version 1.0
        "Perseverative": "Persévérations"
    })
} satisfies TaskRuntimeCopyEntry
