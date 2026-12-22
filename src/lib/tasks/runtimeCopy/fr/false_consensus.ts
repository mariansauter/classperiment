import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "Choisir et estimer",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "Vous répondez à quatre courtes questions sur vos préférences. Chaque fois, choisissez l’option qui vous correspond le mieux en ce moment. Ensuite, estimez quel pourcentage de votre groupe choisira l’option A, parmi les personnes qui font cette tâche aujourd’hui. Comptez-vous parmi elles.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "Ne discutez pas encore de vos réponses avec les autres. Vous pouvez passer une question. ",
        "The explanation and the results are shown after the shared reveal.": "L’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "The explanation appears right after the last question.": "L’explication s’affiche juste après la dernière question.",
        "How to respond": "Comment répondre",
        "Choose A or B, then type a percentage": "Choisissez A ou B, puis saisissez un pourcentage",
        "Total questions: 4": "Nombre de questions : 4"
    }),
    runner: section({
        "Question 1 of 4": "Question 1 sur 4",
        "A short question about your preferences": "Une courte question sur vos préférences",
        "Option A": "Option A",
        "Option B": "Option B",
        "Then your estimate in percent": "Puis votre estimation en pourcentage",
        "Your answers so far are saved. The task continues with the next open question.": "Vos réponses précédentes sont enregistrées. La tâche reprend à la prochaine question sans réponse.",
        "Continue to the estimate": "Passer à l’estimation",
        "Skip question": "Passer la question",
        "Your choice": "Votre choix",
        "0 % = nobody; 100 % = everybody": "0 % = personne ; 100 % = tout le monde",
        "Please enter a whole number from 0 to 100.": "Saisissez un nombre entier de 0 à 100.",
        "Save estimate": "Enregistrer l’estimation",
        "Your answers are saved.": "Vos réponses sont enregistrées."
    }, {
        "Question ": "Question ",
        " of 4": " sur 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "Effet de faux consensus : similarité présumée",
        "Your four answers": "Vos quatre réponses",
        "Your choice": "Votre choix",
        "skipped": "passée",
        "not answered": "sans réponse",
        "Your estimate for option A": "Votre estimation pour l’option A",
        "No complete pair: this question is not in the comparison.": "Pas de paire complète : cette question n’entre pas dans la comparaison.",
        "More people are needed to compare the choice groups.": "Il faut plus de personnes pour comparer les deux groupes de choix.",
        "Explanation": "Explication"
    })
} satisfies TaskRuntimeCopyEntry
