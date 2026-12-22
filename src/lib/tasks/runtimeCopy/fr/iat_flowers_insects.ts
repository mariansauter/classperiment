import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "Trier des mots",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "Vous triez des mots en répondant à gauche ou à droite. En haut de l’écran, vous voyez quelles catégories vont à gauche et lesquelles vont à droite. Répondez le plus vite possible, en évitant les erreurs. Si une croix apparaît, corrigez votre réponse pour continuer. Quand les catégories changent, relisez les consignes. La tâche comporte sept parties. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "Appuyez sur F pour le côté gauche et sur J pour le côté droit ou, sur un écran tactile, sur les deux boutons latéraux.",
        "Total trials: 190 in 7 sections": "Nombre d’essais : 190 en 7 parties"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "Dans cette tâche, chaque mot appartient à une seule de ces catégories. Triez toujours les mots selon cette répartition.",
        "Start the first section": "Commencer la première partie",
        "Back to the section": "Retour à la partie",
        "End run": "Arrêter la tâche",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "Arrêter la tâche maintenant ? Vos réponses sont enregistrées, mais sans les sept parties, il n’y a pas de score D.",
        "Continue the task": "Continuer la tâche",
        "Yes, end the run": "Oui, arrêter la tâche",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "Les côtés de « Blumen » et « Insekten » sont maintenant inversés. « Angenehm » et « Unangenehm » restent du même côté.",
        "The sides for Fleurs and Insectes are now swapped. Agréable and Désagréable keep their sides.": "Les côtés de « Fleurs » et « Insectes » sont maintenant inversés. « Agréable » et « Désagréable » restent du même côté.",
        "When you are ready, start section 1 of 7.": "Quand vous voulez, commencez la partie 1 sur 7.",
        "When you are ready, start section 2 of 7.": "Quand vous voulez, commencez la partie 2 sur 7.",
        "When you are ready, start section 3 of 7.": "Quand vous voulez, commencez la partie 3 sur 7.",
        "When you are ready, start section 4 of 7.": "Quand vous voulez, commencez la partie 4 sur 7.",
        "When you are ready, start section 5 of 7.": "Quand vous voulez, commencez la partie 5 sur 7.",
        "When you are ready, start section 6 of 7.": "Quand vous voulez, commencez la partie 6 sur 7.",
        "When you are ready, start section 7 of 7.": "Quand vous voulez, commencez la partie 7 sur 7.",
        "Start section 1": "Commencer la partie 1",
        "Start section 2": "Commencer la partie 2",
        "Start section 3": "Commencer la partie 3",
        "Start section 4": "Commencer la partie 4",
        "Start section 5": "Commencer la partie 5",
        "Start section 6": "Commencer la partie 6",
        "Start section 7": "Commencer la partie 7",
        "Show the category overview": "Afficher les catégories",
        "Section ": "Partie ",
        " of 7": " sur 7",
        " of ": " sur ",
        "Please sort the word to one of the two sides.": "Triez ce mot à gauche ou à droite.",
        "Wrong side": "Mauvais côté",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "La tâche a été mise en pause, car le téléphone a été tourné à la verticale. Ce mot ne compte pas. Continuez quand vous voulez.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "La tâche a été mise en pause, car le téléphone a été tourné à la verticale. Continuez quand vous voulez.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan ou la fenêtre n’était plus active. Ce mot ne compte pas. Continuez quand vous voulez.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan ou la fenêtre n’était plus active. Continuez quand vous voulez.",
        "Continue": "Continuer",
        "Done. Thank you.": "Terminé, merci !"
    }),
    summary: section({
        "IAT: flowers and insects": "IAT : fleurs et insectes",
        "Your observed D score is ": "Votre score D observé est de ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". Dans cette tâche, une valeur positive signifie des réponses plus rapides pour fleurs + agréable, une valeur négative des réponses plus rapides pour insectes + agréable. Le résultat peut varier d’une passation à l’autre.",
        "No D score could be computed for your run:": "Aucun score D n’a pu être calculé pour votre passation :",
        "The run was ended early.": "La passation a été arrêtée avant la fin.",
        "Too few usable answers after an interruption.": "Trop peu de réponses exploitables après une interruption.",
        "Too few usable answers because some answers took longer than 10 seconds.": "Trop peu de réponses exploitables, car certaines ont pris plus de 10 secondes.",
        "Too many answers were faster than 300 ms.": "Trop de réponses ont été données en moins de 300 ms.",
        "Too few usable answers in at least one combined section.": "Trop peu de réponses exploitables dans au moins une partie combinée.",
        "The answer times showed no measurable spread.": "Vos temps de réponse ne montraient aucune dispersion mesurable.",
        "Your participation is counted.": "Votre participation est comptée.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil. Cette passation est comptée à part et n’entre pas dans les résultats du groupe.",
        "D score": "Score D",
        "positive: faster for flowers + pleasant": "positif : réponses plus rapides pour fleurs + agréable",
        "Time A: flowers + pleasant": "Temps A : fleurs + agréable",
        "Time B: insects + pleasant": "Temps B : insectes + agréable",
        "mean, incl. error correction": "moyenne, correction comprise",
        "First answer wrong, A": "1re réponse fausse, A",
        "First answer wrong, B": "1re réponse fausse, B",
        "of the valid trials": "des essais valides",
        "Usable answers": "Réponses exploitables",
        "of 120 in sections 3, 4, 6 and 7": "sur 120 dans les parties 3, 4, 6 et 7",
        "Your start: insects + pleasant together in sections 3 and 4.": "Votre ordre de départ : insectes + agréable ensemble dans les parties 3 et 4.",
        "Your start: flowers + pleasant together in sections 3 and 4.": "Votre ordre de départ : fleurs + agréable ensemble dans les parties 3 et 4.",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "Les temps vont de l’apparition d’un mot jusqu’à la bonne réponse, correction après une croix comprise. Les réponses de plus de 10 s et les essais invalides pour raison technique ne sont pas utilisés."
    })
} satisfies TaskRuntimeCopyEntry
