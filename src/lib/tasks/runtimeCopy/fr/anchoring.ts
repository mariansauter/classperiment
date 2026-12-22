import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "Quatre questions d’estimation",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "Vous répondez à quatre questions de culture générale. Pour chaque question, vous indiquez d’abord si, selon vous, la bonne valeur est plus petite ou plus grande qu’un nombre donné. Ensuite, vous saisissez votre propre estimation. Arrondissez à l’unité.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "Estimez sans rien chercher, sans calculatrice et sans en parler aux autres. Il n’y a pas de limite de temps. Vous pouvez passer n’importe quelle question. Les nombres donnés et le but de la tâche vous seront expliqués une fois les résultats présentés à tout le groupe.",
        "How to respond": "Comment répondre",
        "Compare, then type your estimate": "Comparer, puis saisir l’estimation",
        "Total questions: 4": "Nombre de questions : 4"
    }),
    runner: section({
        "Question 1 of 4": "Question 1 sur 4",
        "Smaller or larger than a given number?": "Plus petit ou plus grand qu’un nombre donné ?",
        "Then your own estimate as a whole number": "Puis votre propre estimation, en nombre entier",
        "Continue to the estimate": "Passer à l’estimation",
        "Skip the comparison": "Passer la comparaison",
        "Confirm estimate": "Valider l’estimation",
        "Skip this estimate": "Passer cette estimation",
        "Your answers are saved.": "Vos réponses sont enregistrées.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "Nombres entiers uniquement ; vous pouvez passer l’estimation.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "Saisissez un nombre entier de 1 à 999999999, sans séparateur de milliers, ou passez l’estimation."
    }, {
        "Question ": "Question ",
        " of 4 · Comparison": " sur 4 · Comparaison",
        " of 4 · Estimate": " sur 4 · Estimation"
    }),
    summary: section({
        "Anchoring": "Effet d’ancrage",
        "Your four estimates": "Vos quatre estimations",
        "Your estimate": "Votre estimation",
        "skipped / not answered": "question passée / sans réponse",
        "Number you compared with": "Nombre de comparaison",
        "Reference value": "Valeur de référence",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "Les valeurs de référence servent seulement à situer vos estimations. La justesse des estimations et l’effet d’ancrage sont deux questions différentes."
    })
} satisfies TaskRuntimeCopyEntry
