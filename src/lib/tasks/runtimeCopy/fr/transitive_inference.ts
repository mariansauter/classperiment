import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "Retrouver un classement",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "Six noms inventés forment un classement fixe. Pour chaque paire, choisissez le nom qui se classe plus haut. Au début, vous pouvez deviner. Pendant l’apprentissage, vous voyez après chaque réponse quel nom se classe plus haut. Retenez ces relations. Ensuite, des paires connues et des paires nouvelles sont testées, sans que la bonne réponse soit indiquée. Le classement ne change pas. Ne prenez pas de notes.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "Répondez avec la carte de gauche ou de droite, ou avec les touches F (gauche) et J (droite). Chaque paire reste affichée 4 secondes au maximum. Il n’y a pas de réponse « Je ne sais pas » et on ne peut pas passer une paire ; vous pouvez arrêter la tâche à tout moment avec « Arrêter la tâche ».",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 comparaisons d’entraînement, 2 à 4 blocs d’apprentissage de 20 comparaisons, puis 48 comparaisons de test"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "D’abord quatre comparaisons d’entraînement avec deux autres noms. Elles ne comptent pas.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "Choisissez le nom qui se classe plus haut : carte de gauche ou F, carte de droite ou J.",
        "Choose the name that ranks higher: tap its card.": "Choisissez le nom qui se classe plus haut : appuyez sur sa carte.",
        // the specification's buttons
        "Start practice": "Commencer l’entraînement",
        "Start learning": "Commencer l’apprentissage",
        "Start test": "Commencer le test",
        // the specification's counters
        "Practice comparison ": "Comparaison d’entraînement ",
        " of 4": " sur 4",
        "Learning block ": "Bloc d’apprentissage ",
        " of at most 4": " sur 4 au maximum",
        "Comparison ": "Comparaison ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · comparaison ",
        " of 20": " sur 20",
        " of 48": " sur 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "Correct : ",
        " ranks higher.": " se classe plus haut.",
        "No answer. ": "Pas de réponse. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "Courte pause. Le bloc d’apprentissage ",
        " of at most 4 follows in a moment.": " sur 4 au maximum va commencer.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "Fin de l’entraînement. La phase d’apprentissage commence maintenant, avec les six noms du classement.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "Après chaque réponse, vous voyez quel nom se classe plus haut. Il y a 2 à 4 blocs d’apprentissage de 20 comparaisons.",
        // the end of learning, called neutrally
        "The learning phase is over.": "La phase d’apprentissage est terminée.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "Suivent maintenant 48 comparaisons, sans que la bonne réponse soit indiquée. Certaines paires vous sont connues depuis la phase d’apprentissage, d’autres sont nouvelles. Comme avant, choisissez le nom qui se classe plus haut ; le classement est le même. Dans le doute, répondez au mieux.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "L’entraînement a été mis en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. Cette comparaison d’entraînement va être reprise. Continuez quand vous voulez.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "L’entraînement a été mis en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. La comparaison d’entraînement suivante va s’afficher. Continuez quand vous voulez.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "L’entraînement a été mis en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. L’entraînement est terminé. Continuez quand vous voulez.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "La page était en arrière-plan ou une autre fenêtre était au premier plan. Cette passation n’entre donc pas dans les résultats du groupe ; vous verrez quand même votre propre résultat. Continuez quand vous voulez.",
        "Continue": "Continuer",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "La passation restera incomplète. Arrêter la tâche ?",
        "End task": "Arrêter la tâche",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "Inférence transitive : apprendre un ordre caché",
        "You ended the task early. This run gives no transfer value.": "Vous avez arrêté la tâche avant la fin. Cette passation ne donne pas de valeur de transfert.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "La passation a été interrompue : la page était en arrière-plan, une autre fenêtre était au premier plan ou la fenêtre « Arrêter la tâche » a été ouverte pendant une comparaison. Elle n’entre pas dans les résultats du groupe ; vos valeurs ne décrivent que cette passation.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "Cette passation fait suite à un premier démarrage sur cet appareil (exposition préalable). Elle est comptée à part et n’entre pas dans les résultats du groupe.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "Le critère d’apprentissage a été atteint.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "Le critère d’apprentissage n’a pas été atteint dans les blocs disponibles. La valeur du test décrit donc un classement qui n’était peut-être pas encore bien appris.",
        "Learning blocks completed:": "Blocs d’apprentissage terminés :",
        "Block ": "Bloc ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": " : ",
        " of 20 correct": " sur 20 correctes",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "Trop de réponses manquantes :",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " sur 48 comparaisons de test sont restées sans réponse. Les valeurs du test ne sont montrées qu’à vous, à titre descriptif.",
        "Untrained inner pairs": "Paires internes non entraînées",
        "correct: ": "bonnes réponses : ",
        " of 24": " sur 24",
        "Trained neighbouring pairs": "Paires voisines entraînées",
        " of 10": " sur 10",
        "Untrained pairs with an endpoint": "Paires non entraînées avec une extrémité",
        " of 14": " sur 14",
        "First encounter with each inner pair": "Première présentation de chaque paire interne",
        "correct out of 3 – very few comparisons, very uncertain": "bonnes réponses sur 3 : très peu de comparaisons, très incertain",
        "Rank distance": "Écart de rang",
        "Distance 2: ": "Distance 2 : ",
        "Distance 3: ": "Distance 3 : ",
        "Accuracy at distance 3 minus distance 2:": "Précision à distance 3 moins distance 2 :",
        " points": " points",
        "Time of correct answers (median): distance 2 ": "Temps médian des bonnes réponses, distance 2 : ",
        " ms, distance 3 ": " ms ; distance 3 : ",
        " ms; distance 2 minus distance 3: ": " ms ; distance 2 moins distance 3 : ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "Pour comparer les temps, il faut assez de bonnes réponses dans chacune des trois paires internes ; ce n’est pas le cas ici.",
        "No answer within 4 s:": "Pas de réponse en 4 s :",
        " of 48": " sur 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "Ces valeurs ne décrivent que cette passation. Ce n’est ni un diagnostic ni une note ; cette tâche seule ne permet pas de savoir comment le classement a été appris.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "Afficher le classement",
        "highest rank": "rang le plus haut",
        "lowest rank": "rang le plus bas"
    })
} satisfies TaskRuntimeCopyEntry
